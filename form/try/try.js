(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, screen=$('#screen'),nav=$('#tabs'),dialog=$('#practice');
const profiles={
 emily:{name:'Emily',story:'Her first half marathon.',line:'Emily, Jessie and Isabella are training for Newport together.',screens:['newport','road','today','week','run','lift']},
 brice:{name:'Brice',story:'The coach trains, too.',line:'Dinner before a long run. Tap a food and ask why it’s there.',screens:['plate','week','after','mile','sunday','next']},
 adrian:{name:'Adrian',story:'A stronger runner.',line:'Four lifts in a week, plus a sample day of meals.',screens:['today','week','strength','sets','meals','body']}
};
const icons={
 plate:['Plate','Dinner before 11 miles','M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
 newport:['Newport','Her first half','M4 21V4m0 1h13l-3 4 3 4H4'],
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
const profile=()=>profiles[person], name=()=>profile().name, current=()=>extra||profile().screens[index];
const avatar=()=>`<img class="tiny" alt="${name()}" src="${person==='brice'?'/assets/home/20261001/brice-owner-1021.webp':'./art/av-'+person+'.jpg'}">`;
const head=(label,title,sub='')=>`<div class="mast"><span>${label}</span>${avatar()}</div><h3>${title}</h3>${sub?`<p class="sub">${sub}</p>`:''}`;
const hero=(date,title,img,figure=false)=>`<div class="cover ${figure?'figure':''}"><img class="coverpic" alt="" src="${figure?'./art/':img.startsWith('x')?'./art/':photo}${img}"><div class="mast"><span>${date}</span>${avatar()}</div><h3>${title}</h3></div>`;
const go=(tab,title,small='',img='',i='')=>`<button class="row" data-go="${tab}" data-i="${i}"><span>${small?`<small>${small}</small>`:''}${title}</span>${img?art(img):''}<i>›</i></button>`;
const action=(text,attrs)=>`<button class="action" ${attrs}>${text}<span aria-hidden="true">→</span></button>`;
const list=items=>`<div class="list">${items.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
const sets=n=>lifts[n].reduce((s,r)=>s+r[1],0);
const titleRow=(p)=>`<div class="pair"><h4>${p}</h4></div>`;
const weekBar=(n,days)=>`<div class="strip">${dayNames.map((d,i)=>`<div class="${days.includes(i)?'has':''}"><small>${d}</small>${i+n}</div>`).join('')}</div>`;
// Law 64: what it does, why this much, one true thing. Example amounts.
const foods={
 Avocado:{hole:[17,37,17,17],x:19,y:37,line:'Good fat and fiber. It keeps you full.',know:['Salsa alone',1,'With avocado',4,'','Your body takes in four times more of the good red in tomatoes.'],also:'Salsa'},
 Lettuce:{hole:[45,14,18,13],x:46,y:13,line:'Cool and crisp. It makes a big bowl feel fresh.'},
 Beans:{hole:[76,27,15,17],x:80,y:28,line:'Energy, protein and plenty of fiber.'},
 Salsa:{hole:[52,40,13,15],x:51,y:40,line:'It counts as a vegetable. Have plenty.'},
 Rice:{hole:[78,57,15,18],x:79,y:58,amount:'2 cups',line:'Fills your legs for tomorrow.',why:['Most nights',1,'Tonight',2,'cup','Tomorrow is 11 miles. This is what you run on.']},
 Turkey:{hole:[33,66,25,21],x:33,y:66,line:'Lean protein. You build and repair with it.'}
};
// An amount is drawn with the food itself, never with a shape that stands for it.
const bowlful=`<svg class="bw" viewBox="0 0 64 54" aria-hidden="true"><defs><clipPath id="heap"><path d="M6 27C9 1 55 1 58 27Z"/></clipPath><linearGradient id="clay" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#5f8199"/><stop offset="1" stop-color="#2b4659"/></linearGradient></defs><image href="./art/grain_rice.webp" x="2" y="2" width="60" height="60" clip-path="url(#heap)" preserveAspectRatio="xMidYMid slice"/><path d="M2 26H62C62 42 50 51 32 51S2 42 2 26Z" fill="url(#clay)"/></svg>`;
const spoon='<img class="sp" alt="" src="./art/grain_salsa.webp">';
let food1='',layer='',taps=0;
const dim=(...h)=>{const m=[...h.map(([x,y,a,b])=>`radial-gradient(${a}% ${b}% at ${x}% ${y}%,transparent 82%,#000 118%)`),"url('./art/taco_bowl.webp') 0 0/100% 100%"].join(',');return `-webkit-mask:${m};mask:${m}`};
const plate=()=>{const o=foods[food1]||{line:'Every food is there for a reason.'},L=o[layer],icon=n=>(L[4]?bowlful:spoon).repeat(n);
 const doors=[['why','Why this much'],['know','Good to know']].filter(([d])=>o[d]&&d!==layer);if(layer)doors.push(['','Back']);
 return `<div class="platepage"><h4>Tap a food.</h4><div class="bowl ${food1?'picked':''}"><img alt="A turkey taco bowl" src="./art/taco_bowl.webp">${food1?`<div class="dim" style="${layer==='know'&&o.also?dim(o.hole,foods[o.also].hole):dim(o.hole)}"></div>`:''}${Object.entries(foods).map(([k,f])=>`<button class="pill" data-food="${k}" aria-pressed="${k===food1||layer==='know'&&k===o.also}" style="left:${f.x}%;top:${f.y}%"><span>${k}</span></button>`).join('')}</div>
 <div class="tell" aria-live="polite"><div class="nm"><b>${food1||'Dinner before 11 miles'}</b><span>${o.amount||''}</span></div>${L?`<div class="side2"><div><small>${L[0]}</small><span>${icon(L[1])}</span></div><div><small>${L[2]}</small><span>${icon(L[3])}</span></div></div><p>${L[5]}</p>`:`<p>${o.line}</p>`}${doors.length?`<div class="doors">${doors.map(([d,t])=>`<button data-layer="${d}">${t}</button>`).join('')}</div>`:''}</div>${on('week','See his week')}</div>`};
const on=(tab,text)=>`<button class="onward" data-go="${tab}"><i aria-hidden="true">→</i>${text}</button>`;
const building=new Set(['newport','plate']);
const FROM_START=[[0,'Easton’s Beach','The start',''],[2,'King’s Park','First water',''],[4,'Fort Adams','Sailboats','Dec 20'],[6.1,'Brenton Point','Wind off the sea','Feb 6'],[8.1,'Ocean Drive','The prettiest mile','Mar 6'],[11,'The Breakers','The house up top','Apr 3'],[13.1,'Easton’s Beach','Downhill to the medal','Apr 17']];
const faces=`<span class="faces"><img alt="Emily" src="./art/av-emily.jpg"><img alt="Jessie" src="./art/jessie.jpg"><i aria-label="Isabella">I</i></span>`;
const newport=()=>{const days=Math.max(0,Math.ceil((new Date(2027,3,17)-new Date())/864e5));return `<div class="trip"><img class="place" alt="Daffodils in front of The Breakers in Newport" src="./art/newport.webp"><h3>Newport</h3><div class="crew">${faces}<span>Their first half, together.<br>Saturday, April 17</span></div>
<div class="sheet">${days?`<div class="count"><b>${days}</b><span>days to<br>the start line</span></div>`:''}<h4>She can run past Fort Adams.</h4><ol class="course">${FROM_START.map(([m,n,t,d])=>`<li class="${m<=5?'ran':''}" style="--m:${m}"><b>${n}</b><small>${t}</small><em>${d}</em></li>`).join('')}<li class="me" style="--m:5" aria-label="Emily has run 5 miles"><img alt="" src="./art/av-emily.jpg"></li></ol>${on('today','See her day')}</div></div>`};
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
const bars=g=>`<span class="g" aria-hidden="true">${g.map(([w,h])=>`<i style="width:${w}cqw;height:${h}cqw"></i>`).join('')}</span>`;
const sess=x=>{const inner=`<span class="t"><small>${x.k}</small><b>${x.t}</b>${x.d?`<em>${x.d}</em>`:''}</span>${x.fig?art(x.fig,'fig'):x.g?bars(x.g):''}`;return x.go?`<button class="s" data-go="${x.go[0]}" data-i="${x.go[1]??''}">${inner}</button>`:`<div class="s">${inner}</div>`};
function weekPage(label,first,today,plan){
 const rows=[];
 for(let i=0;i<7;i++){const items=plan[i]||[];if(!items.length&&rows.length&&rows[rows.length-1].open){rows[rows.length-1].to=i;continue}rows.push({i,to:i,items,open:!items.length})}
 return `<div class="mast"><span>${label}</span>${avatar()}</div>
 <div class="wk-strip">${dayNames.map((d,i)=>`<span class="${i===today?'now':''}">${d[0]}<b>${first+i}</b></span>`).join('')}</div>
 <div class="wk">${rows.map(r=>r.open?`<div class="d open"><span class="n">${first+r.i}${r.to>r.i?'–'+(first+r.to):''}<small>${r.to>r.i?dayNames[r.i]+' to '+dayNames[r.to]:dayNames[r.i]}</small></span><span class="op">Open</span></div>`:`<div class="d${r.i===today?' today':''}"><span class="n">${first+r.i}<small>${r.i===today?'Today':dayNames[r.i]}</small></span><div class="c">${r.items.map(sess).join('')}</div></div>`).join('')}</div>`;
}
function week(){
 const lift=(i)=>({k:'Strength',t:gym[i],d:lifts[i].length+' lifts, '+sets(i)+' sets',fig:graphic(i),go:['strength',i]});
 if(person==='emily'){const long=[{k:'Long run',t:'4 miles easy',d:'Walk a minute whenever you need it',g:[[3.6,3],[3.6,3],[3.6,3],[3.6,3]],go:['run',1]},{k:'After the run',t:'Mobility, 20 min',fig:'female_calf.webp',go:['mobility']}];
  return weekPage('Week 3 of 19',21,0,{2:[{k:'Easy run',t:'2 miles, then 4 strides',d:'Quick, light steps',g:[[9,3],[1.3,8],[1.3,8],[1.3,8],[1.3,8]],go:['run',0]},{k:'Strength',t:'Upper push & pull',d:'7 lifts',fig:'female_pull.webp',go:['lift',0]}],3:[{k:'Strength',t:'Glutes',d:'9 lifts',fig:'fig_hinge.webp',go:['lift',1]}],[changed?6:5]:long})+
  `<button class="textbtn" data-change>${changed?'Long run moved to Sun 27 · Undo':'Wrong day? Move Sat 26 to Sunday →'}</button><p class="note">Only in this preview.</p>`}
 if(person==='brice')return weekPage('Dec 14–20',14,-1,{0:[{k:'Strength',t:'Chest & shoulders'}],1:[{k:'Threshold',t:'3 × 6 min',d:'Then mobility',g:[[3,3],[2.4,8],[2.4,8],[2.4,8],[3,3]]}],2:[{k:'Cross-train',t:'Elliptical'},{k:'Strength',t:'Back & arms'}],3:[{k:'Time trial',t:'The mile',d:'Four laps in the rain',g:[[2.2,8],[2.2,8],[2.2,8],[2.2,8]],go:['mile']},{k:'Strength',t:'Hinge & power'}],4:[{k:'Strength',t:'Shoulders & arms'}],5:[{k:'Easy run',t:'4 miles',d:'Planned'}],6:[{k:'Your own run',t:'5.02 miles',d:'49:07',g:[[2.6,3],[2.6,3],[2.6,3],[2.6,3],[2.6,3]],go:['after']}]})+go('sunday','Sunday review');
 return weekPage('Dec 21–27',21,0,{0:[lift(0)],3:[lift(1)],4:[lift(2)],6:[lift(3)]})+go('body','Muscles at work');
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
 return first+`<div class="${days?'':'surface'}"><div class="pair"><b>${rows.length} exercises</b><small>${rows.reduce((s,r)=>s+r[1],0)} sets</small></div>
 ${em?list(rows.map(([a,b,c])=>[a,b+' × '+c])):`<div class="work">${rows.map(([a,b,c],i)=>`<button data-start="${i}"><span>${a}</span><b>${b} × ${c}</b></button>`).join('')}</div>`}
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
 const rows=lifts[workout], [label,count,reps]=rows[movement],key=workout+'-',done=Array.from(marks).filter(x=>x.startsWith(key)).length;
 return head(gymDays[workout],gym[workout],done+' of '+sets(workout)+' sets')+
 `<progress value="${done}" max="${sets(workout)}"></progress><h4>${label}</h4><p>${count} sets of ${reps}</p>
 <div class="sets">${Array.from({length:count},(_,i)=>choice('mark',String(i+1),marks.has(key+movement+'-'+(i+1)))).join('')}</div>
 <p class="note">Tap a set to mark it done. Tap again to undo.</p><div class="work">${rows.map(([a,b,c],i)=>`<button data-start="${i}" aria-pressed="${movement===i}"><span>${a}</span><b>${Array.from(marks).filter(x=>x.startsWith(key+i+'-')).length} / ${b}</b></button>`).join('')}</div>`;
}
function food(){
 const [label,line,file]=meals[meal];
 return (file?hero('Sample day',label,file):head('Sample day',label))+`<div class="${file?'surface':''}"><p>${line}</p>
 <button class="textbtn" data-eat aria-pressed="${eaten.has(meal)}">${eaten.has(meal)?'✓ Eaten · Undo':'Mark as eaten'}</button>
 <div class="pair"><h4>Today</h4><small>${eaten.size} of 4 eaten</small></div>
 ${meals.map(([l,desc,img],i)=>`<button class="row" data-meal="${i}" aria-pressed="${i===meal}">${img?art(img,'thumb'):'<span class="lunch">12:30</span>'}<span>${l}</span><i>${eaten.has(i)?'✓':'›'}</i></button>`).join('')}</div>`;
}
function body(){
 const bodyPic=n=>'x0'+n+'.webp',night=root.dataset.look==='night';
 const half=start=>`<div>${art(bodyPic((night?13:11)+(start?1:0)))}${parts.slice(start,start+5).map((p,j)=>(part<0||part===start+j)?art(bodyPic(15+start+j),'overlay'):'').join('')}</div>`;
 return head('Dec 21–27','Muscles at work','4 lifts · 73 sets')+`<div class="anatomy">${half(0)}${half(5)}</div><p>${part===-1?'Choose a muscle group.':bodyRows[part].split('|').join('<br>')}</p>
 <div class="choices">${parts.map((x,i)=>choice('part',x,part===i)).join('')}</div>`;}
const dayTimes=['','12:30','3:30','6:30'];
// Today changes through the day. On this page, tap the sun or moon to move the clock (a preview only).
let tstate=new URLSearchParams(location.search).get('t')||'',extra='';
const tKey=`<i aria-hidden="true">→</i>`;
const tCard=(go,i,label,title,detail,key,pic,cls='')=>`<button class="nowcard ${cls}" data-go="${go}" data-i="${i}"><span class="t"><small>${label}</small><b>${title}</b><em>${detail}</em><span class="key">${key}</span></span>${pic}</button>`;
const tRow=(go,i,pic,label,text)=>`<button class="laterrow" data-go="${go}" data-i="${i}">${pic}<span><small>${label}</small>${text}</span><i aria-hidden="true">›</i></button>`;
const tDone=(go,i,text)=>tRow(go,i,'<span class="tickc" aria-hidden="true">✓</span>','Done today',text);
const tNext=(go,i,day,title,then,img,cls='')=>`<button class="nextup ${cls}" data-go="${go}" data-i="${i}"><span class="t"><small>Still to come</small><b>${day}</b><span>${title}</span><em>${then}</em></span>${art(img)}</button>`;
function todayStates(){
 if(person==='emily'){
  const thu=tNext('lift',1,'Thursday','Glutes','Then Saturday, 4 miles','fig_hinge.webp','small');
  const liftCard=tCard('lift',0,'Next','Upper push & pull',emLifts[0].length+' lifts, 19 sets','Start'+tKey,art('female_pull.webp','fig'));
  return {order:['open','run','done'],
   open:{when:'Monday morning',h:'Today<br>is open.',say:'Rest, walk, or do your own thing.<br>Wednesday is two easy miles.',
    body:tCard('week','','Monday and Tuesday','Open days','Rest counts.','The week'+tKey,'','open'),
    next:tNext('run',0,'Wednesday','2 miles, then strides','Then upper push & pull','emily.png','tall')},
   run:{when:'Wednesday morning',h:'Today,<br>two easy miles.',say:'Keep it easy enough to talk.<br>Then four quick strides.',sky:'sun hi',
    body:tCard('run',0,'First','2 miles, then strides','Easy, then 4 × 100 m','The run'+tKey,bars([[16,3],[2,9],[2,9],[2,9],[2,9]]),'shape')+tRow('lift',0,art('female_pull.webp','thumb fig'),'After the run','Upper push & pull'),next:thu},
   done:{when:'Wednesday, after your run',h:'Two miles,<br>done.',say:'That’s the work.<br>Your lift when you’re ready.',sky:'sun at-done',
    body:liftCard+tDone('run',0,'2 miles and 4 strides'),next:thu}};
 }
 const thu=tNext('strength',1,'Thursday',gym[1],'Then Friday and Sunday',graphic(1));
 const liftCard=tCard('strength',0,'Any time today','Chest & back',lifts[0].length+' lifts, '+sets(0)+' sets','Start'+tKey,art(graphic(0),'fig'));
 const meal=(i,label,text,img)=>tRow('meals',i,art(img,'thumb'),label,text), done=tDone('sets','','Chest & back, '+sets(0)+' sets');
 const brief='Eat well before you lift.<br>Dinner after, heavy on the rice.';
 return {order:['am','pm','done','eve','night'],
  am:{when:'Monday morning',h:'Today,<br>chest & back.',say:brief,body:liftCard+meal(0,'First','Breakfast, toast and fruit','x025.jpeg'),next:thu},
  pm:{when:'Monday afternoon',h:'Today,<br>chest & back.',say:'Pasta at 3:30, then go lift.<br>Dinner after, heavy on the rice.',sky:'sun at-pm',body:liftCard+meal(2,'Next, 3:30','Pasta box, spaghetti','x026.jpeg'),next:thu},
  done:{when:'Monday, after your lift',h:'Chest & back,<br>done.',say:'All '+sets(0)+' sets. That’s the work.<br>Dinner next, heavy on the rice.',sky:'sun at-done',
   body:tCard('meals',3,'Next, 6:30','Dinner','Beef, rice and beans','Had it<i aria-hidden="true">✓</i>',art('x027.jpeg','dish'))+done,next:thu},
  eve:{when:'Monday evening',h:'Today,<br>chest & back.',say:brief,sky:'moon',body:liftCard+meal(3,'Tonight','Dinner, beef and rice','x027.jpeg'),next:thu},
  night:{when:'Monday night',h:'Tomorrow<br>is open.',say:'Rest, walk, or do your own thing.<br>Thursday is hinge and legs.',sky:'moon',
   body:tCard('week','','Tuesday and Wednesday','Open days','Rest counts.','The week'+tKey,'','open')+done,next:thu}};
}
const nowState=()=>{const o=todayStates().order;return o.includes(tstate)?tstate:(person==='adrian'&&root.dataset.look==='night'?'eve':o[0])};
function today(){
 const all=todayStates(), x=all[nowState()];
 return `<div class="mast"><span>${x.when}</span>${avatar()}</div>
 <div class="moment"><h3>${x.h}</h3><button class="${x.sky||'sun'}" data-time aria-label="Move the clock forward"></button></div>
 <p class="why">${x.say}</p>
 ${x.body}
 ${x.next}`;
}
const draw={newport,plate,road,week,run,lift:()=>strength(true),mobility,after,mile,sunday,next:between,today,strength,sets:filing,meals:food,body};
function render(keep=false){
 const k=current(), top=screen.scrollTop, focus=document.activeElement, focusAt=Array.from(screen.querySelectorAll('button')).indexOf(focus);
 const slides=profile().screens;
 if(nav.dataset.person!==person){
 nav.innerHTML=slides.map(t=>`<button data-tab="${t}" aria-label="${icons[t][1]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[t][2]}"/></svg>${icons[t][0]}</button>`).join('');
 nav.dataset.person=person;
 }
 nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===k));
 screen.setAttribute('aria-label',name()+' · '+icons[k][1]);screen.dataset.scene=k;
 nav.hidden=building.has(k); // full pages have no tab bar, as in the app
 screen.innerHTML=draw[k]();
 screen.scrollTop=keep?top:0;
 if(keep&&focusAt>=0)screen.querySelectorAll('button')[focusAt]?.focus({preventScroll:true});
 else if(focusAt>=0)screen.focus({preventScroll:true});
 $('#caption').innerHTML=icons[k][1]+'<small>'+(building.has(k)?'<span class="soon">Being built now</span>':(index+1)+' of '+slides.length)+'</small>';
}
const repaint=()=>{const f=document.activeElement?.dataset?.food;render(true);screen.querySelector('.bowl').style.animation='none';if(f)screen.querySelector(`[data-food="${f}"]`)?.focus({preventScroll:true})};
// Once they have played, the invitation is about their week, not ours.
document.addEventListener('click',e=>{if(e.target.closest('.stage button,.people button,.trials button')&&++taps===4)$('#keyword').textContent='Make a week yours'});
function choose(k){
 if(k!==person)tstate='';
 extra=food1=layer='';person=k;index=workout=movement=emLift=page=0;longRun=false;
 $$('.people button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.person===person));
 $('.story h2').textContent=profile().story;$('.story p').textContent=profile().line;
 render();
}
function move(k,i){
 if(!profile().screens.includes(k)&&!(k==='mobility'&&person==='emily'))return;
 if(k==='lift')emLift=Number(i||0);
 if(k==='run')longRun=Number(i)===1;
 if(k==='sunday')page=0;
 if(k==='meals'&&i!==undefined&&i!=='')meal=Number(i);
 if(k==='today'||(k==='strength'&&i!==undefined)){workout=Number(i||0);movement=0}
 extra=profile().screens.includes(k)?'':k;if(!extra)index=profile().screens.indexOf(k);render();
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
 root.dataset.look=d.look;tstate='';$$('.mode button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('meta[name=theme-color]').content=d.look==='night'?'#0b141d':'#f7f5f1';
 if(current()==='body')render(true);return}
 if(d.person)return choose(d.person);
 if(d.turn)return turn(+d.turn);
 if(d.tab||d.go)return move(d.tab||d.go,d.i);
 if(d.sample)return sample(d.sample);
 if(!screen.contains(b))return;
 if(d.food){food1=d.food;layer='';repaint();return}
 if(d.layer!==undefined){layer=d.layer;repaint();return}
 if(d.expand){
 const box=$('#markers');box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden));b.querySelector('span').textContent=box.hidden?'+':'−';
 screen.scrollTo({top:box.hidden?0:screen.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
 if(d.workout!==undefined){workout=Number(d.workout);movement=0;render(true);return}
 if('change' in d)changed=!changed;
 else if('short' in d){short=!short;render();return}
 else if('sun' in d){if(page===3){move('next');return}page++;render();screen.focus({preventScroll:true});return}
 else if('prev' in d){page--;render();return}
 else if('time' in d){const o=todayStates().order;tstate=o[(o.indexOf(nowState())+1)%o.length];render();return}
 else if(d.feel)feel=d.feel;
 else if(d.day)selectedDays.has(d.day)?selectedDays.delete(d.day):selectedDays.add(d.day);
 else if(d.goal)goal=goal===d.goal?'':d.goal;
 else if(d.start!==undefined){movement=+d.start;move('sets');return}
 else if(d.mark){const x=workout+'-'+movement+'-'+d.mark;marks.has(x)?marks.delete(x):marks.add(x)}
 else if(d.meal!==undefined){meal=+d.meal;render();return}
 else if('eat' in d)eaten.has(meal)?eaten.delete(meal):eaten.add(meal);
 else if(d.part)part=part===parts.indexOf(d.part)?-1:parts.indexOf(d.part);
 else return;
 render(true);
});
let touch;
screen.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
screen.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;if(Math.abs(dx)>52&&Math.abs(dx)>1.7*Math.abs(dy))turn(dx<0?1:-1)},{passive:true});
$('.stage').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}});
function route(){
 const hash=location.hash.slice(1);
 if(['principles','body'].includes(hash)&&!dialog.open)sample(hash==='principles'?'lesson':'food');
 if(['road','newport','brice','adrian','emily'].includes(hash)){choose(['road','newport'].includes(hash)?'emily':hash);if(hash==='road')move('road')}
 if(hash==='feedback'&&$('#only40')&&!$('#only40').hidden)$('#only40').click();
}
choose('emily');route();if(!location.hash)screen.scrollTop=0;addEventListener('hashchange',route);
})();
