// What the app is missing, or needs made again. This page holds none of it: the list is read with the coach's own sign-in.
const $=id=>document.getElementById(id);
export async function toMake(read){
  const panel=$('make');let items=[];
  try{items=await read()||[]}catch{return}
  if(!items.length)return;
  $('tabs').hidden=false;draw(items);
  function show(name){
    for(const k of ['videos','make']){$(k).hidden=k!==name;$('tab-'+k).setAttribute('aria-selected',k===name);$('tab-'+k).tabIndex=k===name?0:-1}
    $('add').hidden=name!=='videos';
  }
  for(const k of ['videos','make']){
    $('tab-'+k).onclick=()=>show(k);
    $('tab-'+k).onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const o=k==='make'?'videos':'make';show(o);$('tab-'+o).focus()}};
  }
  function draw(items){
    const n=t=>items.filter(i=>i.type===t).length,top=document.createElement('p');
    top.className='sum';top.textContent=n('Drawing')+' drawings, '+n('Voice')+' voice takes. The first ones matter most';
    const out=[top];
    for(const g of [...new Set(items.map(i=>i.group))]){
      const h=document.createElement('h2');h.textContent=g;
      const list=document.createElement('div');list.className='asks';
      list.append(...items.filter(i=>i.group===g).map(row));out.push(h,list);
    }
    panel.replaceChildren(...out);
  }
  function row(i){
    const el=document.createElement('details');
    el.innerHTML='<summary><img alt="" loading="lazy"><span class="mic" hidden aria-hidden="true">♪</span><span class="what"><b></b><small></small></span></summary><div class="ask"><p class="set"></p><pre></pre><div class="row"><button type="button">Copy the words</button><a class="download soft">Save the picture</a></div><small class="name"></small></div>';
    const q=s=>el.querySelector(s),img=q('img'),save=q('a');
    q('b').textContent=i.title;q('.what small').textContent=(i.type==='Drawing'&&i.who?i.who+'. ':'')+i.why+(i.state&&i.state!=='missing'?'. '+i.state[0].toUpperCase()+i.state.slice(1):'');
    if(/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(i.picture||'')){img.src=i.picture;save.href=i.picture;save.download=i.id+'.jpg'}else{img.remove();save.remove();q('.mic').hidden=false}
    q('.set').textContent=i.settings||'Attach the picture, then paste this.';
    q('pre').textContent=i.prompt;q('.name').textContent='Name the file '+i.file;
    const b=q('button');
    b.onclick=async()=>{
      try{await navigator.clipboard.writeText(i.prompt);b.textContent='Copied';setTimeout(()=>b.textContent='Copy the words',2000)}
      catch{const s=getSelection(),r=document.createRange();r.selectNodeContents(q('pre'));s.removeAllRanges();s.addRange(r);b.textContent='Selected, now copy'}
    };
    return el;
  }
}
