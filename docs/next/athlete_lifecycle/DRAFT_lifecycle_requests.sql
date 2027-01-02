-- DRAFT, NOT A MIGRATION. Do not execute against production.
-- This is the private request-intake foundation. Independent hold application and the
-- owning read/start/export projections MUST be integrated and tested before rollout.
-- Depends on live coach_audit_private schema, coaching_athlete_memberships(),
-- is_coach_member(), and the NEW reviewed form_lifecycle_read_v1 contract.
begin;
create table coach_audit_private.form_lifecycle_revision (
  athlete_id uuid primary key references public.athletes(id) on delete cascade,
  revision integer not null default 0 check (revision >= 0)
);
create table coach_audit_private.form_lifecycle_requests (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.athletes(id) on delete cascade,
  canonical_user_id uuid not null,
  idempotency_key uuid not null,
  kind text not null check (kind in ('goal','request_strength','update_training','availability','resume','pause')),
  discipline text check (discipline in ('running','strength')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  state text not null default 'pending' check (state in ('pending','resolved','withdrawn')),
  created_at timestamptz not null default now(),
  revision integer not null,
  resolved_at timestamptz,
  resolved_by uuid,
  resolution_note text,
  unique(athlete_id,idempotency_key),
  check ((kind in ('resume','pause') and discipline is not null)
      or (kind='request_strength' and discipline='strength')
      or (kind in ('goal','update_training','availability') and discipline is null))
);
create unique index form_lifecycle_one_pending
  on coach_audit_private.form_lifecycle_requests(athlete_id,kind,coalesce(discipline,''))
  where state='pending';
create index form_lifecycle_queue on coach_audit_private.form_lifecycle_requests(athlete_id,created_at)
  where state='pending';

-- Separate from a global illness/injury pause. A hold is NOT an assignment, not a deletion,
-- and not proof of a lost fitness level. Write only through the future reviewed owning transaction.
create table coach_audit_private.form_lifecycle_schedule_holds (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.athletes(id) on delete cascade,
  discipline text not null check (discipline in ('running','strength')),
  starts_on date not null,
  resumed_on date,
  reason text not null check (char_length(reason) between 1 and 500),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  resumed_by uuid,
  request_id uuid references coach_audit_private.form_lifecycle_requests(id),
  check (resumed_on is null or resumed_on >= starts_on)
);
create unique index form_lifecycle_one_hold on coach_audit_private.form_lifecycle_schedule_holds(athlete_id,discipline)
  where resumed_on is null;
alter table coach_audit_private.form_lifecycle_revision enable row level security;
alter table coach_audit_private.form_lifecycle_requests enable row level security;
alter table coach_audit_private.form_lifecycle_schedule_holds enable row level security;
revoke all on coach_audit_private.form_lifecycle_revision,coach_audit_private.form_lifecycle_requests,
  coach_audit_private.form_lifecycle_schedule_holds from public,anon,authenticated;

-- All receipt responses are canonical and idempotent. An intake receipt does NOT change training.
create function public.form_lifecycle_submit_v1(
  p_athlete uuid, p_kind text, p_discipline text, p_expected_revision integer,
  p_idempotency_key uuid, p_payload jsonb
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_uid uuid; v_revision integer; v_snapshot jsonb; v_lane jsonb;
  v_row coach_audit_private.form_lifecycle_requests;
  v_days jsonb; v_day jsonb;
begin
  if auth.uid() is null or p_athlete is null or p_idempotency_key is null then
    raise exception 'not_permitted' using errcode='42501';
  end if;
  select m.canonical_user_id into v_uid
    from public.coaching_athlete_memberships() m where m.athlete_id=p_athlete;
  if v_uid is null then raise exception 'not_permitted' using errcode='42501'; end if;
  if p_kind is null or p_kind not in ('goal','request_strength','update_training','availability','resume','pause')
     or jsonb_typeof(p_payload) is distinct from 'object' or char_length(p_payload::text)>4000
     or exists(select 1 from jsonb_object_keys(p_payload) k where k not in
         ('outcome','context','category','target_date','recent_training','goal_still_current','weekdays'))
     or (p_payload ? 'outcome' and jsonb_typeof(p_payload->'outcome') <> 'string')
     or (p_payload ? 'context' and jsonb_typeof(p_payload->'context') <> 'string')
     or char_length(coalesce(p_payload->>'outcome',''))>500
     or char_length(coalesce(p_payload->>'context',''))>1000
     or (p_payload ? 'goal_still_current' and jsonb_typeof(p_payload->'goal_still_current')<>'boolean') then
    raise exception 'invalid_request';
  end if;
  if p_kind in ('resume','pause') and (p_discipline is null or p_discipline not in ('running','strength')) then
    raise exception 'invalid_discipline';
  elsif p_kind='request_strength' and p_discipline is distinct from 'strength' then
    raise exception 'invalid_discipline';
  elsif p_kind in ('goal','update_training','availability') and p_discipline is not null then
    raise exception 'invalid_discipline';
  end if;
  if p_kind in ('goal','request_strength') and
      (nullif(btrim(p_payload->>'outcome'),'') is null
       or coalesce(p_payload->>'category','') not in ('running','strength','physique','athletic','event','other')) then
    raise exception 'invalid_goal';
  end if;
  if p_payload ? 'target_date' then
    if jsonb_typeof(p_payload->'target_date')<>'string' or
      (p_payload->>'target_date') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'invalid_date'; end if;
    perform (p_payload->>'target_date')::date; -- Invalid calendar dates are rejected.
  end if;
  if p_kind in ('update_training','resume') and coalesce(p_payload->>'recent_training','') not in
      ('training','less','stopped') then raise exception 'invalid_training'; end if;
  if p_kind='availability' then
    v_days:=p_payload->'weekdays';
    if jsonb_typeof(v_days) is distinct from 'array' then raise exception 'invalid_availability'; end if;
    if jsonb_array_length(v_days)>7 then raise exception 'invalid_availability'; end if;
    for v_day in select value from jsonb_array_elements(v_days) loop
      if jsonb_typeof(v_day)<>'number' or v_day::text !~ '^[1-7]$' then raise exception 'invalid_availability'; end if;
    end loop;
    if (select count(distinct value) from jsonb_array_elements(v_days))<>jsonb_array_length(v_days) then
      raise exception 'invalid_availability';
    end if;
  end if;

  insert into coach_audit_private.form_lifecycle_revision(athlete_id) values(p_athlete)
    on conflict do nothing;
  select revision into v_revision from coach_audit_private.form_lifecycle_revision
    where athlete_id=p_athlete for update;
  select * into v_row from coach_audit_private.form_lifecycle_requests
    where athlete_id=p_athlete and idempotency_key=p_idempotency_key;
  if found then
    if v_row.canonical_user_id<>v_uid or v_row.kind<>p_kind or
       v_row.discipline is distinct from p_discipline or v_row.payload<>p_payload then
      raise exception 'idempotency_mismatch';
    end if;
    return jsonb_build_object('requestID',v_row.id,'athleteID',v_row.athlete_id,
        'idempotencyKey',v_row.idempotency_key,'revision',v_row.revision);
  end if;
  if p_expected_revision is distinct from v_revision then raise exception 'refresh_required'; end if;

  -- IMPLEMENT read_v1 before migration. It composes actual canonical access, safety and
  -- scoped hold facts; it must never use presence of a tab as a prescription grant.
  v_snapshot:=public.form_lifecycle_read_v1(null);
  if v_snapshot is null or v_snapshot->>'athleteID'<>p_athlete::text or
     coalesce((v_snapshot->>'maySendRequest')::boolean,false)=false then
    raise exception 'not_permitted' using errcode='42501';
  end if;
  v_lane:=v_snapshot->p_discipline;
  if p_kind='resume' and (v_lane->>'state' is distinct from 'paused' or
      not coalesce((v_lane->>'mayRequestResume')::boolean,false)) then raise exception 'not_permitted'; end if;
  if p_kind='pause' and (coalesce(v_lane->>'state','') not in ('active','review_needed') or
      not coalesce((v_lane->>'mayRequestPause')::boolean,false)) then raise exception 'not_permitted'; end if;
  if p_kind='request_strength' and v_snapshot->'strength'->>'state' is distinct from 'awaiting_program' then
    raise exception 'not_permitted';
  end if;
  if p_kind='update_training' and not (
      coalesce((v_snapshot->>'trainingUpdateRequested')::boolean,false) or
      coalesce(v_snapshot->'running'->>'state','')='review_needed' or
      coalesce(v_snapshot->'strength'->>'state','')='review_needed') then raise exception 'not_permitted'; end if;
  if p_kind='availability' and (coalesce(v_snapshot->'running'->>'state','')<>'active'
       and coalesce(v_snapshot->'strength'->>'state','')<>'active') then raise exception 'not_permitted'; end if;
  if p_kind='goal' and coalesce(v_snapshot->>'direction','unavailable') in ('unavailable','request_pending') then
    raise exception 'not_permitted';
  end if;
  update coach_audit_private.form_lifecycle_revision set revision=revision+1 where athlete_id=p_athlete
    returning revision into v_revision;
  insert into coach_audit_private.form_lifecycle_requests(athlete_id,canonical_user_id,idempotency_key,
    kind,discipline,payload,revision) values(p_athlete,v_uid,p_idempotency_key,p_kind,p_discipline,p_payload,v_revision)
    returning * into v_row;
  return jsonb_build_object('requestID',v_row.id,'athleteID',v_row.athlete_id,
      'idempotencyKey',v_row.idempotency_key,'revision',v_row.revision);
end $$;
revoke all on function public.form_lifecycle_submit_v1(uuid,text,text,integer,uuid,jsonb) from public,anon;
grant execute on function public.form_lifecycle_submit_v1(uuid,text,text,integer,uuid,jsonb) to authenticated;

-- Coach-only bounded read. Do not expose this on Team or athlete-facing projections.
create function public.coach_lifecycle_requests_v1(p_athlete uuid)
returns table(id uuid,kind text,discipline text,payload jsonb,created_at timestamptz,revision integer)
language plpgsql stable security definer set search_path='' as $$
begin
  if auth.uid() is null or not coalesce(public.is_coach_member(p_athlete),false) then
    raise exception 'not_permitted' using errcode='42501';
  end if;
  return query select r.id,r.kind,r.discipline,r.payload,r.created_at,r.revision
    from coach_audit_private.form_lifecycle_requests r
    where r.athlete_id=p_athlete and r.state='pending' order by r.created_at limit 100;
end $$;
revoke all on function public.coach_lifecycle_requests_v1(uuid) from public,anon;
grant execute on function public.coach_lifecycle_requests_v1(uuid) to authenticated;

-- Keep a deliberate unresolved blocker in this draft: no coach application RPC.
-- The integrated transaction must lock the lifecycle row, validate current plan
-- revision/fingerprint + both schedules + race/safety restrictions, record a hold
-- or resume event, update ALL owning projections (start, Week, export), resolve
-- request, bump revision and preserve immutable training records. An old client
-- must be denied a new paused prescription start/export, yet be able to file
-- historical evidence. Implement and test those contracts before enabling flag.
rollback; -- Deliberately nondeployable draft.
