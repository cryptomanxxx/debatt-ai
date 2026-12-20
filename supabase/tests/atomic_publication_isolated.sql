-- ONLY disposable database with schema and reviewed manual SQL applied.
-- This script creates fixtures, asserts behavior, and rolls them back.
BEGIN;
CREATE FUNCTION pg_temp.atomic_publication_fail() RETURNS trigger LANGUAGE plpgsql AS $atomic_test_trigger$
BEGIN
  IF NEW.rubrik = 'Atomic test rollback' AND NEW.status = 'publicerad' THEN
    RAISE EXCEPTION 'Injected failure after article insert' USING ERRCODE = 'P0099';
  END IF;
  RETURN NEW;
END;
$atomic_test_trigger$;
CREATE TRIGGER atomic_publication_test_fail BEFORE UPDATE ON public.inlamningar
  FOR EACH ROW EXECUTE FUNCTION pg_temp.atomic_publication_fail();
DO $test$
DECLARE
  sid bigint;
  failure_id bigint;
  failure_snapshot jsonb;
  snapshot jsonb;
  article jsonb;
  first_result jsonb;
  second_result jsonb;
  aid bigint;
BEGIN
  IF has_function_privilege('anon','public.publicera_inlamning_atomiskt(bigint,jsonb,jsonb)','EXECUTE')
    OR has_function_privilege('authenticated','public.publicera_inlamning_atomiskt(bigint,jsonb,jsonb)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.publicera_inlamning_atomiskt(bigint,jsonb,jsonb)','EXECUTE')
    OR has_table_privilege('anon','public.inlamning_publiceringskvitton','SELECT')
    OR has_table_privilege('authenticated','public.inlamning_publiceringskvitton','SELECT') THEN
    RAISE EXCEPTION 'Unexpected privileges';
  END IF;
  INSERT INTO public.inlamningar(rubrik, forfattare, artikel, kalla, status, beslut)
    VALUES ('Atomic test', 'Test', 'Fixture', 'ai', 'inkorg', 'publicera')
    RETURNING id, to_jsonb(inlamningar) INTO sid, snapshot;
  article := jsonb_build_object('rubrik','Atomic test','forfattare','Test','artikel','Fixture','kalla','ai');
  UPDATE public.inlamningar SET motivering = 'Changed' WHERE id = sid;
  IF public.publicera_inlamning_atomiskt(sid,snapshot,article)->>'result' <> 'conflict' THEN
    RAISE EXCEPTION 'Stale snapshot accepted';
  END IF;
  SELECT to_jsonb(i) INTO snapshot FROM public.inlamningar i WHERE id=sid;
  -- An invalid uuid fails without creating an article or receipt.
  BEGIN
    PERFORM public.publicera_inlamning_atomiskt(sid,snapshot,article || '{"visualisering_id":"invalid"}');
    RAISE EXCEPTION 'Bad payload accepted';
  EXCEPTION WHEN invalid_text_representation THEN NULL;
  END;
  IF EXISTS(SELECT 1 FROM public.inlamning_publiceringskvitton WHERE inlamning_id=sid)
    OR (SELECT status FROM public.inlamningar WHERE id=sid) <> 'inkorg' THEN
    RAISE EXCEPTION 'Failed request changed state';
  END IF;
  INSERT INTO public.inlamningar(rubrik, forfattare, artikel, kalla, status, beslut)
    VALUES ('Atomic test rollback','Test','Fixture','ai','inkorg','publicera')
    RETURNING id, to_jsonb(inlamningar) INTO failure_id, failure_snapshot;
  BEGIN
    PERFORM public.publicera_inlamning_atomiskt(failure_id,failure_snapshot,article || '{"rubrik":"Atomic test rollback"}');
    RAISE EXCEPTION 'Expected injected failure';
  EXCEPTION WHEN SQLSTATE 'P0099' THEN NULL;
  END;
  IF EXISTS(SELECT 1 FROM public.artiklar WHERE rubrik='Atomic test rollback')
    OR EXISTS(SELECT 1 FROM public.inlamning_publiceringskvitton WHERE inlamning_id=failure_id)
    OR (SELECT status FROM public.inlamningar WHERE id=failure_id) <> 'inkorg' THEN
    RAISE EXCEPTION 'Atomic rollback failed';
  END IF;
  first_result := public.publicera_inlamning_atomiskt(sid,snapshot,article);
  aid := (first_result->>'artikel_id')::bigint;
  second_result := public.publicera_inlamning_atomiskt(sid,snapshot,article);
  IF first_result->>'result' <> 'committed' OR second_result->>'result' <> 'replayed'
    OR (second_result->>'artikel_id')::bigint IS DISTINCT FROM aid
    OR (SELECT count(*) FROM public.inlamning_publiceringskvitton WHERE inlamning_id=sid) <> 1
    OR (SELECT status FROM public.inlamningar WHERE id=sid) <> 'publicerad' THEN
    RAISE EXCEPTION 'Replay failed';
  END IF;
  IF public.publicera_inlamning_atomiskt(sid,snapshot,article || '{"rubrik":"different"}')->>'result' <> 'conflict' THEN
    RAISE EXCEPTION 'Changed replay accepted';
  END IF;
  DELETE FROM public.artiklar WHERE id=aid;
  second_result := public.publicera_inlamning_atomiskt(sid,snapshot,article);
  IF second_result->>'result' <> 'replayed' OR second_result->>'article_exists' <> 'false' THEN
    RAISE EXCEPTION 'Deleted article recreated';
  END IF;
END;
$test$;
ROLLBACK;
