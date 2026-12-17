-- Read-only release preflight. Fail before deploying a client that needs
-- the practice mode column, account drafts and guided feedback.
do $$
declare
  signature text;
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'practice_sessions'
      and column_name = 'mode' and data_type = 'text'
  ) then
    raise exception 'Missing practice_sessions.mode. Check migration 20261104000200.';
  end if;

  if not exists (
    select 1 from pg_class
    where oid = to_regclass('public.diagnostic_drafts') and relrowsecurity
  ) then
    raise exception 'Missing diagnostic_drafts or row security. Check migration 20261104000100.';
  end if;

  foreach signature in array array[
    'public.mpk_get_diagnostic_draft()',
    'public.mpk_save_diagnostic_draft(jsonb,integer)',
    'public.mpk_discard_diagnostic_draft(uuid,integer)',
    'public.mpk_replace_diagnostic_draft(jsonb,integer)',
    'public.mpk_complete_diagnostic_draft(uuid,integer,text,jsonb,jsonb)',
    'public.mpk_submit_practice_mode(text,text,text,integer,jsonb,text)'
  ] loop
    if to_regprocedure(signature) is null
       or not has_function_privilege('authenticated', signature, 'execute')
       or has_function_privilege('anon', signature, 'execute') then
      raise exception 'Check function and access for %. Assessment migrations required through 20261111000100.', signature;
    end if;
  end loop;
end $$;

select 'Assessment schema ready' as result;
