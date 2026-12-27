// Everything the page reads or writes goes through here. The rows belong to one person; the database lets nobody else see them.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.1/+esm';
import { supabase as site, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '/private/supabase-client.js';
// Inside the FORM app the app is already signed in: it lends a short-lived token when asked. Nothing is stored here or put in the address.
export const app = window.webkit?.messageHandlers?.formToken ?? null;
const supabase = app ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { accessToken: () => app.postMessage('token') }) : site;
const table = () => supabase.from('coach_life_entries');
async function done(query) { const { data, error } = await query; if (error) throw error; return data; }
export const api = {
  rows: () => done(table().select('id,on_date,kind,part,body,created_at').in('kind', ['words', 'ambition', 'line', 'review']).order('on_date').limit(600)),
  arc: async () => done(supabase.rpc('form_arc_v1', { p_athlete: (await done(supabase.rpc('coaching_access_identity')))?.athlete_id })),
  change: async (id, body) => { if (!(await done(table().update({ body }).eq('id', id).select('id'))).length) throw new Error('nothing changed'); },
  add: async (row) => (await done(table().insert(row).select('id,on_date,kind,part,body,created_at')))[0],
};
export const signedIn = async () => app ? true : Boolean((await site.auth.getSession()).data.session);
