// Where a photo path lives. One field, three homes:
//   /assets/athletes/…   a file on this site (a cache-busting ?v= is part of the path)
//   avatars/<person>/…   uploaded in the app, public bucket
//   anything else        private Storage, which must be signed (null here)
// Every coach page asks this module. A page that put the path straight into an
// <img> showed initials for the one athlete who uploaded his photo in the app.
import { supabase } from '/private/supabase-client.js';

export function publicPortraitUrl(path) {
  const value = String(path || '');
  if (/^\/(assets|media)\/[a-z0-9][a-z0-9._/-]*(\?v=[a-z0-9._-]+)?$/i.test(value) && !value.includes('..')) return value;
  if (/^avatars\/[a-z0-9-]+\/[a-z0-9._-]+$/i.test(value)) {
    return supabase.storage.from('collective-media').getPublicUrl(value).data.publicUrl;
  }
  return null;
}
