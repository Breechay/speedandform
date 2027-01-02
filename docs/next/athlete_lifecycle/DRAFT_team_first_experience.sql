-- DRAFT ONLY. NOT a migration or production command. Dec 13, 2026.
-- Source: live pg_get_functiondef(public.form_app_experience(uuid)).
-- Re-diff current function and grants before local testing.
-- One existing presentation owner; no new table, RPC or per-tab call.
-- No seed or bulk update. Existing rows remain 'training'. Do not infer a preference
-- from dormant_since, app opens, missing filings, expired block or absent goal.
-- Individually review existing service obligation before confirmation.
begin;
alter table public.athlete_experience
  add column member_landing text not null default 'training'
    check (member_landing in ('training','team_first')),
  add column member_landing_reviewed_at timestamptz,
  add column member_landing_reviewed_by uuid,
  add constraint athlete_experience_team_first_reviewed check (
    member_landing = 'training' or
    (member_landing_reviewed_at is not null and member_landing_reviewed_by is not null)
  );
-- Existing athlete_experience RLS is enabled; no client policies in live introspection.
-- Do not grant client writes. Preserve existing table/RPC grants and RLS.
-- No user metadata. Future scoped preference writer must verify membership,
-- review service obligation, audit the decision, and read back.
-- Existing resolver authorizes self or explicit coach mirror; denied/guest never gets team_first.
CREATE OR REPLACE FUNCTION public.form_app_experience(p_athlete uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_athlete uuid := public.form_resolve_athlete(p_athlete); v_core boolean := false; v_exp public.athlete_experience;
        v_served boolean := false; v_coached boolean := false; v_us boolean := true;
begin
  if auth.uid() is null then return null; end if;
  if v_athlete is not null then
    v_core := exists (select 1 from public.form_roster_members r where r.roster_key = 'form-core' and r.athlete_id = v_athlete);
    select * into v_exp from public.athlete_experience where athlete_id = v_athlete;
    v_served := exists (select 1 from public.coaching_services s where s.athlete_id = v_athlete and s.status = 'active');
    -- Preserve existing coached classification.
    v_coached := exists (select 1 from public.training_blocks b where b.athlete_id = v_athlete and b.status = 'active'
                          and b.source in ('coach_authored', 'form_program'));
    v_us := coalesce((select upper(a.country) = 'US' from public.athletes a where a.id = v_athlete), true);
  end if;
  return jsonb_build_object(
    'athlete_id', v_athlete,
    -- Preference only; never a membership/plan/permission decision.
    'member_landing', case when v_athlete is not null and not v_served
          and v_exp.member_landing = 'team_first'
          and v_exp.member_landing_reviewed_at is not null
          and v_exp.member_landing_reviewed_by is not null
      then 'team_first' else 'training' end,
    'core', v_core,
    'coached', v_coached,
    'served', v_served,
    'program', coalesce(v_exp.program, 'running'),
    -- A physique athlete sees the FORM tab (the game only) when Brice turns it on (Nov 24).
    'game_on', coalesce(v_exp.game_on, false),
    -- The black card, Brice's evaluation and the cues: for FORM Core and for anyone on a plan Brice wrote.
    'form_tab', coalesce(v_exp.form_tab, case when v_core or v_coached then 'personal' else 'classic' end),
    'doors', coalesce((select jsonb_agg(jsonb_build_object('key', d.key, 'title', d.title, 'line', d.line, 'url', d.url,
                                                           'code', d.code, 'code_line', d.code_line, 'image_url', d.image_url,
                                                           'section', d.section, 'action_title', d.action_title)
                                        order by d.position)
                       from public.form_doors d
                       where coalesce(v_exp.program, 'running') <> 'physique'
                         and (v_us or not d.us_only)
                         and (d.section = 'fuel' or not v_coached)
                         and (d.audience = 'everyone' or (d.audience = 'core' and v_core)
                              or (d.audience = 'prospects' and not (v_served or v_core or v_coached)))), '[]'::jsonb));
end $function$;
-- Local acceptance: signed-in self, wrong identity, mirror, Apple-linked, no-row,
-- active-service, unreviewed and legacy-client contract tests.
-- No new Team/plan/start/export/filing/roadmap/resume authority; those owners still decide.
rollback; -- intentionally nondeployable; generate migration on local stack after review.
