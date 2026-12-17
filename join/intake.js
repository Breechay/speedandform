(function(){
  'use strict';
  const form=document.getElementById('intake'),steps=[...form.querySelectorAll('.step')];
  const back=document.getElementById('back'),next=document.getElementById('next'),send=document.getElementById('send'),status=document.getElementById('status');
  const received=document.getElementById('received'),field=n=>form.elements.namedItem(n);
  const value=n=>String(field(n).value||'').trim();
  const api='https://pbgsjjegycacodiltbhn.supabase.co/rest/v1/rpc/submit_website_inquiry';
  const key='sb_publishable_5Dg5TUvnh2mEo-zCYAbgmw_WHNXKDqj';
  let index=0,busy=false,accepted=false,submissionId=null;
  const newport=new URLSearchParams(location.search).get('race')==='newport';
  if(newport){field('race').value='Newport half marathon · April 17, 2027';document.getElementById('hero').innerHTML='Road to<br>Newport.';document.getElementById('race-date').hidden=false;document.getElementById('hero-line').textContent='13.1 miles. Your own plan.';document.getElementById('road-end').textContent='Race day';document.title='Road to Newport | FORM';}
  function show(i,focus=true){
    index=i;steps.forEach((s,j)=>s.hidden=j!==i);
    document.getElementById('progress').style.width=((i+1)/3*100)+'%';
    document.getElementById('step-label').textContent=(i+1)+' of 3';
    back.hidden=i===0;next.hidden=i===2;send.hidden=i!==2;
    if(focus){steps[i].querySelector('h2').focus({preventScroll:true});document.querySelector('.form-wrap').scrollIntoView({block:'start',behavior:'auto'});}
  }
  function valid(i){
    for(const el of steps[i].querySelectorAll('input,select,textarea'))if(!el.disabled&&!el.reportValidity())return false;
    return true;
  }
  function conditionals(){
    const other=value('race')==='Another race';
    document.getElementById('other-race').hidden=!other;field('race_detail').disabled=!other;field('race_detail').required=other;
    const noRace=!value('race')||value('race')==='No race yet';document.getElementById('race-status').hidden=noRace;field('registration').disabled=noRace;
    const half=value('half')==='Yes';document.getElementById('half-time').hidden=!half;field('half_time').disabled=!half;
  }
  function payload(){
    const unit=value('unit'),line=(name,v)=>name+': '+(v||'Not provided');
    return {offer:'remote',name:value('name'),email:value('email'),location:value('location'),company_website:value('company_website'),
      landing_path:'/join/',utm_source:'form-friend-referral',utm_content:newport?'newport-2027':'general',
      message:[newport?'FORM · Race intake · Newport group':'FORM · Athlete intake',line('Invited by',value('referrer')),line('Race',value('race')==='Another race'?value('race_detail'):value('race')),line('Registration',field('registration').disabled?'Not applicable':value('registration')),
      line('Running history',value('history')),line('Recent runs per week',value('frequency')),line('Weekly distance',value('weekly')+' '+unit),line('Longest run, last 30 days',value('longest')+' '+unit),line('Available run days',value('availability')),
      line('Previous half marathon',value('half')),line('Most recent time',field('half_time').disabled?'Not applicable':value('half_time')),line('Other sports',value('sports')),line('Strength / programs',value('strength')),
      line('Goal',value('goal')),line('Goal time',value('goal_time')),line('Past injury status',value('injury')),line('Current limitation status',value('trouble')),
      line('Instagram',value('instagram')),line('Strava',value('strava')),line('Preferred app access',value('platform')),line('Anything else',value('notes')),
      ...(['wake','bed','work','training_times','meals','food'].some(n=>value(n))?[line('Wake time',value('wake')),line('Bedtime',value('bed')),line('Work / school',value('work')),line('Training times',value('training_times')),line('Typical meals',value('meals')),line('Food preferences',value('food'))]:[]),'Consent: coaching review and contact. No account or race registration created.'].join('\n')};
  }
  form.addEventListener('change',conditionals);
  next.addEventListener('click',()=>{if(!busy&&valid(index))show(index+1);});
  back.addEventListener('click',()=>{if(!busy)show(index-1);});
  form.addEventListener('keydown',event=>{if(event.key==='Enter'&&index<2&&event.target.tagName==='INPUT'&&event.target.type!=='checkbox'){event.preventDefault();next.click();}});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||accepted)return;
    for(let i=0;i<steps.length;i++){const bad=[...steps[i].querySelectorAll('input,select,textarea')].find(el=>!el.disabled&&!el.checkValidity());if(bad){show(i);bad.reportValidity();return;}}
    if(index!==2)return;
    const body=payload();
    if(body.message.length>3000||new TextEncoder().encode(JSON.stringify(body)).length>6800){status.textContent='Please shorten your notes before sending.';status.focus();return;}
    if(new URLSearchParams(location.search).get('form_qa')==='1'){status.textContent='Test mode: nothing was sent.';return;}
    if(!submissionId)submissionId=crypto.randomUUID();
    busy=true;send.disabled=true;back.disabled=true;send.textContent='Sending…';status.textContent='';
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',apikey:key},body:JSON.stringify({p_submission_id:submissionId,p_payload:body}),signal:controller.signal});
      const receipt=await response.json();
      if(!response.ok||receipt.accepted!==true||receipt.submission_id!==submissionId)throw Error('No valid receipt');
      accepted=true;form.reset();form.hidden=true;received.hidden=false;document.getElementById('done').focus();
    }catch(_){status.textContent='Your answers are still here. We couldn’t confirm receipt. Try again, or contact Brice directly.';status.focus();send.textContent='Try again';}
    finally{clearTimeout(timer);busy=false;back.disabled=false;if(!accepted)send.disabled=false;}
  });
  // Progressive enhancement: disable native hidden-step validation; each visible step
  // and the whole form are checked explicitly before any network request.
  form.noValidate=true;next.disabled=false;send.disabled=false;conditionals();show(0,false);
}());
