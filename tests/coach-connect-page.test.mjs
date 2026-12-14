import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { returnAddress } from '../coach/connect/return-address.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('approval goes back with the code, the client state and the issuer', () => {
  const url = new URL(returnAddress(
    { redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect', state: 'a b&c', code: 'fcc_1' },
    'https://speedandform.com'));
  assert.equal(url.origin + url.pathname, 'https://chatgpt.com/connector_platform_oauth_redirect');
  assert.equal(url.searchParams.get('code'), 'fcc_1');
  assert.equal(url.searchParams.get('state'), 'a b&c');
  assert.equal(url.searchParams.get('iss'), 'https://speedandform.com');
});

test('refusal carries the error and no code', () => {
  const url = new URL(returnAddress(
    { redirect_uri: 'http://localhost:6274/oauth/callback', state: null, error: 'access_denied' },
    'https://speedandform.com'));
  assert.equal(url.searchParams.get('error'), 'access_denied');
  assert.equal(url.searchParams.has('code'), false);
  assert.equal(url.searchParams.has('state'), false);
});

test('the connector addresses on the site reach the function, ahead of every other rule', () => {
  const rules = read('_redirects').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => line.split(/\s+/));
  const fn = 'https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/coaching-mcp';
  assert.deepEqual(rules.slice(0, 6), [
    ['/mcp/coaching', `${fn}/mcp`, '200!'],
    ['/mcp/oauth/*', `${fn}/oauth/:splat`, '200!'],
    ['/.well-known/oauth-protected-resource', `${fn}/.well-known/oauth-protected-resource`, '200!'],
    ['/.well-known/oauth-protected-resource/*', `${fn}/.well-known/oauth-protected-resource`, '200!'],
    ['/.well-known/oauth-authorization-server', `${fn}/.well-known/oauth-authorization-server`, '200!'],
    ['/.well-known/openid-configuration', `${fn}/.well-known/openid-configuration`, '200!'],
  ]);
});

test('the consent page runs under the coach policy: no inline script or style', () => {
  const html = read('coach/connect/index.html');
  assert.equal(/<script(?![^>]*\bsrc=)/.test(html), false);
  assert.equal(/<style|\sstyle=/.test(html), false);
  assert.equal(/innerHTML/.test(read('coach/connect/connect.js')), false);
});
