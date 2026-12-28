// Everything the page reads or writes goes through here. The database decides who may; this only asks.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.1/+esm';
import { supabase as site, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '/private/supabase-client.js';
// Inside the FORM app the app is already signed in: it lends a short-lived token when asked. Nothing is stored here or put in the address.
export const app = window.webkit?.messageHandlers?.formToken ?? null;
const supabase = app ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { accessToken: () => app.postMessage('token') }) : site;
async function done(query) { const { data, error } = await query; if (error) throw error; return data; }
export const api = {
  // The strangers' count is its own read: if it fails, the rest of the page still opens.
  board: async () => {
    const [board, journey, lab, independence] = await Promise.all([done(supabase.rpc('business_board')), done(supabase.rpc('business_journey')).catch(() => null), done(supabase.rpc('business_lab')).catch(() => null), done(supabase.rpc('business_independence')).catch(() => null)]);
    return board && { ...board, journey, lab, independence };
  },
  week: async (week_of, fields) => {
    const changed = await done(supabase.from('business_weeks').update(fields).eq('week_of', week_of).select('week_of'));
    if (!changed.length) await done(supabase.from('business_weeks').insert({ week_of, ...fields }));
  },
  guess: async (week_of, guess, exists) => {
    if (exists) return done(supabase.from('business_guesses').update({ guess }).eq('week_of', week_of).eq('user_id', exists));
    return done(supabase.from('business_guesses').insert({ week_of, guess }));
  },
  line: (key, fields) => done(supabase.from('business_lines').update(fields).eq('key', key)),
  addStep: (row) => done(supabase.from('business_steps').insert(row)),
  step: (id, fields) => done(supabase.from('business_steps').update(fields).eq('id', id)),
  note: (step_id, body) => done(supabase.from('business_step_notes').insert({ step_id, body })),
  experiment: (id, fields) => done(supabase.from('business_experiments').update(fields).eq('id', id)),
  door: (key, fields) => done(supabase.from('business_doors').update(fields).eq('key', key)),
  addMaybe: (row) => done(supabase.from('business_maybes').insert(row)),
  maybe: (id, fields) => done(supabase.from('business_maybes').update(fields).eq('id', id)),
  think: (row) => done(supabase.from('business_thoughts').insert(row)),
  share: (id, shared) => done(supabase.from('business_thoughts').update({ shared }).eq('id', id)),
  forget: (id) => done(supabase.from('business_thoughts').delete().eq('id', id)),
  count: (key, have) => done(supabase.from('business_tries').update({ have }).eq('key', key)),
  money: (row) => done(supabase.from('business_money').insert(row)),
  moneyChange: (id, fields) => done(supabase.from('business_money').update(fields).eq('id', id)),
  saveCase: (name, assumptions) => done(supabase.from('business_cases').insert({ name, assumptions })),
  ask: (body) => done(supabase.from('business_questions').insert({ body })),
  answer: (id, answer) => done(supabase.from('business_questions').update({ answer }).eq('id', id)),
  first: (me, first_section) => done(supabase.from('business_members').update({ first_section }).eq('user_id', me)),
};
