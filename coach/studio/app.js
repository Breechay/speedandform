import {getAccessContext,renderDoorway} from '/private/auth.js';
import {supabase} from '/private/supabase-client.js';
import {start} from './studio.js';
import {toMake} from './make.js';

const gate=document.querySelector('#gate');
function check({data,error}){if(error)throw error;return data}
async function openStudio(){
  const {session,coachMemberships}=await getAccessContext();
  if(!session)return renderDoorway(gate,{destination:'/coach/studio/',label:'Studio'});
  if(!coachMemberships.length){gate.textContent='Sign in with your coach account to open Studio.';return}
  const owner=session.user.id;
  supabase.auth.onAuthStateChange((event,s)=>{if(!s||s.user.id!==owner)location.reload()});
  const bucket=supabase.storage.from('coach-studio');
  const table=()=>supabase.from('coach_videos');
  const path=row=>owner+'/'+row.digest;
  await start({
    async list(){
      const all=[];
      for(;;){
        const page=check(await table().select('*').eq('owner',owner).order('created_at',{ascending:false}).order('digest').range(all.length,all.length+39));
        all.push(...page);
        if(page.length<40)return all;
      }
    },
    async add(row,file){
      const {error}=await bucket.upload(path(row),file,{upsert:false,contentType:file.type});
      // Retry a previously interrupted metadata write without replacing media.
      if(error && String(error.statusCode)!=='409' && error.error!=='Duplicate')throw error;
      return check(await table().insert({...row,owner}).select().single());
    },
    async save(row,changes){
      return check(await table().update({...changes,revision:row.revision+1}).eq('owner',owner)
        .eq('digest',row.digest).eq('revision',row.revision).select().single());
    },
    async media(row){return check(await bucket.download(path(row)))}
  });
  toMake(async()=>check(await supabase.rpc('coach_to_make')));
}
openStudio().catch(()=>{gate.textContent='Studio could not load. Check your connection and reload.'});
