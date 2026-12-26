// Everything the page reads or writes goes through here. The database decides who may; this only asks.
import { supabase } from '/private/app-page.js';
async function done(query) { const { data, error } = await query; if (error) throw error; return data; }
export const api = {
  board: () => done(supabase.rpc('business_board')),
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
