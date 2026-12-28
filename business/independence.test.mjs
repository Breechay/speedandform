import test from 'node:test';
import assert from 'node:assert/strict';
import {independence,independencePanel} from './independence.mjs';
const fixture={joined:5, started:4, independent:2, assisted:1, unclassified:1, eligible:4, week_two:2, minutes:null, decisions:4, reversed:1};
test('only scored starts in denominator',()=>assert.equal(independence(fixture).headline,'2 of 3 started without help.'));
test('incomplete records suppress totals',()=>assert.ok(JSON.stringify(independence(fixture)).includes('Unknown')));
test('unreviewed is not independent',()=>assert.equal(independence({...fixture,independent:0,assisted:0,unclassified:4}).headline,'First sessions are waiting for review.'));
test('unavailable or contradictory data',()=>{for(const t of [null,{}, {...fixture,unclassified:2}, {...fixture,eligible:1}, {...fixture,assisted:-1}])assert.equal(independence(t),null);});
test('zero is known, no divide by zero',()=>{assert.ok(JSON.stringify(independence({...fixture,minutes:0})).includes('0 min'));assert.equal(independence({...fixture,eligible:0,week_two:0}).rows.length,1);});
test('never render extra fields',()=>assert.ok(!JSON.stringify(independence({...fixture,notes:'PRIVATE',username:'PRIVATE'})).includes('PRIVATE')));

test('absent service hides panel and populated panel stays aggregate only',()=>{
 const h=(tag,p,...kids)=>({tag,p,kids});
 const section=(id,title,...kids)=>({id,title,kids});
 assert.equal(independencePanel(h,section,null),null);
 const v=independencePanel(h,section,{...fixture,id:'PRIVATE'});
 assert.equal(v.id,'independence');
 assert.ok(JSON.stringify(v).includes('2 of 3 started without help.'));
 assert.ok(!JSON.stringify(v).includes('PRIVATE'));
});
