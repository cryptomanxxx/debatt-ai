-- MANUAL ONLY: never apply from CI or deployment. Review and test in an isolated DB first.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';

-- Permanent receipt even if an article or submission is later deleted. No cascading FK.
CREATE TABLE public.inlamning_publiceringskvitton (
  inlamning_id bigint PRIMARY KEY,
  artikel_id bigint NOT NULL UNIQUE,
  request_digest bytea NOT NULL,
  forfattare text,
  kalla text NOT NULL,
  skapad timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.inlamning_publiceringskvitton ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.inlamning_publiceringskvitton FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT ON TABLE public.inlamning_publiceringskvitton TO service_role;

-- The server must validate the user, signed editorial approval (when applicable),
-- and article payload BEFORE calling. This is not an OAuth or editorial policy endpoint.
CREATE FUNCTION public.publicera_inlamning_atomiskt(
  p_id bigint, p_expected jsonb, p_article jsonb
) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $function$
DECLARE
  s public.inlamningar%ROWTYPE;
  expected public.inlamningar%ROWTYPE;
  a public.artiklar%ROWTYPE;
  receipt public.inlamning_publiceringskvitton%ROWTYPE;
  digest bytea;
  new_id bigint;
BEGIN
  IF p_id IS NULL OR p_id <= 0
     OR jsonb_typeof(p_expected) IS DISTINCT FROM 'object'
     OR jsonb_typeof(p_article) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Invalid publication request' USING ERRCODE = '22023';
  END IF;
  expected := jsonb_populate_record(NULL::public.inlamningar, p_expected);
  IF expected.id IS DISTINCT FROM p_id OR expected.status IS NULL
     OR expected.status NOT IN ('inkorg', 'avvisad')
     OR (p_article - ARRAY['rubrik','forfattare','artikel','motivering','kategori',
       'arg','ori','rel','tro','taggar','kalla','konklusion','visualisering_id',
       'forslag','nyhetskalla','parent_id','bild_url','bild_fotograf',
       'youtube_video_id','filmrecension','galleri']) <> '{}'::jsonb THEN
    RAISE EXCEPTION 'Invalid publication fields' USING ERRCODE = '22023';
  END IF;
  a := jsonb_populate_record(NULL::public.artiklar, p_article);
  IF a.rubrik IS NULL OR a.forfattare IS DISTINCT FROM expected.forfattare
     OR a.artikel IS DISTINCT FROM expected.artikel
     OR a.kalla IS DISTINCT FROM coalesce(expected.kalla, 'manniska') THEN
    RAISE EXCEPTION 'Article does not match submission' USING ERRCODE = '22023';
  END IF;
  digest := sha256(convert_to(jsonb_build_array(to_jsonb(expected), p_article)::text, 'UTF8'));

  -- Serialize all calls for this submission. The lock lasts through commit.
  SELECT * INTO s FROM public.inlamningar WHERE id = p_id FOR UPDATE;
  -- Check receipt even if the submission has been removed. No recreation.
  SELECT * INTO receipt FROM public.inlamning_publiceringskvitton WHERE inlamning_id = p_id;
  IF FOUND THEN
    IF receipt.request_digest IS DISTINCT FROM digest THEN
      RETURN jsonb_build_object('result','conflict');
    END IF;
    RETURN jsonb_build_object('result','replayed','artikel_id',receipt.artikel_id,
      'article_exists', EXISTS(SELECT 1 FROM public.artiklar WHERE id = receipt.artikel_id));
  END IF;
  -- Full typed snapshot: changes to status, scores, content, metadata etc.
  -- after server-side validation invalidate the request.
  IF s.id IS NULL OR to_jsonb(s) IS DISTINCT FROM to_jsonb(expected) THEN
    RETURN jsonb_build_object('result','conflict');
  END IF;

  INSERT INTO public.artiklar (
    rubrik, forfattare, artikel, motivering, kategori, arg, ori, rel, tro,
    taggar, kalla, konklusion, visualisering_id, forslag, nyhetskalla,
    parent_id, bild_url, bild_fotograf, youtube_video_id, filmrecension, galleri
  ) VALUES (
    a.rubrik, a.forfattare, a.artikel, a.motivering, a.kategori, a.arg, a.ori, a.rel, a.tro,
    a.taggar, a.kalla, a.konklusion, a.visualisering_id, coalesce(a.forslag,false), a.nyhetskalla,
    a.parent_id, a.bild_url, a.bild_fotograf, a.youtube_video_id, coalesce(a.filmrecension,false), a.galleri
  ) RETURNING id INTO new_id;
  INSERT INTO public.inlamning_publiceringskvitton(inlamning_id, artikel_id, request_digest, forfattare, kalla)
    VALUES (p_id, new_id, digest, a.forfattare, a.kalla);
  UPDATE public.inlamningar SET status = 'publicerad' WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Submission vanished';
  END IF;
  RETURN jsonb_build_object('result','committed','artikel_id',new_id,'article_exists',true);
END;
$function$;
REVOKE ALL ON FUNCTION public.publicera_inlamning_atomiskt(bigint,jsonb,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.publicera_inlamning_atomiskt(bigint,jsonb,jsonb) TO service_role;
-- Consistent read from a single statement snapshot. The application resolves
-- p_agent from the authenticated repo grant; never from an arbitrary input.
-- Receipt ownership survives both article and submission deletion.
CREATE FUNCTION public.forsknings_publiceringsstatus(p_id bigint, p_agent text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $status$
  SELECT jsonb_build_object(
    'state', CASE
      WHEN r.inlamning_id IS NOT NULL AND a.id IS NOT NULL THEN 'published'
      WHEN r.inlamning_id IS NOT NULL THEN 'deleted'
      WHEN s.status = 'publicerad' THEN 'published_unverified'
      WHEN s.status = 'inkorg' AND s.beslut = 'publicera' THEN 'pending'
      WHEN s.status = 'avvisad' OR s.beslut IN ('avvisa','revidera') THEN 'not_approved'
      ELSE 'unknown'
    END,
    'artikel_id', r.artikel_id
  )
  FROM (SELECT p_id AS id) AS requested
  LEFT JOIN public.inlamning_publiceringskvitton r ON r.inlamning_id = requested.id
  LEFT JOIN public.inlamningar s ON s.id = requested.id
  LEFT JOIN public.artiklar a ON a.id = r.artikel_id
  WHERE requested.id > 0 AND p_agent IS NOT NULL AND p_agent <> ''
    AND ((r.inlamning_id IS NOT NULL AND r.forfattare = p_agent AND r.kalla = 'ai')
      OR (r.inlamning_id IS NULL AND s.forfattare = p_agent AND s.kalla = 'ai'));
$status$;
REVOKE ALL ON FUNCTION public.forsknings_publiceringsstatus(bigint,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.forsknings_publiceringsstatus(bigint,text) TO service_role;
COMMIT;
