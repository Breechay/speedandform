const $=id=>document.getElementById(id);
const fields=['title','kind','state','caption','note'];
const readFile=async file=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
let timer;
function tell(s){
  clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;
  timer=setTimeout(()=>$('toast').hidden=true,5500);
}
function probe(file){
  return new Promise(resolve=>{
    const v=document.createElement('video'),url=URL.createObjectURL(file);
    const timeout=setTimeout(()=>finish(''),6000);
    function finish(poster){
      clearTimeout(timeout);v.onerror=v.onseeked=null;URL.revokeObjectURL(url);
      resolve({poster,seconds:Number.isFinite(v.duration)?Math.round(v.duration):0});
    }
    v.muted=true;v.playsInline=true;
    v.onloadedmetadata=()=>v.currentTime=Math.min(.7,v.duration/2);
    v.onseeked=()=>{
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(500*v.videoWidth/Math.max(v.videoWidth,v.videoHeight));
      canvas.height=Math.round(500*v.videoHeight/Math.max(v.videoWidth,v.videoHeight));
      canvas.getContext('2d').drawImage(v,0,0,canvas.width,canvas.height);
      finish(canvas.toDataURL('image/jpeg',.72));
    };
    v.onerror=()=>finish('');v.src=url;
  });
}
async function copy(row,edit){
  try{await navigator.clipboard.writeText(row.caption);tell('Caption copied')}
  catch{edit(row);$('caption').focus();$('caption').select();$('problem').textContent='Caption selected. Use Copy on your device.'}
}
export async function start(store,local=false){
  let rows=await store.list(),current;
  $('gate').hidden=true;$('desk').hidden=false;
  const options=(from,to)=>Array.from($(from).options).slice(1).forEach(o=>$(to).add(o.cloneNode(true)));
  options('format','kind');options('status','state');
  function edit(row){
    current=row;for(const k of fields)$(k).value=row[k];
    $('problem').textContent='';$('edit').showModal();
  }
  $('close').onclick=()=>$('edit').close();
  $('editor').onsubmit=async e=>{
    e.preventDefault();if(!$('title').value.trim())return $('title').focus();
    $('save').disabled=true;
    try{
      const values=Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]));
      Object.assign(current,await store.save(current,values));
      $('edit').close();render();tell('Changes saved');
    }catch{$('problem').textContent='Could not save. Keep your text and refresh to check for changes.'}
    finally{$('save').disabled=false}
  };
  $('stop').onclick=()=>$('play').close();
  $('play').onclose=()=>{
    const v=$('player');v.pause();URL.revokeObjectURL(v.src);v.removeAttribute('src');v.load();
  };
  async function openMedia(row,button,download){
    button.disabled=true;button.setAttribute('aria-busy','true');
    try{
      const url=URL.createObjectURL(await store.media(row));
      if(download){
        const link=document.createElement('a');link.href=url;link.download=row.filename;
        document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      }else{
        $('player').src=url;$('play').showModal();$('player').play().catch(()=>{});
      }
    }catch{tell('Video unavailable. Try again.')}
    finally{button.disabled=false;button.removeAttribute('aria-busy')}
  }
  function card(row){
    const el=document.createElement('article');
    el.innerHTML='<button class="cover"><img alt=""><span></span></button><div class="info"><div class="row"><small></small><button class="text">Edit</button></div><h3></h3><p></p><small class="note"></small><div class="row actions"><button>↓ Download</button><button class="soft"></button></div></div>';
    const [preview,change,download,caption]=el.querySelectorAll('button');
    const put=(s,t)=>el.querySelector(s).textContent=t;
    preview.setAttribute('aria-label','Play '+row.title);
    if(/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(row.poster)){
      el.querySelector('img').src=row.poster;
      preview.style.setProperty('--poster','url('+row.poster+')');
    }
    put('span','▶  '+(row.seconds?Math.floor(row.seconds/60)+':'+String(row.seconds%60).padStart(2,'0'):'Play'));
    put('small',[row.kind,row.state,(row.bytes/1048576).toFixed(1)+' MB'].join(' · '));
    put('h3',row.title);put('p',row.caption);put('.note',row.note);
    caption.textContent=row.caption?'Copy caption':'Add caption';
    preview.onclick=()=>openMedia(row,preview,false);
    download.onclick=()=>openMedia(row,download,true);
    change.onclick=()=>edit(row);caption.onclick=()=>row.caption?copy(row,edit):edit(row);
    return el;
  }
  function render(){
    const q=$('search').value.trim().toLowerCase();
    const found=rows.filter(r=>(!$('format').selectedIndex||r.kind===$('format').value)&&
      (!$('status').selectedIndex||r.state===$('status').value)&&
      [r.filename,...fields.map(k=>r[k])].join(' ').toLowerCase().includes(q));
    $('count').textContent=found.length+' of '+rows.length+' videos · '+(local?'Saved in this browser only':'Private to your coach account');
    $('grid').replaceChildren(...found.map(card));
    if(!found.length)$('grid').textContent=rows.length?'No matches. Try another search or filter.':'Add videos from your phone or computer, or select your FORM Studio HTML file to import the collection.';
  }
  for(const id of ['search','format','status'])$(id).oninput=render;
  $('add').onclick=()=>$('files').click();
  $('files').onchange=async()=>{
    let added=0,duplicates=0,failed=[];
    $('add').disabled=true;
    async function ingest(file,meta={}){
      $('add').textContent='Adding '+(added+1)+'…';
      if(!['video/mp4','video/quicktime','video/webm'].includes(file.type)||!file.size||file.size>52428800)throw Error();
      const digest=await readFile(file);
      if(rows.some(r=>r.digest===digest)){duplicates++;return}
      const title=(meta.title||file.name.replace(/\.[^.]+$/,'')).slice(0,120);
      const row={title,filename:file.name,bytes:file.size,digest,caption:meta.caption||'',note:meta.note||'',state:'Draft',
        kind:meta.kind||(/story/i.test(title)?'Story':/reel/i.test(title)?'Reel':'Video'),...await probe(file)};
      rows.unshift(await store.add(row,file));added++;
    }
    for(const file of $('files').files){
      try{
        if(/\.html$/i.test(file.name)){
          const pack=JSON.parse((await file.text()).split('<script id="pack" type="application/json">')[1].split('</script>')[0]);
          for(const m of pack.reverse()){
            try{await ingest(new File([Uint8Array.from(atob(m.data),c=>c.charCodeAt(0))],m.filename,{type:'video/mp4'}),m)}
            catch{failed.push(m.filename)}
          }
        }else await ingest(file);
      }catch{failed.push(file.name)}
    }
    $('files').value='';$('add').disabled=false;$('add').textContent='＋ Add videos';
    if(added){$('search').value='';$('format').selectedIndex=$('status').selectedIndex=0}
    render();tell(added+' added · '+duplicates+' duplicates skipped');
    if(failed.length)$('count').textContent+=' · Could not add '+failed.join(', ')+'. Check connection and format. MP4, MOV or WebM up to 50 MB each.';
  };
  render();
}
