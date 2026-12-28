import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {validate,trips,solve,totals,bufferNote,makeCSV,hhmm} from '../site/model.js';
const raw=JSON.parse(readFileSync(new URL('../site/data/network.json',import.meta.url))),n=validate(raw),active=n.routes.map(r=>r.id),base={origin:'west',destination:'east',ready:480,buffer:3,maxBoardings:3,active};
test('7 fictional stops, 6 directed lines, 38 trips and strict provenance validation',()=>{assert.equal(n.stops.length,7);assert.equal(n.routes.length,6);assert.equal(trips(n,active).length,38);for(const mutate of [x=>x.synthetic=false,x=>x.routes[0].offsets[1]=-1,x=>x.routes[0].starts[0]=900,x=>x.routes[0].stops[1]='unknown',x=>x.routes[1].id='local']){const b=structuredClone(raw);mutate(b);assert.throws(()=>validate(b));}});
test('schedule expansion exact times, one trip covers any later stop',()=>{const t=trips(n,['local'])[0];assert.deepEqual(t.times,[480,487,494,502,511]);const r=solve(n,{...base,active:['local']}).earliest;assert.equal(r.arrival,511);assert.equal(r.boardings,1);assert.deepEqual(r.legs[0].stops,['west','market','hall','garden','east']);});
test('distinct earliest versus fewest and inclusive exact transfer',()=>{const r=solve(n,base);assert.equal(r.earliest.arrival,502);assert.equal(r.earliest.boardings,2);assert.equal(r.earliest.legs[1].wait,3);assert.equal(r.fewest.arrival,511);assert.equal(r.fewest.boardings,1);assert.deepEqual(totals(r.earliest,480),{elapsed:22,wait:5,ride:17,transfers:1});});
test('transfer buffer excludes earlier theoretical path, no invented fallback',()=>{const s={...base,buffer:8},r=solve(n,s);assert.equal(r.earliest.arrival,511);assert.deepEqual(bufferNote(n,s,r.earliest),{gap:3,route:'river',stop:'north',arrival:502});assert.equal(bufferNote(n,base,solve(n,base).earliest),null);});
test('route exclusion, boarding limits, same stop and late absence',()=>{assert.equal(solve(n,{...base,active:[]}).earliest,null);assert.equal(solve(n,{...base,ready:660}).earliest,null);assert.equal(solve(n,{...base,maxBoardings:1}).earliest.arrival,511);assert.equal(solve(n,{...base,destination:'west'}).earliest.boardings,0);assert.throws(()=>solve(n,{...base,buffer:16}));assert.throws(()=>solve(n,{...base,ready:999}));});
// Direct recursive enumeration deliberately keeps every feasible history rather than DP dominance.
function oracle(network,s){
 const t=network.routes.filter(r=>s.active.includes(r.id)).flatMap(r=>r.starts.map(start=>r.stops.map((id,i)=>({id,time:start+r.offsets[i]}))));
 let earliest=null,fewest=null;
 function walk(at,time,k){if(at===s.destination){const x={arrival:time,boardings:k};if(!earliest||time<earliest.arrival||time===earliest.arrival&&k<earliest.boardings)earliest=x;if(!fewest||k<fewest.boardings||k===fewest.boardings&&time<fewest.arrival)fewest=x;return;}
 if(k===s.maxBoardings)return;
 for(const trip of t)for(let i=0;i<trip.length-1;i++)if(trip[i].id===at&&trip[i].time>=time+(k?s.buffer:0))for(let j=i+1;j<trip.length;j++)walk(trip[j].id,trip[j].time,k+1);
 }
 walk(s.origin,s.ready,0);return {earliest,fewest};
}
test('independent exhaustive journey oracle agrees across 264 bounded queries',()=>{
 let count=0;
 for(const origin of n.stops.map(s=>s.id))for(const destination of n.stops.map(s=>s.id))if(origin!==destination)
 for(const ready of [480,556])for(const buffer of [0,3,8]){const settings={...base,origin,destination,ready,buffer,maxBoardings:3},expected=oracle(n,settings),actual=solve(n,settings);for(const key of ['earliest','fewest'])assert.deepEqual(actual[key]?{arrival:actual[key].arrival,boardings:actual[key].boardings}:null,expected[key]);count++;}
 for(const active of [['local'],['north','express'],[],['return','link']])for(const maxBoardings of [1,2,3]){const settings={...base,active,maxBoardings},expected=oracle(n,settings),actual=solve(n,settings);for(const key of ['earliest','fewest'])assert.deepEqual(actual[key]?{arrival:actual[key].arrival,boardings:actual[key].boardings}:null,expected[key]);count++;}
 assert.equal(count,264);
});
test('each model leg is chronological, connected, within transfer buffer, on enabled lines',()=>{for(const settings of [base,{...base,origin:'river',destination:'west',ready:490,buffer:5},{...base,origin:'east',destination:'north'}])for(const r of Object.values(solve(n,settings)))if(r){let stop=settings.origin,time=settings.ready;r.legs.forEach((l,i)=>{assert.equal(l.from,stop);assert.ok(l.depart>=time+(i?settings.buffer:0));assert.ok(l.arrive>l.depart);assert.ok(settings.active.includes(l.route));stop=l.to;time=l.arrive;});assert.equal(stop,settings.destination);assert.equal(totals(r,settings.ready).ride+totals(r,settings.ready).wait,totals(r,settings.ready).elapsed);}});
test('synthetic CSV exact bytes via Blob and invalid rows rejected',async()=>{const r=solve(n,base).earliest;const blob=new Blob([makeCSV(r,base,'earliest')],{type:'text/csv'});const text=await blob.text();assert.match(text,/synthetic,earliest,1,north,north-1,west,north,08:02,08:07,2,08:00,3/);assert.match(text,/synthetic,earliest,2,river,river-1,north,east,08:10,08:22,3,08:00,3/);assert.throws(()=>makeCSV(null,base,'earliest'));assert.throws(()=>makeCSV({...r,legs:[{...r.legs[0],trip:'=SUM(1)'}]},base,'earliest'));assert.equal(hhmm(660),'11:00');});
