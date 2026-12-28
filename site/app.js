import {validate,solve,totals,trips,bufferNote,makeCSV,hhmm} from './model.js';
const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';
const colors={local:'#9b522d',north:'#176c63',express:'#325ca3',river:'#8a477a',return:'#8f742c',link:'#344b54'};
const dashes={local:'none',north:'7 3',express:'none',river:'3 4',return:'10 4',link:'2 5'};
let network=null,ready=false,result=null,chosen='earliest';
const num=id=>Number($(id).value),getStop=id=>network.stops.find(s=>s.id===id);
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function svg(tag,attrs,text){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
function options(node,list,id){node.replaceChildren(...list.map(x=>{const o=el('option',x.label);o.value=x.id;return o;}));node.value=id;}
function settings(){return {origin:$('origin').value,destination:$('destination').value,ready:num('ready'),buffer:num('buffer'),maxBoardings:num('limit'),active:[...$('lines').querySelectorAll('input:checked')].map(x=>x.value)};}
function defaults(){
 $('origin').value='west';$('destination').value='east';$('ready').value='480';$('buffer').value='3';$('limit').value='3';$('board-stop').value='west';$('board-line').value='all';
 for(const c of $('lines').querySelectorAll('input'))c.checked=true;chosen='earliest';render();
}
function drawMap(s,selected){
 const root=$('map');root.replaceChildren(svg('rect',{x:1,y:1,width:498,height:308,rx:4,fill:'#f6f0de',stroke:'#b1b6ab'}));
 for(let x=25;x<500;x+=50)root.append(svg('line',{x1:x,x2:x,y1:10,y2:300,stroke:'#e4e5d7'}));for(let y=25;y<310;y+=50)root.append(svg('line',{x1:10,x2:490,y1:y,y2:y,stroke:'#e4e5d7'}));
 const points=ids=>ids.map(id=>{const p=getStop(id);return p.x+','+p.y;}).join(' ');
 for(const r of network.routes)root.append(svg('polyline',{points:points(r.stops),fill:'none',stroke:s.active.includes(r.id)?colors[r.id]:'#c7c6b9','stroke-width':s.active.includes(r.id)?4:2,'stroke-linejoin':'round','stroke-linecap':'round','stroke-dasharray':s.active.includes(r.id)?dashes[r.id]:'3 7'}));
 if(selected)for(const leg of selected.legs)root.append(svg('polyline',{points:points(leg.stops),stroke:'#102f45',fill:'none','stroke-width':8,'stroke-dasharray':'2 5','stroke-linecap':'round','stroke-linejoin':'round'}));
 for(const stop of network.stops){const origin=stop.id===s.origin,dest=stop.id===s.destination;
  root.append(svg('circle',{cx:stop.x,cy:stop.y,r:origin||dest?9:5.5,fill:origin?'#ecc15d':dest?'#8bd7cb':'#fffaf0',stroke:'#19384a','stroke-width':2}));
  const anchor=stop.id==='east'?'end':stop.id==='west'||stop.id==='river'?'start':'middle',dx=stop.id==='east'?20:stop.id==='west'||stop.id==='river'?-30:0,dy=stop.id==='north'?-15:stop.id==='river'?21:stop.id==='garden'?22:-13;
  root.append(svg('text',{x:stop.x+dx,y:stop.y+dy,'text-anchor':anchor},stop.label));
 }
 root.setAttribute('aria-label','Fictional schematic network, origin '+getStop(s.origin).label+', destination '+getStop(s.destination).label+(selected?', selected '+selected.boardings+' boardings.':'')+' Route details appear in the receipt.');
 $('legend').replaceChildren(...network.routes.map(r=>el('span',r.label+' · '+(s.active.includes(r.id)?'Included':'Excluded'),'legend-item')));
}
function receipt(s){
 const selected=result?.[chosen];$('receipt-rows').replaceChildren();
 if(!selected||!selected.legs.length){$('receipt-title').textContent=selected?'Already at destination':'No journey available';$('receipt-total').textContent=selected?'0 ride minutes · 0 boardings':'No receipt legs to export.';$('export').disabled=true;drawMap(s,selected);return;}
 $('receipt-title').textContent=chosen==='earliest'?'Earliest-arrival model journey':'Fewest-boardings model journey';
 for(const [index,l] of selected.legs.entries()){
  const row=el('article',undefined,'leg'),numLabel=el('strong',String(index+1).padStart(2,'0'),'leg-num'),content=el('div');
  content.append(el('h4',l.label+' / '+l.trip),el('p',getStop(l.from).label+' '+hhmm(l.depart)+' → '+getStop(l.to).label+' '+hhmm(l.arrive)),el('p',(index===0?'Initial wait ':'Connection wait ')+l.wait+' min · onboard '+(l.arrive-l.depart)+' min','small'));
  row.append(numLabel,content);$('receipt-rows').append(row);
 }
 const t=totals(selected,s.ready);$('receipt-total').textContent=hhmm(s.ready)+' ready → '+hhmm(selected.arrival)+' arrival · '+t.elapsed+' min elapsed = '+t.wait+' wait + '+t.ride+' ride · '+t.transfers+' transfers';$('export').disabled=false;drawMap(s,selected);
}
function renderOptions(s){
 $('options').replaceChildren();
 if(!result.earliest){$('no-result').hidden=false;$('same').hidden=true;return;}
 $('no-result').hidden=true;$('same').hidden=s.origin!==s.destination;if(s.origin===s.destination)return;
 for(const [id,title] of [['earliest','Earliest arrival'],['fewest','Fewest boardings']]){
  const r=result[id],card=el('button',undefined,'option-card');card.type='button';card.dataset.policy=id;card.setAttribute('aria-pressed',String(chosen===id));
  const t=totals(r,s.ready);card.append(el('small',title),el('strong',hhmm(r.arrival)),el('span',t.elapsed+' min elapsed · '+r.boardings+' boardings'),el('span',t.wait+' wait / '+t.ride+' ride min','small'));
  card.addEventListener('click',()=>{chosen=id;renderOptions(s);receipt(s);$('options').querySelector(`[data-policy="${id}"]`).focus();});$('options').append(card);
 }
 if(result.earliest.key===result.fewest.key)$('options').append(el('p','Both policies choose the same model journey.','small'));
}
function board(){
 if(!ready)return;const s=settings(),stop=$('board-stop').value,line=$('board-line').value,rows=[];
 for(const t of trips(network,s.active)){if(line!=='all'&&line!==t.route)continue;const i=t.stops.indexOf(stop);if(i>=0&&i<t.stops.length-1&&t.times[i]>=s.ready)rows.push({t,i});}
 rows.sort((a,b)=>a.t.times[a.i]-b.t.times[b.i]||a.t.id.localeCompare(b.t.id));
 $('board-rows').replaceChildren(...rows.map(({t,i})=>{const row=el('tr');row.append(el('td',hhmm(t.times[i])),el('td',t.label+' / '+t.id),el('td',getStop(t.stops.at(-1)).label),el('td',hhmm(t.times.at(-1))));return row;}));
 if(!rows.length){const row=el('tr'),cell=el('td','No matching departures in this fictional timetable.');cell.colSpan=4;row.append(cell);$('board-rows').append(row);}
 $('board-count').textContent=rows.length+' departures · '+getStop(stop).label+' · from '+hhmm(s.ready);
}
function render(){
 if(!ready)return;const s=settings();result=solve(network,s);
 $('ready-out').textContent=hhmm(s.ready);$('ready').setAttribute('aria-valuetext',hhmm(s.ready)+' model time');
 $('buffer-out').textContent=s.buffer+' min';$('buffer').setAttribute('aria-valuetext',s.buffer+' minutes');
 if(!result[chosen])chosen='earliest';
 renderOptions(s);receipt(s);board();
 const note=bufferNote(network,s,result.earliest);
 $('buffer-note').textContent=note?'With zero buffer, a candidate arrives at '+hhmm(note.arrival)+'. Its '+note.gap+' minute connection at '+getStop(note.stop).label+' is shorter than the selected '+s.buffer+' minute buffer. This is a model comparison, not a real missed connection.':'No earlier zero-buffer solution is excluded by the selected buffer under these settings.';
}
for(const id of ['origin','destination','limit'])$(id).addEventListener('change',render);
for(const id of ['ready','buffer'])$(id).addEventListener('input',render);
$('swap').addEventListener('click',()=>{const a=$('origin').value;$('origin').value=$('destination').value;$('destination').value=a;render();});
$('reset').addEventListener('click',defaults);
for(const id of ['board-stop','board-line'])$(id).addEventListener('change',board);
$('export').addEventListener('click',()=>{if(!ready||!result?.[chosen]?.legs.length)return;const csv=makeCSV(result[chosen],settings(),chosen),blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download='transfer-loom-synthetic-journey.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);});
async function load(){
 ready=false;$('loading').hidden=false;$('error').hidden=true;$('workspace').hidden=true;$('table-ui').hidden=true;$('table-unavailable').hidden=false;
 try{const r=await fetch('data/network.json');if(!r.ok)throw Error('Unavailable');network=validate(await r.json());options($('origin'),network.stops,'west');options($('destination'),network.stops,'east');options($('board-stop'),network.stops,'west');options($('board-line'),[{id:'all',label:'All included lines'},...network.routes],'all');
 $('lines').replaceChildren(...network.routes.map(r=>{const label=el('label',undefined,'line'),input=el('input');input.type='checkbox';input.value=r.id;input.checked=true;input.addEventListener('change',render);label.append(input,el('span',r.label));return label;}));ready=true;$('workspace').hidden=false;$('table-ui').hidden=false;$('table-unavailable').hidden=true;defaults();}
 catch{$('error').hidden=false;ready=false;$('workspace').hidden=true;$('table-ui').hidden=true;$('table-unavailable').hidden=false;}finally{$('loading').hidden=true;}
}
$('retry').addEventListener('click',load);load();
