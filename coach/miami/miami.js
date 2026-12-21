import { getAccessContext, signInWithPassword, sendMagicLink, authErrorMessage } from '/private/auth.js';
import { supabase as sb } from '/private/supabase-client.js';

const $ = (id) => document.getElementById(id);
const safe = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zdate = (iso) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(iso)).map((x)=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const near = (weekday) => {
  const d = new Date(`${zdate(new Date().toISOString())}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((weekday-d.getUTCDay()+7)%7));
  return d.toISOString().slice(0,10);
};
const fmt = (iso) => new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(iso));
let lane = 'thursday', preview = null, roster = [], availableAthletes = [], daySessions = [], runs = [], prepared = null, editorLoadedKey = '', weekStories = new Map();
const isThursday = () => lane === 'thursday';
function say(msg,error=false){$('status').textContent=msg;$('status').classList.toggle('error',error);}
async function rpc(name,args={}){const {data,error}=await sb.rpc(name,args);if(error)throw error;return data;}
async function dispatchEmails(){
  try{
    const {data,error}=await sb.functions.invoke('form-messages',{body:{action:'dispatch'}});
    if(error){
      let reason='';
      try{reason=(await error.context?.clone()?.json())?.code||'';}catch{}
      if(reason==='delivery_queue_error')return 'Email queue could not be claimed. Existing notices remain pending.';
      if(reason==='delivery_not_configured')return 'Email sender is not configured. Existing notices remain pending.';
      return 'Email delivery could not be completed. Existing notices remain pending.';
    }
    const sent=Number(data?.sent||0),failed=Number(data?.failed||0),processed=Number(data?.processed||0);
    if(failed)return `${sent} email${sent===1?'':'s'} sent; ${failed} failed and will be retried.`;
    return processed ? `${sent} email${sent===1?'':'s'} sent.` : 'No eligible email updates pending.';
  }catch{return 'Email delivery unavailable. Existing notices remain pending.';}
}

$('retryEmails').addEventListener('click',async()=>{
  const button=$('retryEmails');
  button.disabled=true;
  say('Checking approved, pending email updates…');
  try{
    const result=await dispatchEmails();
    say(result,/could not|unavailable|pending|failed|not completed|not configured/i.test(result));
  }finally{button.disabled=false;}
});

function formatPace(seconds) {
  if(!Number.isInteger(seconds)||seconds<1)return '';
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
}
function parsePace(raw) {
  const match=/^(\d{1,2}):([0-5]\d)$/.exec(String(raw||'').trim());
  if(!match)throw new Error('Enter a pace in m:ss per mile, such as 5:19.');
  const seconds=Number(match[1])*60+Number(match[2]);
  if(seconds<180||seconds>900)throw new Error('Pace must be between 3:00 and 15:00 per mile.');
  return seconds;
}
function setRow(part={}){
  const recoveryKind=part.recoveryKind||'jog';
  return `<div class="set">
    <label>Repeats<input data-part="repeatCount" type="number" min="1" max="30" value="${safe(part.repeatCount ?? 1)}" required></label>
    <label>Distance, m<input data-part="meters" type="number" min="0" max="10000" step="50" value="${safe(part.distance == null ? (part.durationSeconds ? 0 : 400) : Math.round(part.distance*1000))}"></label>
    <label>Work, seconds<input data-part="durationSeconds" type="number" min="0" max="3600" value="${safe(part.durationSeconds ?? '')}" placeholder="For timed holds"></label>
    <label>Fast pace per mile<input data-part="paceFast" type="text" inputmode="numeric" value="${safe(formatPace(part.paceLowSeconds))}" placeholder="5:19"></label>
    <label>Slow pace per mile<input data-part="paceSlow" type="text" inputmode="numeric" value="${safe(formatPace(part.paceHighSeconds))}" placeholder="5:25"></label>
    <label>Recovery, seconds<input data-part="recoverySeconds" type="number" min="0" max="900" value="${safe(part.recoverySeconds ?? 90)}" required></label>
    <label>Recovery kind<select data-part="recoveryKind">
      <option value="jog" ${recoveryKind==='jog'?'selected':''}>Easy jog</option>
      <option value="easy" ${recoveryKind==='easy'?'selected':''}>Walk / jog</option>
      <option value="standing" ${recoveryKind==='standing'?'selected':''}>Standing</option>
      <option value="float" ${recoveryKind==='float'?'selected':''}>Float</option>
    </select></label>
    <button class="remove" type="button" aria-label="Remove set" title="Remove set">✕</button></div>`;
}
function fillEditor(item){
  const f=$('workoutForm'); const blocks=item?.components||[];
  f.elements.title.value=item?.title||'Speed · Track';
  f.elements.intent.value=item?.intent||'Practice fast, controlled running on the track.';
  f.elements.details.value=item?.details||'';
  f.elements.duration.value=item?.duration||70;
  f.elements.paceMode.value=item?.paceMode||'paced';
  f.elements.warmup.value=Math.round((blocks.find((b)=>b.role==='warm_up')?.durationSeconds||1200)/60);
  f.elements.cooldown.value=Math.round((blocks.find((b)=>b.role==='cool_down')?.durationSeconds||900)/60);
  $('sets').innerHTML=blocks.filter((b)=>b.role==='work').map(setRow).join('')||setRow();
  renderIndividualPaces(item?.individualPaceOffsets||{});
  $('publish').disabled=true;prepared=null;
}
function renderIndividualPaces(offsets){
  const paced=roster.filter((r)=>allowed(r)&&r.mode==='paced');
  $('individualPane').hidden=!isThursday()||!paced.length;
  $('individualPaces').innerHTML=`<div class="individual-grid">${paced.map((r)=>{
    const delta=offsets[r.athlete_id];
    const per600=delta==null?'':String(Math.round(Number(delta)*600/1609.344));
    return `<div class="individual-row" data-athlete="${safe(r.athlete_id)}"><label>${safe(r.name)}<span class="unit">, seconds per 600 m</span></label><input data-individual-offset type="number" min="-25" max="90" step="1" value="${safe(per600)}" placeholder="Group"></div>`;
  }).join('')}</div>`;
}
function workoutPayload(){
  const f=$('workoutForm'); const warm=Number(f.elements.warmup.value||0)*60, cool=Number(f.elements.cooldown.value||0)*60;
  const paceMode=f.elements.paceMode.value;
  const components=[];
  if(warm>0)components.push({role:'warm_up',shape:'continuous',durationSeconds:warm,rpeLow:2,rpeHigh:3});
  for(const set of $('sets').children){
    const get=(field)=>Number(set.querySelector(`[data-part="${field}"]`).value||0);
    const getText=(field)=>set.querySelector(`[data-part="${field}"]`).value.trim();
    const reps=get('repeatCount'),meters=get('meters'),duration=get('durationSeconds'),recovery=get('recoverySeconds');
    if(!Number.isInteger(reps)||reps<1||reps>30||(!meters&&!duration)||meters>10000||duration>3600||recovery>900)
      throw new Error('Check set distances, repeats, and recovery.');
    if(meters&&duration)throw new Error('Use distance or duration for a set, not both.');
    const fast=getText('paceFast'),slow=getText('paceSlow');
    if(paceMode==='paced'&&(!fast||!slow))throw new Error('Every paced work set needs a fast and slow /mile target.');
    if(paceMode==='effort'&&(fast||slow))throw new Error('Clear clock targets before publishing an effort-only session.');
    const part={role:'work',shape:'repetitions',repeatCount:reps,rpeLow:5,rpeHigh:7};
    if(meters){part.distance=meters/1000;part.distanceUnit='km';}
    if(duration)part.durationSeconds=duration;
    if(recovery>0){part.recoverySeconds=recovery;part.recoveryKind=getText('recoveryKind');}
    if(paceMode==='paced'){
      part.paceLowSeconds=parsePace(fast);part.paceHighSeconds=parsePace(slow);
      if(part.paceLowSeconds>part.paceHighSeconds)throw new Error('Fast pace must be faster than slow pace.');
    }
    components.push(part);
  }
  if(cool>0)components.push({role:'cool_down',shape:'continuous',durationSeconds:cool,rpeLow:2,rpeHigh:3});
  const individualPaceOffsets={};
  for(const row of $('individualPaces').querySelectorAll('[data-athlete]')){
    const raw=row.querySelector('[data-individual-offset]').value.trim();
    if(!raw)continue;
    const secondsOver600=Number(raw);
    if(paceMode!=='paced'||!Number.isInteger(secondsOver600)||secondsOver600< -25||secondsOver600>90)
      throw new Error('Individual adjustments must be whole seconds, from -25 to +90 per 600m, on a paced session.');
    individualPaceOffsets[row.dataset.athlete]=Math.round(secondsOver600*1609.344/600);
  }
  if(Object.keys(individualPaceOffsets).length && /\b\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}\b/.test(f.elements.details.value)){
    throw new Error('Remove shared rep clock ranges from setup text when individual paces are prescribed. The work sets show each athlete their own targets.');
  }
  return {title:f.elements.title.value.trim(),intent:f.elements.intent.value.trim(),
    details:f.elements.details.value.trim(),duration:Number(f.elements.duration.value),paceMode,components,
    ...(Object.keys(individualPaceOffsets).length?{individualPaceOffsets}:{})};
}
function allowed(r){return Boolean(r.session_id&&r.version_id&&r.state==='published'&&!r.paused&&!r.protected&&!r.override&&!r.filed);}
function rosterContent(){
  const editable=roster.filter(allowed);
  $('count').textContent=`${roster.length} subscribed`;
  $('roster').innerHTML=roster.map((r)=>{
    const flags=[];if(!r.session_id)flags.push('No linked session');if(r.paused)flags.push('Paused');if(r.protected)flags.push('Study-owned plan');if(r.override)flags.push('Individual edit');if(r.filed)flags.push('Already filed');if(r.state&&r.state!=='published')flags.push('Not published');
    const dist=r.distance ? `${r.distance} ${r.unit||'mi'}` : '';
    return `<div class="row"><span>${safe(r.name)}<small>${r.mode==='effort'?'Own effort':'Own pace'}</small></span><span>${safe(r.title||'No assigned Saturday session')}${dist?`<small>${safe(dist)}</small>`:''}</span><span class="flag ${flags.length?'':'good'}">${safe(flags.join(' · ')||(isThursday()?'Ready':'Own distance'))}</span></div>`;
  }).join('')||'<p class="hint">No athletes are subscribed yet.</p>';
  if(isThursday())$('publishNote').textContent=`${editable.length} linked and unfinished Weeks can be revised. Individual overrides, filed sessions and unlinked athletes stay unchanged.`;
}
async function loadWeekStories(){
  weekStories=new Map();
  const relevant=isThursday()?roster.filter(allowed).filter((r)=>r.week_id):[];
  if(!relevant.length){$('storiesPane').hidden=true;$('storyList').innerHTML='';return;}
  const ids=[...new Set(relevant.map((r)=>r.week_id))];
  const {data,error}=await sb.from('training_weeks').select('id,athlete_id,intent,matters_because').in('id',ids);
  if(error)throw error;
  const status=await rpc('form_miami_week_story_status',{p_on_date:$('date').value});
  for(const week of data||[])weekStories.set(week.id,week);
  $('storyList').innerHTML=relevant.map((r)=>{
    const w=weekStories.get(r.week_id);if(!w)return '';
    return `<div class="story" data-week="${safe(w.id)}"><h3>${safe(r.name)} <small>${status?.[w.id]?'Current':'Review needed'}</small></h3>
      <label>What changed, up to 100 characters<input data-story="intent" maxlength="100" value="${safe(w.intent||'')}" required></label>
      <label>Why it matters, up to 125 characters<textarea data-story="matters_because" maxlength="125" rows="2" required>${safe(w.matters_because||'')}</textarea></label></div>`;
  }).join('');
  $('storiesPane').hidden=!$('storyList').children.length;
}
function meetingContent(){
  const r=preview.run;
  $('runState').textContent=r?r.status[0].toUpperCase()+r.status.slice(1):'No meetup';
  // Most weeks already have their hosted occurrence linked. Keep the chooser
  // available without making a large native select the focus of the section.
  $('runLinkControls').open = !r;
  $('meeting').innerHTML=r?`<div class="meeting"><h3>${safe(r.title)}</h3>
    <dl class="meetingFacts"><div><dt>When</dt><dd>${safe(fmt(r.starts_at))}</dd></div>
    <div><dt>Where</dt><dd>${safe(r.meet_name)}<span>${safe(r.meet_address)}</span></dd></div></dl>
    <p class="hint">Attendance and RSVPs are managed in <a href="/runs/">Runs</a>.</p></div>`
    :`<p class="no-meetup">No FORM ${isThursday()?'Thursday':'Saturday'} meetup is linked here for this date.</p><p class="hint">${isThursday()?'The track workout remains in each athlete’s Week.':'Everyone still has their own prescribed distance. A meetup is optional.'}</p>`;
  const choices=runs.filter((x)=>x.kind===(isThursday()?'track':'long_run')&&x.status==='scheduled'&&zdate(x.starts_at)===$('date').value);
  $('runSelect').innerHTML=`<option value="">Choose a published ${isThursday()?'track':'long run'} occurrence</option>`+choices.map((x)=>`<option value="${safe(x.id)}">${safe(x.title)} · ${safe(fmt(x.starts_at))}</option>`).join('');
  $('linkRun').disabled=!choices.length;
}
function management(){
  const existing=new Set(roster.map((r)=>r.athlete_id));
  const candidates=availableAthletes.filter((a)=>!existing.has(a.id));
  const selectable=daySessions.filter((s)=>existing.has(s.athlete_id));
  $('manage').innerHTML=`<div class="manage-grid"><label>Add athlete<select id="addAthlete"><option value="">Choose athlete</option>${candidates.map((a)=>`<option value="${safe(a.id)}">${safe(a.display_name)}</option>`).join('')}</select></label>${isThursday()?'<label>Track mode<select id="addMode"><option value="paced">Own pace</option><option value="effort">Own effort</option></select></label>':''}<button id="subscribe" type="button">Subscribe</button></div>`
  + (isThursday()?`<div class="manage-grid"><label>Existing athlete<select id="modeAthlete"><option value="">Choose subscribed athlete</option>${roster.map((r)=>`<option value="${safe(r.athlete_id)}">${safe(r.name)} · ${r.mode==='effort'?'Own effort':'Own pace'}</option>`).join('')}</select></label><label>Thursday target mode<select id="modeValue"><option value="">Choose mode</option><option value="paced">Own pace · shared clock targets</option><option value="effort">Own effort · same sets, no clock targets</option></select></label><button id="changeMode" type="button">Save track mode</button></div><p class="hint">Changing a subscriber's mode applies to upcoming shared Thursdays until the coach changes it again. It does not rewrite an already published version.</p>`:'')
  + (isThursday()?`<p class="hint">Link one exact Thursday session per athlete and date. Changing this link does not erase a prior session.</p>${roster.map((r)=>`<div class="row"><span>${safe(r.name)}</span><label><select data-link="${safe(r.athlete_id)}"><option value="">Choose dated session</option>${selectable.filter((s)=>s.athlete_id===r.athlete_id).map((s)=>`<option value="${safe(s.id)}" ${s.id===r.session_id?'selected':''}>${safe(s.title)}</option>`).join('')}</select></label><button data-attach="${safe(r.athlete_id)}" type="button">Link</button></div>`).join('')}`:'');
}
async function loadDateSessions(){
  if(!isThursday()){daySessions=[];return;}
  const {data: sessions,error}=await sb.from('planned_sessions').select('id,athlete_id,state').eq('scheduled_on',$('date').value).eq('state','published');
  if(error)throw error;
  if(!sessions?.length){daySessions=[];return;}
  const {data:versions,error:vErr}=await sb.from('planned_session_versions').select('planned_session_id,title,version_number').in('planned_session_id',sessions.map((s)=>s.id)).order('version_number',{ascending:false});
  if(vErr)throw vErr;
  const latest=new Map();(versions||[]).forEach((v)=>{if(!latest.has(v.planned_session_id))latest.set(v.planned_session_id,v.title);});
  daySessions=sessions.map((s)=>({...s,title:latest.get(s.id)||'Session'}));
}
async function loadRuns(){
  const {data,error}=await sb.from('collective_runs_current').select('id,title,author_kind,kind,visibility,starts_at,status,meet_name,meet_address').eq('author_kind','form').order('starts_at',{ascending:false}).limit(150);
  if(!error)runs=data||[];
}
async function load(){
  say('Reading the published calendar…');prepared=null;$('publish').disabled=true;
  const date=$('date').value;
  [preview]=await Promise.all([rpc('form_miami_preview',{p_lane:lane,p_on_date:date}),loadDateSessions(),loadRuns()]);
  roster=preview.roster||[];
  $('practiceTitle').textContent=isThursday()?'FORM Thursday':'FORM Saturday';
  $('practiceIntro').textContent=isThursday()?'One shared workout with a reference pace and individual targets where needed. Named exceptions stay protected.':'Everyone runs their assigned distance. No meetup unless one is posted.';
  $('sessionPane').hidden=!isThursday();
  $('revision').textContent=preview.publication?`Revision ${preview.publication.revision}`:'First publication';
  const key=`${date}:${lane}:${preview.publication?.revision||0}`;
  if(isThursday()&&editorLoadedKey!==key){
    const source=preview.publication?.payload||roster.find((r)=>allowed(r)&&r.mode==='paced')||roster.find(allowed);
    fillEditor(source);editorLoadedKey=key;
  }
  rosterContent();meetingContent();management();await loadWeekStories();say('Calendar ready.');
}
async function prime(){
  const access=await getAccessContext();if(!access.session||!access.coachMemberships.length){$('gate').hidden=false;$('work').hidden=true;return;}
  $('gate').hidden=true;$('work').hidden=false;
  const {data:athletes,error}=await sb.from('athletes').select('id,display_name,active').eq('active',true).order('display_name');
  if(!error) availableAthletes=athletes||[];
  await load();
}
$('signin').addEventListener('submit',async(e)=>{e.preventDefault();const f=new FormData(e.currentTarget);$('gateStatus').textContent='Signing in…';try{await signInWithPassword(f.get('email'),f.get('password'));await prime();}catch(err){$('gateStatus').textContent=authErrorMessage(err);}});
$('magic').addEventListener('click',async()=>{const f=new FormData($('signin'));try{await sendMagicLink(f.get('email'),'/coach/miami/');$('gateStatus').textContent='A sign-in link is on its way.';}catch(err){$('gateStatus').textContent=authErrorMessage(err);}});
document.querySelectorAll('[data-lane]').forEach((b)=>b.addEventListener('click',async()=>{lane=b.dataset.lane;document.querySelectorAll('[data-lane]').forEach((v)=>v.setAttribute('aria-pressed',String(v===b)));$('date').value=near(isThursday()?4:6);editorLoadedKey='';try{await load();}catch(e){say(e.message,true);}}));
$('date').value=near(4);
$('date').addEventListener('change',async()=>{editorLoadedKey='';try{await load();}catch(e){say(e.message,true);}});
$('workoutForm').addEventListener('input',()=>{prepared=null;$('publish').disabled=true;$('previewSummary').hidden=true;});
$('addSet').addEventListener('click',()=>{$('sets').insertAdjacentHTML('beforeend',setRow());prepared=null;$('publish').disabled=true;});
$('sets').addEventListener('click',(e)=>{if(e.target.closest('.remove')){e.target.closest('.set').remove();prepared=null;$('publish').disabled=true;}});
$('preview').addEventListener('click',async()=>{
  try{
    // Reload before signing the expected version set. A stale UI cannot publish.
    preview=await rpc('form_miami_preview',{p_lane:lane,p_on_date:$('date').value});roster=preview.roster||[];
    const payload=workoutPayload();const expected={};const names=[];
    roster.filter(allowed).forEach((r)=>{expected[r.session_id]=r.version_id;names.push(r.name);});
    if(!names.length)throw new Error('No editable linked Thursday sessions on this date.');
    prepared={payload,expected,date:$('date').value};$('publish').disabled=false;rosterContent();
    const adjusted=Object.entries(payload.individualPaceOffsets||{}).map(([id,seconds])=>{
      const athlete=roster.find((r)=>r.athlete_id===id);
      return `${athlete?.name||'Athlete'} ${seconds>=0?'+':''}${Math.round(seconds*600/1609.344)}s/600m`;
    });
    $('previewSummary').innerHTML = `<div class="publicationPreview__top"><strong>${names.length} linked Weeks</strong><span>Ready for review</span></div>
      <p>Paced athletes keep their individual targets. Effort-mode athletes receive the same sets without clock targets.</p>
      <details><summary>Affected athletes · ${names.length}</summary><p>${names.map(safe).join(' · ')}</p></details>
      ${adjusted.length?`<details><summary>Individual pace adjustments · ${adjusted.length}</summary><p>${adjusted.map(safe).join(' · ')}</p></details>`:''}`;
    $('previewSummary').hidden=false;
    say('Preview ready. Review the affected athletes, then publish.');
  }catch(err){prepared=null;$('publish').disabled=true;$('previewSummary').hidden=true;say(err.message,true);}
});
function confirmWeekPublication(count){
  const dialog=$('publishConfirm');
  $('publishConfirmDescription').textContent=`This updates ${count} linked athlete Weeks. Completed sessions, paused plans, study-owned sessions and individual overrides remain untouched.`;
  return new Promise((resolve)=>{
    let settled=false;
    const finish=(confirmed)=>{
      if(settled)return;
      settled=true;
      $('cancelPublish').removeEventListener('click',cancel);
      $('confirmPublish').removeEventListener('click',accept);
      dialog.removeEventListener('cancel',cancel);
      if(dialog.open)dialog.close();
      resolve(confirmed);
    };
    const cancel=(event)=>{event?.preventDefault();finish(false);};
    const accept=()=>finish(true);
    $('cancelPublish').addEventListener('click',cancel);
    $('confirmPublish').addEventListener('click',accept);
    dialog.addEventListener('cancel',cancel);
    dialog.showModal();
  });
}
$('workoutForm').addEventListener('submit',async(e)=>{
  e.preventDefault();if(!prepared||prepared.date!==$('date').value)return;
  const count=Object.keys(prepared.expected).length;
  if(!await confirmWeekPublication(count))return;
  $('publish').disabled=true;
  try{
    const out=await rpc('form_miami_publish_thursday',{p_on_date:prepared.date,p_payload:prepared.payload,p_expected:prepared.expected});
    editorLoadedKey='';await load();say(`Published revision ${out.revision} to ${out.updated} athlete Weeks. Review the affected Week writing below before releasing queued email notices.`);
  }catch(err){say(`Not published: ${err.message}`,true);}
});
$('storyForm').addEventListener('submit',async(e)=>{
  e.preventDefault();
  try{
    const updates=[];
    for(const entry of $('storyList').children){
      const id=entry.dataset.week,old=weekStories.get(id);
      if(!old)throw new Error('An athlete Week has changed. Reload the calendar.');
      const intent=entry.querySelector('[data-story="intent"]').value.trim();
      const why=entry.querySelector('[data-story="matters_because"]').value.trim();
      if(intent.length<15||intent.length>100||why.length<15||why.length>125||/[—\n\r]/.test(intent+why))
        throw new Error('Every Week needs two short, plain sentences without em dashes or line breaks.');
      if(intent===old.intent&&why===old.matters_because)throw new Error('Reauthor or reconfirm both Week sentences after the session changed. Unchanged text cannot be marked reviewed.');
      updates.push({id,intent,matters_because:why});
    }
    if(!updates.length)throw new Error('There are no linked Weeks to review.');
    $('saveStories').disabled=true;
    let saved=0;
    for(const item of updates){
      const {error}=await sb.from('training_weeks').update({intent:item.intent,matters_because:item.matters_because}).eq('id',item.id);
      if(error)throw new Error(`Saved ${saved} Week stories, then stopped: ${error.message}`);
      saved++;
    }
    const statuses=await rpc('form_miami_week_story_status',{p_on_date:$('date').value});
    const stale=updates.filter((r)=>statuses?.[r.id]!==true);
    if(stale.length)throw new Error(`${saved} Week stories saved, but ${stale.length} are still stale. Review the affected plans before notifying athletes.`);
    await loadWeekStories();const mail=await dispatchEmails();say(`${saved} Week stories verified current after publication. ${mail}`);
  }catch(err){say(err.message,true);}finally{$('saveStories').disabled=false;}
});
$('manage').addEventListener('click',async(e)=>{
  const target=e.target.closest('button');if(!target)return;
  try{
    if(target.id==='subscribe'){
      const athlete=$('addAthlete').value;if(!athlete)throw new Error('Choose an athlete.');
      await rpc('form_miami_set_subscription',{p_athlete_id:athlete,p_lane:lane,p_enabled:true,p_mode:isThursday()?$('addMode').value:'effort'});
    }else if(target.id==='changeMode'){
      const athlete=$('modeAthlete').value,mode=$('modeValue').value,person=roster.find((r)=>r.athlete_id===athlete);
      if(!person||!['paced','effort'].includes(mode))throw new Error('Choose a subscribed athlete and a track mode.');
      if(person.mode===mode)throw new Error(`${person.name} already uses that track mode.`);
      if(!confirm(`Set ${person.name} to ${mode==='effort'?'own effort (no shared clock targets)':'own pace (shared clock targets)'} for upcoming FORM Thursdays? This does not change previously published sessions.`))return;
      await rpc('form_miami_set_subscription',{p_athlete_id:athlete,p_lane:'thursday',p_enabled:true,p_mode:mode});
    }else if(target.dataset.attach){
      const id=target.dataset.attach,session=document.querySelector(`[data-link="${id}"]`)?.value;if(!session)throw new Error('Choose a specific published Thursday session.');
      await rpc('form_miami_set_link',{p_athlete_id:id,p_session_id:session});
    }else return;
    await load();say('Saved. The Week link is ready for the next shared publication.');
  }catch(err){say(err.message,true);}
});
$('linkRun').addEventListener('click',async()=>{
  const id=$('runSelect').value;const item=runs.find((r)=>r.id===id);if(!item)return;
  if(!confirm(`Link ${item.title} to FORM ${lane}? This will notify the subscribed athletes and expose the existing Who’s in RSVP.`))return;
  try{await rpc('form_miami_link_run',{p_lane:lane,p_on_date:$('date').value,p_run_id:id});await load();say('Run linked. RSVP and in-app notices are available; email delivery was not requested.');}catch(err){say(err.message,true);}
});
$('nudgeForm').addEventListener('submit',async(e)=>{
  e.preventDefault();const f=new FormData(e.currentTarget),title=f.get('title').trim(),body=f.get('body').trim();
  if(!confirm(`Send “${title}” to ${roster.length} subscribed FORM ${lane} athletes?`))return;
  try{const count=await rpc('form_miami_nudge',{p_lane:lane,p_on_date:$('date').value,p_title:title,p_body:body,p_key:crypto.randomUUID()});e.currentTarget.reset();const mail=await dispatchEmails();say(`Message saved for ${count} athletes. ${mail}`);}catch(err){say(err.message,true);}
});
prime().catch((e)=>{$('gate').hidden=false;$('work').hidden=true;$('gateStatus').textContent=authErrorMessage(e);});
