-- ONLY disposable database with schema and reviewed manual SQL applied.
BEGIN;
DO $privileges$
BEGIN
  IF has_function_privilege('anon','public.forsknings_publiceringsstatus(bigint,text)','EXECUTE')
    OR has_function_privilege('authenticated','public.forsknings_publiceringsstatus(bigint,text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.forsknings_publiceringsstatus(bigint,text)','EXECUTE') THEN
    RAISE EXCEPTION 'Unexpected status RPC privileges';
  END IF;
END;
$privileges$;
SET LOCAL ROLE service_role;
DO $status_test$
DECLARE
  sid bigint;
  other_id bigint;
  human_id bigint;
  snapshot jsonb;
  article jsonb;
  result jsonb;
  aid bigint;
BEGIN
  INSERT INTO public.inlamningar(rubrik,forfattare,artikel,kalla,status,beslut)
    VALUES('Status fixture','Test Lab','Body','ai','inkorg','publicera')
    RETURNING id,to_jsonb(inlamningar) INTO sid,snapshot;
  INSERT INTO public.inlamningar(rubrik,forfattare,artikel,kalla,status,beslut)
    VALUES('Other fixture','Other Lab','Body','ai','avvisad','avvisa') RETURNING id INTO other_id;
  INSERT INTO public.inlamningar(rubrik,forfattare,artikel,kalla,status,beslut)
    VALUES('Human fixture','Test Lab','Body','manniska','inkorg','publicera') RETURNING id INTO human_id;
  IF public.forsknings_publiceringsstatus(sid,'Test Lab') IS DISTINCT FROM '{"state":"pending","artikel_id":null}'::jsonb
    OR public.forsknings_publiceringsstatus(other_id,'Other Lab') IS DISTINCT FROM '{"state":"not_approved","artikel_id":null}'::jsonb
    OR public.forsknings_publiceringsstatus(sid,'Other Lab') IS NOT NULL
    OR public.forsknings_publiceringsstatus(other_id,'Test Lab') IS NOT NULL
    OR public.forsknings_publiceringsstatus(human_id,'Test Lab') IS NOT NULL THEN
    RAISE EXCEPTION 'Unexpected pending or ownership result';
  END IF;
  UPDATE public.inlamningar SET status='publicerad' WHERE id=other_id;
  IF public.forsknings_publiceringsstatus(other_id,'Other Lab') IS DISTINCT FROM '{"state":"published_unverified","artikel_id":null}'::jsonb THEN
    RAISE EXCEPTION 'Legacy publication incorrectly verified';
  END IF;
  IF EXISTS(SELECT 1 FROM public.inlamning_publiceringskvitton WHERE inlamning_id IN(sid,other_id,human_id)) THEN
    RAISE EXCEPTION 'Read RPC wrote receipts';
  END IF;
  article := jsonb_build_object('rubrik','Status fixture','forfattare','Test Lab','artikel','Body','kalla','ai');
  result := public.publicera_inlamning_atomiskt(sid,snapshot,article);
  aid := (result->>'artikel_id')::bigint;
  IF result->>'result' IS DISTINCT FROM 'committed'
    OR public.forsknings_publiceringsstatus(sid,'Test Lab') IS DISTINCT FROM jsonb_build_object('state','published','artikel_id',aid)
    OR public.forsknings_publiceringsstatus(sid,'Other Lab') IS NOT NULL THEN
    RAISE EXCEPTION 'Published receipt not verified';
  END IF;
  DELETE FROM public.artiklar WHERE id=aid;
  DELETE FROM public.inlamningar WHERE id=sid;
  IF public.forsknings_publiceringsstatus(sid,'Test Lab') IS DISTINCT FROM jsonb_build_object('state','deleted','artikel_id',aid)
    OR public.forsknings_publiceringsstatus(sid,'Other Lab') IS NOT NULL THEN
    RAISE EXCEPTION 'Deleted receipt ownership not preserved';
  END IF;
END;
$status_test$;
RESET ROLE;
ROLLBACK;
