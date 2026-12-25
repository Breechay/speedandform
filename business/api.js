// Everything the page reads or writes goes through here. The database decides who may; this only asks.
import { supabase } from '/private/supabase-client.js';
async function done(query) { const { data, error } = await query; if (error) throw error; return data; }
export const api = {
  board: () => done(supabase.rpc('business_board')),
  week: (week_of, fields) => done(supabase.from('business_weeks').upsert({ week_of, ...fields }, { onConflict: 'week_of' })),
  guess: async (week_of, guess, exists) => {
    if (exists) return done(supabase.from('business_guesses').update({ guess }).eq('week_of', week_of).eq('user_id', exists));
    return done(supabase.from('business_guesses').insert({ week_of, guess }));
  },
  line: (key, fields) => done(supabase.from('business_lines').update(fields).eq('key', key)),
  money: (row) => done(supabase.from('business_money').insert(row)),
  moneyChange: (id, fields) => done(supabase.from('business_money').update(fields).eq('id', id)),
  saveCase: (name, assumptions) => done(supabase.from('business_cases').insert({ name, assumptions })),
  ask: (body) => done(supabase.from('business_questions').insert({ body })),
  answer: (id, answer) => done(supabase.from('business_questions').update({ answer }).eq('id', id)),
  first: (me, first_section) => done(supabase.from('business_members').update({ first_section }).eq('user_id', me)),
};
