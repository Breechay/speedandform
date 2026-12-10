-- Race cards show only coach-authored form cues. Preserve existing race/receipt logic and authorization.
CREATE OR REPLACE FUNCTION public.form_race_card(p_athlete uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
-- The race on the athlete's Week: two weeks out it appears with a countdown, the goal and the race-week lines;
-- for ten days after, the result, the late miles and what comes next.
-- Race-week lines (Nov 29): a run that proves they can (checked), one form cue, and the shakeout. Nothing they already do.
declare v_a uuid := coalesce(p_athlete, (select athlete_id from public.coaching_athlete_memberships() limit 1));
        v_today date := public.form_today(); up jsonb; res jsonb; e record; v record; s uuid;
begin
  if v_a is null or not public.can_read_athlete(v_a) then return null; end if;
  select re.race_on, ev.name, ev.discipline, re.race_proof, re.race_cue into e from public.race_entries re join public.race_events ev on ev.id = re.event_id
   where re.athlete_id = v_a and re.entry_status in ('registered','target') and re.race_on between v_today and v_today + case when ev.name ~* '(half|marathon)' then 21 else 14 end
     and not exists (select 1 from public.form_race_results r where r.athlete_id = v_a and r.race_on = re.race_on)
   order by re.race_on, (re.priority = 'primary') desc limit 1;
  if e.name is not null then
    select ps.id into s from public.planned_sessions ps where ps.athlete_id = v_a and ps.state = 'published' and ps.scheduled_on = e.race_on
     order by ps.is_key desc nulls last limit 1;
    select x.* into v from public.planned_session_versions x where x.planned_session_id = s order by x.version_number desc limit 1;
    up := jsonb_strip_nulls(jsonb_build_object(
      'name', e.name, 'on', e.race_on, 'days', e.race_on - v_today, 'session', s,
      'class', public.form_race_class(case when v.distance_unit = 'km' then v.prescribed_distance / 1.609344 else v.prescribed_distance end, coalesce(v.title, e.name)),
      'title', v.title, 'intent', v.intent,
      'confidence', case when e.name ~* 'half' then public.form_half_confidence(v_a) end,
      'goal', (select coalesce(k.pace_low || coalesce('–' || k.pace_high, ''), k.pace_high) || '/mi' from public.planned_session_components k
                where k.version_id = v.id and k.role = 'work' and coalesce(k.pace_low, k.pace_high) is not null order by k.position limit 1),
      'quests', case when e.race_on - v_today <= 7 then
          case when nullif(btrim(e.race_proof), '') is not null
               then jsonb_build_array(jsonb_build_object('title', btrim(e.race_proof), 'done', true)) else '[]'::jsonb end
          || case when nullif(btrim(e.race_cue), '') is not null then jsonb_build_array(jsonb_build_object('title', btrim(e.race_cue), 'done', false)) else '[]'::jsonb end
          || case when exists (select 1 from public.planned_sessions ps where ps.athlete_id = v_a and ps.state = 'published' and ps.scheduled_on = e.race_on - 1)
                  then jsonb_build_array(jsonb_build_object('title', 'Shake out the day before',
                         'done', exists (select 1 from public.planned_sessions ps join public.session_completions c on c.planned_session_id = ps.id
                                          where ps.athlete_id = v_a and ps.scheduled_on = e.race_on - 1))) else '[]'::jsonb end
        end));
  end if;
  select jsonb_strip_nulls(jsonb_build_object(
      'name', r.event_name, 'on', r.race_on, 'class', r.class, 'line', r.line, 'pr', r.pr, 'seconds', r.seconds, 'pace', r.pace,
      'first_half', r.first_half, 'second_half', r.second_half,
      'splits', (select to_jsonb(array_agg(x order by o)) from public.session_completions sc,
                   unnest(public.form_paces_seconds(sc.rep_paces)) with ordinality u(x, o) where sc.id = r.completion_id and x between 200 and 900), 'late', r.durability->>'line', 'late_verdict', r.durability->>'verdict',
      'next', case when r.recovery_until > v_today then 'Easy running until ' || to_char(r.recovery_until, 'FMMonth FMDD')
                                                       || '. Then the next block builds from this race.' end,
      'verified', exists (select 1 from public.form_run_splits sp where sp.completion_id = r.completion_id and sp.source in ('screenshot','watch','coach'))))
    into res from public.form_race_results r
   where r.athlete_id = v_a and r.race_on between v_today - 10 and v_today order by r.race_on desc limit 1;
  if up is null and res is null then return null; end if;
  return jsonb_strip_nulls(jsonb_build_object('upcoming', up, 'result', res));
end $function$
;
