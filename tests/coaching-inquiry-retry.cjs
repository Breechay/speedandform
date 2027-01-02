// Run from the repo root with node tests/coaching-inquiry-retry.cjs.
// Exercise the real intake and transport with a stub DOM and no network.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const read = path => readFileSync(path, 'utf8');
const page = read('coaching/apply/index.html');
const intake = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .find(match => match[1].includes('function sendToBrice'))[1];

function element(id) {
  return {id, value:'', style:{}, hidden:true, children:[],
    addEventListener(key, fn) { this[key] = fn; },
    classList:{toggle(k, active) {this[k] = active;}},
    focus(){}, scrollIntoView(){}, setAttribute(){}, removeAttribute(){},
    checkValidity(){return this.value.endsWith('@example.com');}
  };
}
const nodes = new Map();
function select(key) {
  if(!nodes.has(key)) nodes.set(key, element(key.slice(1)));
  return nodes.get(key);
}
const panes = ['#p-ask','#p-read','#p-done'].map(select);
const next = element('next');
const document = {
  querySelector:select,
  querySelectorAll:key => ({'.pane':panes,'[data-next]':[next]})[key] || []
};
const requests = [];
const window = {location:{search:'?utm_source=google&utm_medium=profile',pathname:'/coaching/apply/'},
  clearTimeout, dispatchEvent(){}};
const context = vm.createContext({
  document,window,URLSearchParams,crypto:require('node:crypto').webcrypto,
  setTimeout,clearTimeout,AbortController,navigator:{},CustomEvent:class {},
  async fetch(url, options) {
    requests.push(JSON.parse(options.body));
    if(requests.length===1) throw Error('offline');
    return {ok:requests.length!==2,json:async()=>({accepted:requests.length!==3})};
  }
});
vm.runInContext(read('js/commercial-inquiry.js'),context);
vm.runInContext(intake,context);
async function test() {
  select('#coachingChoice').value='run';
  next.click(); next.click();
  select('#em').value='invalid';
  next.click();
  assert.equal(select('#needMail').hidden,false);
  assert.equal(requests.length,0);
  select('#em').value='tester@example.com';
  next.click();
  assert.ok(select('#p-read').classList.on);
  const send=select('#sendBtn');
  for(let count=1;count<=4;count++){
    send.click(); send.click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(requests.length,count);
    assert.equal(select('#p-done').classList.on,count===4);
    assert.equal(send.disabled,count===4);
    assert.equal(select('#sendErr').hidden,count===4);
    assert.equal(select('#em').value,'tester@example.com');
  }
  send.click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests.length,4);
  assert.ok(requests[0].p_submission_id);
  for(const req of requests){
    assert.equal(req.p_submission_id,requests[0].p_submission_id);
    assert.equal(req.p_payload.utm_source,'google');
    assert.equal(req.p_payload.utm_medium,'profile');
    assert.equal(req.p_payload.offer,'run');
  }
  console.log('PASS inquiry validation, offline, HTTP error, rejection, retry identity, duplicate clicks, receipt and attribution');
}
test().catch(error=>{console.error(error);process.exitCode=1;});
