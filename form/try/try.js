(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, screen=$('#screen'),nav=$('#tabs'),dialog=$('#practice');
const profiles={
 emily:{name:'Emily',story:'Her first half marathon.',line:'Emily, Jessie and Isabella are training for Newport together.',screens:['road','week','run','lift','mobility']},
 brice:{name:'Brice',story:'The coach trains, too.',line:'A mile on the track on Thursday. On Sunday, a run of his own.',screens:['after','week','mile','sunday','next']},
 adrian:{name:'Adrian',story:'A stronger runner.',line:'Four lifts in a week, plus a sample day of meals.',screens:['today','week','strength','sets','meals','body']}
};
const icons={
 road:['Road','Newport Half','M2 17h4c6 0 6-10 12-10h4'],
 week:['Week','The week','M3 6h18v15H3z M3 10h18 M8 3v5m8-5v5M8 14h2m4 0h2m-8 3h2'],
 run:['Run','Easy runs and strides','M12 3v3m-2-3h4m4 5 2-2M12 14l3-4M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z'],
 lift:['Strength','Two days in the gym','M7 12h10M4 6h3v12H4zm13 0h3v12h-3zM2 10v4m20-4v4'],
 mobility:['Mobility','After the long run','M3 13h4l3-9 4 16 3-10 2 3h3'],
 after:['Run','After a run','M3 5h16v2H3zm0 6h13v2H3zm0 6h17v2H3z'],
 mile:['Mile','The mile trial','M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm9-5v5l3 2'],
 sunday:['Review','Sunday review','M4 19V9m5 10V5m6 14v-7m5 7V7'],
 next:['Next','Between blocks','M3 12h17m-7-7 7 7-7 7'],
 today:['Today','Monday’s lift','M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'],
 sets:['Sets','Record a set','M4 12l5 5L20 6'],
 meals:['Meals','Sample meals','M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0'],
 body:['Body','Muscles at work','M9.5 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3 9q9 3 18 0M12 11v4l-4 7m4-7 4 7']
};
icons.strength=['Lifts','Strength plan',icons.lift[2]];
const dayNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const lifts=[[["Incline Dumbbell Bench Press",4,"8"],["Chin-Up",3,"7"],["Chest-Supported Dumbbell Row",3,"10"],["Incline Dumbbell Curl",2,"12"],["Low-Incline Dumbbell Fly",2,"12"],["Dumbbell Lateral Raise",3,"15"],["Chest-Supported Dumbbell Rear-Delt Fly",2,"15"],["Seated Dumbbell Overhead Triceps Extension",2,"12"]],[["Bulgarian Split Squat",3,"6 each"],["Dumbbell Romanian Deadlift",3,"6"],["Dumbbell Goblet Squat",2,"10"],["Hamstring Bridge Walkout",2,"4"],["Side-Lying Hip Adduction",3,"15 each"],["Seated Dumbbell Calf Raise",2,"12"],["Dumbbell Suitcase Hold",2,"30 sec each"]],[["Pull-Up",3,"7"],["Flat Dumbbell Bench Press",3,"8"],["Bench-Supported One-Arm Dumbbell Row",3,"10 each"],["Flat Dumbbell Fly",2,"12"],["Dumbbell Lateral Raise",3,"15"],["Chest-Supported Dumbbell Rear-Delt Fly",3,"15"],["Hammer Curl",2,"10"],["Lying Dumbbell Triceps Extension",2,"12"]],[["Dumbbell Step-Up",3,"6 each"],["Dumbbell Hip Thrust",2,"8"],["Hamstring Bridge Walkout",2,"4"],["Dumbbell Goblet Squat",2,"12"],["Dead Bug",3,"8 each"],["Side Plank",2,"45 sec each"]]]; 
const emLifts=[
 [['Incline dumbbell press',3,10],['Lat pulldown',3,10],['Chest-supported row',3,10],['Cable lateral raise',3,15],['Accordion crunch',3,15],['Russian twist',2,20],['Flutter kicks',2,'30 sec']],
 [['Pogo hops',3,15],['Barbell hip thrust',4,10],['Bulgarian split squat',3,8],['Glute back extension',3,12],['Cable pull-through',3,12],['Standing dumbbell press',3,6],['90/90 crunch',2,15],['Reverse crunch',3,12],['Bicycle crunch',2,20]]
];
const gym=['Chest & back','Hinge & legs','Back & arms','Glutes & single leg'];
const gymDays=['Mon 21','Thu 24','Fri 25','Sun 27'];
const meals=[['Breakfast','Peanut butter toast, an orange and milk.','x025.jpeg'],['Lunch','A full meal at work.',''],['Pasta box','Spaghetti with meat sauce.','x026.jpeg'],['Dinner','Beef, rice, beans and green beans.','x027.jpeg']];
const parts=['Chest','Shoulders','Biceps','Core','Quads','Lats','Upper back','Glutes','Hamstrings','Calves'];
const bodyRows=['Mon · Incline press and fly|Fri · Flat press and fly','Mon + Fri · Lateral raise and rear-delt fly','Mon · Incline curl|Fri · Hammer curl','Thu · Suitcase hold|Sun · Dead bug and side plank','Thu · Split squat and goblet squat|Sun · Step-up and goblet squat','Mon · Chin-up|Fri · Pull-up','Mon · Chest-supported row|Fri · One-arm row','Thu · Split squat|Sun · Step-up and hip thrust','Thu · Romanian deadlift|Thu + Sun · Bridge walkout','Thu · Seated calf raise'];
const mileTimes=['9:28','9:41','9:56','10:01','9:52'];
const photo='/media/library/';
let person='emily', index=0, workout=0, movement=0, page=0, part=-1, meal=0, goal='', feel='',emLift=0, changed=false, short=false;
const marks=new Set(), selectedDays=new Set(),eaten=new Set();
const art=(file,cls='',alt='')=>`<img class="${cls}" alt="${alt}" src="./art/${file}">`;
const graphic=i=>['x007.webp','x005.png','x008.webp','x006.png'][i];
const profile=()=>profiles[person], name=()=>profile().name, current=()=>profile().screens[index];
const avatar=()=>`<img class="tiny" alt="${name()}" src="${person==='brice'?'/assets/home/20261001/brice-owner-1021.webp':'./art/av-'+person+'.jpg'}">`;
const head=(label,title,sub='')=>`<div class="mast"><span>${label}</span>${avatar()}</div><h3>${title}</h3>${sub?`<p class="sub">${sub}</p>`:''}`;
const hero=(date,title,img,figure=false)=>`<div class="cover ${figure?'figure':''}"><img class="coverpic" alt="" src="${figure?'./art/':img.startsWith('x')?'./art/':photo}${img}"><div class="mast"><span>${date}</span>${avatar()}</div><h3>${title}</h3></div>`;
const go=(tab,title,small='',img='',i='')=>`<button class="row" data-go="${tab}" data-i="${i}"><span>${small?`<small>${small}</small>`:''}${title}</span>${img?art(img):''}<i>›</i></button>`;
const action=(text,attrs)=>`<button class="action" ${attrs}>${text}<span aria-hidden="true">→</span></button>`;
const list=items=>`<div class="list">${items.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
const sets=n=>lifts[n].reduce((s,r)=>s+r[1],0);
const uses={};let just='';
const tip=(key,text)=>(uses[key]||0)<2?`<p class="tip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.800V16h7.200v-2.200A6 6 0 0 0 12 3ZM9.500 19.500h5"/></svg>${text}</p>`:'';
const bricks=n=>`<span class="dose" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
const titleRow=(p)=>`<div class="pair"><h4>${p}</h4></div>`;
const weekBar=(n,days)=>`<div class="strip">${dayNames.map((d,i)=>`<div class="${days.includes(i)?'has':''}"><small>${d}</small>${i+n}</div>`).join('')}</div>`;
const path='M174 -15 C173 59 104 84 104 155 S281 244 281 336 S103 431 103 536 S218 635 218 744';
const road=()=>`<div class="road-top">${head('The road','Newport Half','Saturday, April 17, 2027')}<p>Run the whole half, strong to the line.</p></div>
<div class="journey">
 <svg preserveAspectRatio="none" viewBox="0 0 360 690" aria-hidden="true"><path class="bed" d="${path}"/><path class="edge" d="${path}"/><path class="paint" d="${path}"/></svg>
 ${art('emily.png','runner','Emily running toward Newport')}
 <div class="friends"><div>${art('jessie.jpg')}<span aria-label="Isabella">I</span></div><b>You, Jessie and Isabella</b><small>You started two weeks ahead.</small></div>
 <button class="pin today" data-go="run"><small>Wed, Dec 23</small>2 mi easy<br>+ 4 strides</button>
 <button class="pin ahead" data-expand="road" aria-expanded="false"><small>Before Newport</small>The road ahead <span>+</span></button>
</div>
<div id="markers" hidden>${list([['Jan 6','The mile'],['Feb 3','3 × 5 min steady'],['Mar 6','8 miles'],['Apr 3','11 miles']])}
${go('week','This week','Dec 21–27') }${titleRow('April 17 · 13.1 miles') }</div>`;
function week(){
 if(person==='emily')return head('Dec 21–27','Emily’s week','Week 3 of 19')+weekBar(21,[2,3,changed?6:5])+`<p class="open">Mon + Tue · Open</p>`+go('run','2 mi easy + 4 strides','Wed 23','drill_skip.webp')+go('lift','Upper push & pull','Wed 23','female_pull.webp',0)+go('lift','Glutes','Thu 24','fig_hinge.webp',1)+`<p class="open">${changed?'Fri + Sat':'Fri'} · Open</p>`+go('run','4 mi easy',changed?'Sun 27':'Sat 26','emily.png',1)+go('mobility','Mobility · 20 min','After the run','female_calf.webp')+`<button class="textbtn" data-change>${changed?'Moved to Sunday · Undo':'Move Saturday to Sunday →'}</button><p class="note">Only in this preview.</p>`;
 if(person==='brice')return head('Dec 14–20','Brice’s week','Running and strength')+weekBar(14,[0,1,2,3,4,5,6])+list([['Mon','Chest & shoulders'],['Tue','3 × 6 min + mobility'],['Wed','Elliptical + back & arms']])+go('mile','The mile','Thu 17','brice_runner.webp')+list([['Thu','Hinge & power + mobility'],['Fri','Shoulders & arms'],['Sat','4 mi planned']])+go('after','5.02 mi','Sun 20 · Own run')+go('sunday','Sunday review');
 return head('Dec 21–27','Adrian’s week','4 lifts · '+lifts.reduce((n,l,i)=>n+sets(i),0)+' sets')+weekBar(21,[0,3,4,6])+gym.map((title,i)=>go('strength',title,gymDays[i]+' · '+lifts[i].length+' exercises',graphic(i),i)+(i===0?'<p class="open">Tue + Wed · Open</p>':i===2?'<p class="open">Sat · Open</p>':'')).join('')+go('body','Muscles at work');
}
let longRun=false;
function run(){return longRun?hero(changed?'Sunday, Dec 27':'Saturday, Dec 26','4 miles easy','waterfront-palms-four-600.webp')+`<div class="surface"><h4>Long run</h4><p>Walk a minute whenever you need it, then run again.</p><div class="reps">${[1,2,3,4].map(n=>'<b>'+n+' mi</b>').join('')}</div>${go('mobility','20 min of mobility','After your run','female_calf.webp')}${go('run','Wednesday’s run')}</div>`:
 head('Wednesday, Dec 23','2 miles easy','Then 4 × 100 m strides')+
 `<div class="drills">${art('drill_march.webp','','A-march') }${art('drill_skip.webp','','A-skip')}</div>
 ${list([['A-march','2 × 20 m'],['A-skips','2 × 20 m'],['Easy run','2 mi']])}
 <h4>Four strides</h4><div class="reps">${[1,2,3,4].map(()=>'<b>100 m</b>').join('')}</div>
 <p>Quick, light steps. Walk back between strides.</p>${go('lift','Upper push & pull','After the run','female_pull.webp',0)}${go('run','4 miles easy','Long run','',1)}`;}
function strength(em=false,opening=false){
 const w=em?emLift:workout, rows=em?emLifts[w]:lifts[w],title=em?['Upper push & pull','Glutes'][w]:gym[w];
 const days=!em&&!opening?`<div class="switch" role="group" aria-label="Choose a lift">${gymDays.map((day,i)=>`<button aria-pressed="${i===w}" data-workout="${i}">${day}</button>`).join('')}</div>`:'';
 const first=days?head('Strength',title)+days:hero(em?['Wednesday, Dec 23','Thursday, Dec 24'][w]:['Monday, Dec 21','Thursday, Dec 24','Friday, Dec 25','Sunday, Dec 27'][w],title,em?(w?'fig_hinge.webp':'female_pull.webp'):graphic(w),true);
 return first+`<div class="${days?'':'surface'}"><${em?'div':'button data-start="0"'} class="lead${!em&&(uses.start||0)<2?' peek':''}"><small>Start with</small><b>${rows[0][0]}</b>${bricks(rows[0][1])}<em>${rows[0][1]} sets of ${rows[0][2]}</em>${em?'':'<span class="arrow" aria-hidden="true">→</span>'}</${em?'div':'button'}>
 ${em?'':days?tip('workout','Rather do another day’s? Tap it.'):tip('start','Tap a lift to log its sets.')}
 <div class="pair then"><b>Then ${rows.length-1} more</b><small>${rows.reduce((s,r)=>s+r[1],0)} sets in all</small></div>
 ${em?list(rows.slice(1).map(([a,b,c])=>[a,b+' × '+c])):`<div class="work">${rows.slice(1).map(([a,b,c],i)=>`<button data-start="${i+1}"><span>${a}</span><b>${b} × ${c}</b></button>`).join('')}</div>`}
 ${em?go('lift',emLift?'Upper push & pull':'Glutes',emLift?'Wednesday':'Thursday','',1-emLift):opening?go('meals','Four meals','Sample day','x025.jpeg'):go('week','All four lifts')}
 </div>`;
}
function mobility(){return head('After the long run','Mobility',short?'Short version · 8 min':'Full session · 20 min')+
 `<div class="drills mob">${art('female_calf.webp','','Calf stretch against a wall') }${art('legs_wall.webp','','Legs up the wall')}</div>`+
 list(short?[['Roll','Calves and quads'],['Hamstrings','60 sec each'],['Hip flexors','60 sec each'],['Calves','60 sec each'],['Legs up the wall','1 min']]:[['Slow rolling','3 min'],['Hamstrings','2 × 60 sec each'],['Figure four','45 sec each'],['Hip flexor','60 sec each'],['Couch stretch','60 sec each'],['Wide rock-back','30 sec'],['Child’s pose','30 sec each'],['Calf, knee straight','60 sec each'],['Calf, knee bent','60 sec each'],['Legs up the wall','1 min']])+
 `<button class="textbtn" data-short>${short?'Full session':'Short on time? Try 8 minutes'} →</button>`;}
function after(){return hero('Sunday, Dec 20','Your run','raw-curve-dawn-600.webp')+
 `<div class="surface"><div class="number">5.02 <small>mi</small></div>
 <div class="facts"><div>49:07<small>Time</small></div><div>9:47<small>Per mile</small></div></div>
 <div class="splits" aria-label="Time per mile">${mileTimes.map((s,i)=>`<div><span>${i+1}</span><i style="width:${[79,71,61,57,64][i]}%;animation-delay:${60*i}ms"></i><b>${s}</b></div>`).join('')}</div>
 <p>This run was logged separately from the planned 11 miles.</p>${go('sunday','Sunday review')}</div>`;}
function mile(){return hero('Thursday, Dec 17','The mile','track-solo-away-600.webp')+
 `<div class="surface"><small>Time trial</small><div class="number">5:40</div>
 <h4>The plan</h4>${list([['Warm up','20 min easy'],['Strides','4 × 100 m'],['Track','1 mile'],['Cool down','15 min easy']])}
 ${go('week','Back to the week')}</div>`;}
function choice(key,val,on){return `<button class="chip" data-${key}="${val}" aria-pressed="${on}">${val}</button>`;}
function sunday(){
 const pages=[`<h3>Runs this week</h3>${list([['Tue','4.05 mi'],['Thu','5.60 mi'],['Sun','5.02 mi']])}<p>Thursday’s run includes the mile trial.</p>`,
 `<small>Thursday’s mile</small><div class="number">5:40</div><p>Four laps in the rain.</p>`,
 `<h3>How do you feel?</h3><div class="choices">${['Fresh','Okay','Tired'].map(x=>choice('feel',x,feel===x)).join('')}</div><p class="note">Preview only. Nothing is sent.</p>`,
 `<h3>Which days work?</h3><div class="choices">${dayNames.map(x=>choice('day',x,selectedDays.has(x))).join('')}</div><p>${selectedDays.size?dayNames.filter(x=>selectedDays.has(x)).join(', '):'Choose the days you have next week.'}</p>`];
 return hero('Dec 14–20','Sunday review','waterfront-palms-four-600.webp')+`<div class="surface"><div class="pair"><small>${page+1} of 4</small>${page?'<button class="textbtn" data-prev>Back</button>':''}</div>${pages[page]}${action(page===3?'Finish preview':'Next','data-sun')}</div>`;}
function between(){return hero('Between blocks','What’s next?','raw-curve-dawn-600.webp')+`<div class="surface"><p>Choose a direction for the next block.</p>
 ${[['Keep building','fig_hinge.webp'],['A race','brice_runner.webp'],['Stay moving','fig_mob.webp']].map(([label,img])=>`<button class="row" data-goal="${label}" aria-pressed="${goal===label}">${art(img)}<span>${label}</span><i>${goal===label?'✓':'+'}</i></button>`).join('')}
 <p class="note">${goal?'Selected for this preview. Nothing is sent.':'You can change your mind.'}</p>${goal?action('Back to the week','data-go="week"'):''}</div>`;}
function filing(){
 const rows=lifts[workout], [label,count,reps]=rows[movement],key=workout+'-',done=Array.from(marks).filter(x=>x.startsWith(key)).length,total=sets(workout);
 const got=i=>Array.from(marks).filter(x=>x.startsWith(key+i+'-')).length, here=got(movement), next=rows.findIndex((r,i)=>i>movement&&got(i)<r[1]);
 const lane=rows.map((r,i)=>`<span class="${i===movement?'now':''}">${Array.from({length:r[1]},(_,j)=>`<i class="${marks.has(key+i+'-'+(j+1))?'on':''}${just===i+'-'+(j+1)?' new':''}"></i>`).join('')}</span>`).join('');
 return head(gymDays[workout],gym[workout],`<span class="flip${just?' go':''}">${done}</span> of ${total} sets`)+
 `<div class="lane" role="img" aria-label="${done} of ${total} sets done">${lane}</div><progress hidden value="${done}" max="${total}"></progress>
 <h4>${label}</h4><p>${count} sets of ${reps}</p>
 <div class="sets${(uses.mark||0)<2&&!done?' peek':''}">${Array.from({length:count},(_,i)=>`<button class="chip${just===movement+'-'+(i+1)?' pop':''}" data-mark="${i+1}" aria-pressed="${marks.has(key+movement+'-'+(i+1))}">${i+1}</button>`).join('')}</div>
 ${here===count?(done===total?`<p class="won">All ${total} sets. That’s the lift.</p>`:next>=0?action('Next, '+rows[next][0],'data-start="'+next+'"'):''):tip('mark','Done a set? Tap it.')||'<p class="note">Tap again to undo.</p>'}
 <div class="pair then"><b>The whole lift</b></div><div class="work">${rows.map(([a,b,c],i)=>`<button data-start="${i}" aria-pressed="${movement===i}"><span>${a}</span><b>${got(i)===b?'✓':got(i)+' of '+b}</b></button>`).join('')}</div>`;
}
function food(){
 const [label,line,file]=meals[meal];
 return (file?hero('Sample day',label,file):head('Sample day',label))+`<div class="${file?'surface':''}"><p>${line}</p>
 <button class="textbtn" data-eat aria-pressed="${eaten.has(meal)}">${eaten.has(meal)?'✓ Had it · Undo':'Had it'}</button>
 <div class="pair"><h4>Today</h4><small>${eaten.size} of 4</small></div>
 ${meals.map(([l,desc,img],i)=>`<button class="row" data-meal="${i}" aria-pressed="${i===meal}">${img?art(img,'thumb'):'<span class="lunch">12:30</span>'}<span>${l}</span><i>${eaten.has(i)?'✓':'›'}</i></button>`).join('')}</div>`;
}
function body(){
 const bodyPic=n=>'x0'+n+'.webp',night=root.dataset.look==='night';
 const half=start=>`<div>${art(bodyPic((night?13:11)+(start?1:0)))}${parts.slice(start,start+5).map((p,j)=>(part<0||part===start+j)?art(bodyPic(15+start+j),'overlay'):'').join('')}</div>`;
 return head('Dec 21–27','Muscles at work','4 lifts · 73 sets')+`<div class="anatomy">${half(0)}${half(5)}</div><p>${part===-1?'Choose a muscle group.':bodyRows[part].split('|').join('<br>')}</p>
 <div class="choices">${parts.map((x,i)=>choice('part',x,part===i)).join('')}</div>`;}
const draw={road,week,run,lift:()=>strength(true),mobility,after,mile,sunday,next:between,today:()=>strength(false,true),strength,sets:filing,meals:food,body};
function render(keep=false){
 const k=current(), top=screen.scrollTop, focus=document.activeElement, focusAt=Array.from(screen.querySelectorAll('button')).indexOf(focus);
 const slides=profile().screens;
 if(nav.dataset.person!==person){
 nav.innerHTML=slides.map(t=>`<button data-tab="${t}" aria-label="${icons[t][1]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[t][2]}"/></svg>${icons[t][0]}</button>`).join('');
 nav.dataset.person=person;
 }
 nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===k));
 screen.setAttribute('aria-label',name()+' · '+icons[k][1]);screen.dataset.scene=k;
 screen.innerHTML=draw[k]();
 screen.scrollTop=keep?top:0;
 if(keep&&focusAt>=0)screen.querySelectorAll('button')[focusAt]?.focus({preventScroll:true});
 else if(focusAt>=0)screen.focus({preventScroll:true});
 $('#caption').innerHTML=icons[k][1]+'<small>'+(index+1)+' of '+slides.length+'</small>';
}
function choose(k){
 person=k;index=workout=movement=emLift=page=0;longRun=false;
 $$('.people button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.person===person));
 $('.story h2').textContent=profile().story;$('.story p').textContent=profile().line;
 render();
}
function move(k,i){
 if(!profile().screens.includes(k))return;
 if(k==='lift')emLift=Number(i||0);
 if(k==='run')longRun=Number(i)===1;
 if(k==='sunday')page=0;
 if(k==='today'||(k==='strength'&&i!==undefined)){workout=Number(i||0);movement=0}
 index=profile().screens.indexOf(k);render();
}
function turn(d){
 if(current()==='sunday'&&page+d>=0&&page+d<4){page+=d;render();return}
 const slides=profile().screens;
 move(slides[(index+d+slides.length)%slides.length]);
}
function sample(open){
 const frame=document.createElement('iframe');frame.title='Interactive FORM practice week';
 $('#loading').textContent='Opening the practice week…';
 frame.addEventListener('load',()=>{
  if(!frame.isConnected)return;
  $('#loading').textContent=frame.contentDocument?.querySelector('.fd-demo')?'Practice week':'Couldn’t load the practice week.';
 });
 frame.src='./practice/?'+new URLSearchParams({open,who:open!=='decision'&&person==='brice'?'brice':'emily',look:root.dataset.look});
 $('#sandbox').replaceChildren(frame);dialog.showModal();
}
dialog.addEventListener('close',()=>{$('#sandbox').replaceChildren();if(['#principles','#body'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search+'#week')});
$('#close').onclick=()=>dialog.close();
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.look){
 root.dataset.look=d.look;$$('.mode button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('meta[name=theme-color]').content=d.look==='night'?'#0b141d':'#f7f5f1';
 if(current()==='body')render(true);return}
 if(d.person)return choose(d.person);
 if(d.turn)return turn(+d.turn);
 if(d.tab||d.go)return move(d.tab||d.go,d.i);
 if(d.sample)return sample(d.sample);
 if(!screen.contains(b))return;
 if(d.expand){
 const box=$('#markers');box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden));b.querySelector('span').textContent=box.hidden?'+':'−';
 screen.scrollTo({top:box.hidden?0:screen.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
 if(d.workout!==undefined){uses.workout=(uses.workout||0)+1;workout=Number(d.workout);movement=0;render(true);return}
 if('change' in d)changed=!changed;
 else if('short' in d){short=!short;render();return}
 else if('sun' in d){if(page===3){move('next');return}page++;render();screen.focus({preventScroll:true});return}
 else if('prev' in d){page--;render();return}
 else if(d.feel)feel=d.feel;
 else if(d.day)selectedDays.has(d.day)?selectedDays.delete(d.day):selectedDays.add(d.day);
 else if(d.goal)goal=goal===d.goal?'':d.goal;
 else if(d.start!==undefined){uses.start=(uses.start||0)+1;movement=+d.start;move('sets');return}
 else if(d.mark){const x=workout+'-'+movement+'-'+d.mark;uses.mark=(uses.mark||0)+1;if(marks.has(x))marks.delete(x);else{marks.add(x);just=movement+'-'+d.mark}}
 else if(d.meal!==undefined){meal=+d.meal;render();return}
 else if('eat' in d)eaten.has(meal)?eaten.delete(meal):eaten.add(meal);
 else if(d.part)part=part===parts.indexOf(d.part)?-1:parts.indexOf(d.part);
 else return;
 render(true);just='';
});
let touch;
screen.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
screen.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;if(Math.abs(dx)>52&&Math.abs(dx)>1.7*Math.abs(dy))turn(dx<0?1:-1)},{passive:true});
$('.stage').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}});
function route(){
 const hash=location.hash.slice(1);
 if(['principles','body'].includes(hash)&&!dialog.open)sample(hash==='principles'?'lesson':'food');
 if(['road','brice','adrian','emily'].includes(hash))choose(hash==='road'?'emily':hash);
 if(hash==='feedback'&&$('#only40')&&!$('#only40').hidden)$('#only40').click();
}
choose('emily');route();addEventListener('hashchange',route);
})();
