// A page that can also be a tab inside the FORM app (docs/next/REMOTE_TABS.md in the app's repo).
// In a browser: the site's own sign-in. Inside the app: the app is already signed in and lends a short-lived token when asked.
// Nothing is kept here, and nothing goes in the address.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.1/+esm';
import { supabase as site, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '/private/supabase-client.js';

const lender = window.webkit?.messageHandlers?.formToken ?? null;
export const inApp = Boolean(lender);
export const supabase = inApp ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { accessToken: () => lender.postMessage('token') }) : site;
if (inApp) document.documentElement.classList.add('in-app');
