// The address the browser goes back to after the coach answers. Only the database's redirect address is used.
export function returnAddress({ redirect_uri: redirect, state, code, error }, issuer) {
  const url = new URL(redirect);
  if (code) url.searchParams.set('code', code);
  if (error) url.searchParams.set('error', error);
  if (state !== null && state !== undefined) url.searchParams.set('state', state);
  url.searchParams.set('iss', issuer);
  return url.toString();
}
