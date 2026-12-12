-- Only the service worker sees these flags. Keep draft contents, answers and
-- individual scores out of the email context. Retain existing function grants.
create or replace function private.study_reminder_context(p_user_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
 select jsonb_build_object(
  'userId',u.id,'email',lower(u.email),'firstName',p.first_name,'locale',p.locale,
  'createdAt',u.created_at,'lastActiveAt',greatest(u.created_at,u.last_sign_in_at,r.last_seen_at,a.at),
  'lastLearningAt',a.at,'enabled',r.enabled,
  'verified',u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until <= now()),
  'suppressed',exists(select 1 from private.study_reminder_suppressions s where s.email=lower(u.email)),
  'timeZone',r.time_zone,'version',r.version,'unsubscribeVersion',r.unsubscribe_version,'targetDate',g.target_date,
  'goalRevision',case when g.target_date is not null then g.target_date::text || ':' || r.goal_version::text else null end,
  'target',coalesce(g.target,'I''m not sure'),'readiness',(select round(avg(s.current_score)) from public.skill_scores s where s.user_id=u.id and s.exam=g.exam and s.skill in ('reading','listening')),
  'weekStartedAt',coalesce(lp.week_started_at,'1970-01-05'::date),'sessions',coalesce(lp.weekly_practice_sessions,0),
  'hasAccess',private.has_paid_entitlement(u.id),
  'hasDiagnostic',exists(select 1 from public.assessments x where x.user_id=u.id and x.kind='diagnostic' and x.status='completed'),
  'exam',nullif(g.exam,'Not sure yet'),
  'hasLiveDraft',exists(select 1 from public.diagnostic_drafts d where d.user_id=u.id and d.expires_at>now()),
  'hasStudied',(
    exists(select 1 from public.practice_sessions s where s.user_id=u.id and s.status='completed')
    or exists(select 1 from public.lesson_progress l where l.user_id=u.id and l.status='completed')
    or exists(select 1 from public.assessments x where x.user_id=u.id and x.kind='mock_exam' and x.status='completed')
  ),
  -- Rotate advice using the last reserved plan alert, including uncertain sends.
  -- The current lease always reuses its frozen payload.
  'lastStudyTip',(select jsonb_path_query_first(d.payload, '$.tags[*] ? (@.name == "study_tip").value')
    from private.study_reminder_deliveries d where d.user_id=u.id and d.kind in ('countdown','behind')
      and d.status not in ('sending','retry') order by d.attempted_at desc limit 1),
  'pastExamNotified',r.past_exam_notified,
  'attempts',coalesce((select jsonb_agg(jsonb_build_object('at',d.attempted_at,'localDate',d.local_date) order by d.attempted_at) from private.study_reminder_deliveries d where d.user_id=u.id and d.attempted_at>now()-interval '7 days'),'[]'::jsonb),
  'pending',(select jsonb_build_object('id',d.id,'kind',d.kind,'version',d.version,'goalRevision',d.goal_revision,'email',d.email,'localDate',d.local_date,'attemptedAt',d.attempted_at,'eligibility',d.eligibility)
    from private.study_reminder_deliveries d where d.user_id=u.id and d.status in ('sending','retry') order by d.attempted_at desc limit 1)
 ) from auth.users u join public.profiles p on p.id=u.id
 join private.study_reminder_preferences r on r.user_id=u.id
 left join public.exam_goals g on g.user_id=u.id
 left join public.learner_progress lp on lp.user_id=u.id and lp.exam=g.exam
 left join lateral(select max(at) at from private.learning_activity() where user_id=u.id) a on true
 where u.id=p_user_id and u.email is not null;
$$;
