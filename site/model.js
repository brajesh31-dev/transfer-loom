const STOP_IDS=['west','market','hall','north','east','garden','river'], ROUTE_IDS=['local','north','express','river','return','link'];
export const DAY_START=450,DAY_END=660;
const ints=a=>Array.isArray(a)&&a.every(Number.isInteger);
export function validate(data){
 if(data?.schema!=='transfer-loom-v1'||data.synthetic!==true||data.town!=='Fictional Loomtown'||!Array.isArray(data.stops)||!Array.isArray(data.routes)||data.stops.length!==7||data.routes.length!==6)throw Error('Invalid synthetic network');
 const stops=STOP_IDS.map(id=>{const s=data.stops.find(v=>v?.id===id);if(!s||typeof s.label!=='string'||!s.label.trim()||s.label.length>50||!Number.isFinite(s.x)||!Number.isFinite(s.y)||s.x<25||s.x>475||s.y<25||s.y>285)throw Error('Invalid stop');return s;});
 const routes=ROUTE_IDS.map(id=>{const r=data.routes.find(v=>v?.id===id);if(!r||typeof r.label!=='string'||!r.label.trim()||r.label.length>50||!['bus','tram'].includes(r.mode)||!Array.isArray(r.stops)||r.stops.length<2||r.stops.length>7||new Set(r.stops).size!==r.stops.length||!r.stops.every(x=>STOP_IDS.includes(x))||!ints(r.offsets)||r.offsets.length!==r.stops.length||r.offsets[0]!==0||r.offsets.some((x,i)=>x<0||i>0&&x<=r.offsets[i-1])||!ints(r.starts)||!r.starts.length||r.starts.length>20||r.starts.some((x,i)=>x<DAY_START||x+r.offsets.at(-1)>DAY_END||i>0&&x<=r.starts[i-1]))throw Error('Invalid route');return r;});
 return {stops,routes};
}
export const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export function trips(network,active){
 return network.routes.filter(r=>active.includes(r.id)).flatMap(r=>r.starts.map((start,i)=>({id:r.id+'-'+String(i+1),route:r.id,label:r.label,mode:r.mode,stops:r.stops,times:r.offsets.map(o=>o+start)})));
}
export function solve(network,{origin,destination,ready,buffer,maxBoardings,active}){
 if(!network.stops.some(s=>s.id===origin)||!network.stops.some(s=>s.id===destination)||!Number.isInteger(ready)||ready<DAY_START||ready>DAY_END||!Number.isInteger(buffer)||buffer<0||buffer>15||![1,2,3].includes(maxBoardings)||!Array.isArray(active)||!active.every(id=>network.routes.some(r=>r.id===id)))throw Error('Invalid journey settings');
 if(origin===destination){const result={arrival:ready,boardings:0,legs:[],key:''};return {earliest:result,fewest:result};}
 const all=trips(network,active),layers=[new Map([[origin,{arrival:ready,boardings:0,legs:[],key:''}]])];
 for(let k=1;k<=maxBoardings;k++){
  const current=new Map(),prev=layers[k-1];
  for(const t of all)for(let i=0;i<t.stops.length-1;i++){
   const p=prev.get(t.stops[i]);if(!p||t.times[i]<p.arrival+(k===1?0:buffer))continue;
   for(let j=i+1;j<t.stops.length;j++){
    const leg={trip:t.id,route:t.route,label:t.label,mode:t.mode,from:t.stops[i],to:t.stops[j],depart:t.times[i],arrive:t.times[j],wait:t.times[i]-p.arrival,stops:t.stops.slice(i,j+1)};
    const result={arrival:leg.arrive,boardings:k,legs:[...p.legs,leg],key:p.key+'|'+t.id+':'+i+'-'+j};
    const old=current.get(leg.to);
    if(!old||result.arrival<old.arrival||result.arrival===old.arrival&&result.key<old.key)current.set(leg.to,result);
   }
  }
  layers.push(current);
 }
 const options=layers.slice(1).map(x=>x.get(destination)).filter(Boolean);
 const earliest=options.slice().sort((a,b)=>a.arrival-b.arrival||a.boardings-b.boardings||a.key.localeCompare(b.key))[0]||null;
 const fewest=options.slice().sort((a,b)=>a.boardings-b.boardings||a.arrival-b.arrival||a.key.localeCompare(b.key))[0]||null;
 return {earliest,fewest};
}
export function totals(result,ready){return {elapsed:result.arrival-ready,wait:result.legs.reduce((n,l)=>n+l.wait,0),ride:result.legs.reduce((n,l)=>n+l.arrive-l.depart,0),transfers:Math.max(0,result.boardings-1)};}
export function bufferNote(network,settings,result){
 if(!settings.buffer)return null;const alternative=solve(network,{...settings,buffer:0}).earliest;if(!alternative||result&&alternative.arrival>=result.arrival)return null;
 const short=alternative.legs.slice(1).find(l=>l.wait<settings.buffer);
 return short?{gap:short.wait,route:short.route,stop:short.from,arrival:alternative.arrival}:null;
}
export function makeCSV(result,settings,policy){
 if(!result||!['earliest','fewest'].includes(policy)||!result.legs.length)throw Error('No journey to export');
 const valid=/^[a-z]+(?:-\d+)?$/;
 const rows=result.legs.map((l,i)=>{if(![l.trip,l.route,l.from,l.to].every(x=>valid.test(x))||![l.depart,l.arrive,l.wait,settings.ready,settings.buffer].every(Number.isInteger))throw Error('Invalid export');return ['synthetic',policy,i+1,l.route,l.trip,l.from,l.to,hhmm(l.depart),hhmm(l.arrive),l.wait,hhmm(settings.ready),settings.buffer].join(',');});
 return ['data_scope,selection,leg,route_id,trip_id,from_stop,to_stop,depart_model_time,arrive_model_time,wait_minutes,requested_model_time,transfer_buffer_minutes',...rows].join('\r\n')+'\r\n';
}
