import { api, signedIn } from './api.js?v=7';
import { open, plain } from './arc.js?v=7';
const root = document.getElementById('arc');
(async () => {
  if (!(await signedIn())) { plain(root, 'Open this in FORM.', 'It’s in your coach tabs.'); return; }
  await open(root, api);
})().catch(() => plain(root, 'This needs a connection.', 'Pull down to try again.'));
