import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
function relief(seed,family,wet=false){
 const N=81,M=61,field=new Float32Array(N*M),at=(x,y)=>field[y*N+x];
 let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;
 const rand=()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 const phase=rand()*Math.PI*2, peaks=[];
 const peak=(x,y,rx,ry)=>peaks.push([x,y,rx,ry,.55+rand()*.42]);
 if(family===0)for(let i=0;i<3;i++)peak(.17+i*.32,.22+rand()*.55,.18,.20);
 else if(family===1){peak(.23,.28,.25,.22);peak(.75,.73,.23,.22);}
 else if(family===2)for(let i=0;i<6;i++){let t=i*Math.PI/3+phase;peak(.5+Math.cos(t)*.33,.5+Math.sin(t)*.33,.15,.15);}
 else if(family===3)for(let i=0;i<4;i++)peak(.25+i*.15,.16+i*.22,.19,.20);
 else if(family===4)for(let i=0;i<5;i++)peak(.13+rand()*.74,.15+rand()*.70,.13,.16);
 else for(let i=0;i<4;i++)peak(.17+i*.22,.45+.21*Math.sin(i*1.4+phase),.19,.16);
 const waves=Array.from({length:8},()=>[3+rand()*13,3+rand()*13,rand()*6.283]);
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const x=i/(N-1),y=j/(M-1);
  let v=0;for(const [cx,cy,rx,ry,k] of peaks)v+=k*Math.exp(-2.3*(((x-cx)/rx)**2+((y-cy)/ry)**2));
  let noise=0;for(let z=0;z<waves.length;z++){const [fx,fy,p]=waves[z];noise+=Math.sin(x*fx+y*fy+p)*(.08/(1+z*.35));}
  const fade=Math.min(1,x*12,y*12,(1-x)*12,(1-y)*12);field[j*N+i]=Math.max(0,(v+noise+.07)*fade);
 }
 const coord=(x,y)=>[Math.round(x*1000/(N-1)),Math.round(y*1000/(M-1))],contours=[],hatches=[];
 // Marching squares: use cell-centre sign to resolve saddle ambiguities.
 for(const level of [.20,.32,.44,.56,.69,.84]){
  const segments=[];
  for(let y=0;y<M-1;y++)for(let x=0;x<N-1;x++){
   const v=[at(x,y),at(x+1,y),at(x+1,y+1),at(x,y+1)],p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],hit=[];
   for(let e=0;e<4;e++){const k=(e+1)%4;if((v[e]>=level)===(v[k]>=level))continue;const t=(level-v[e])/(v[k]-v[e]);hit.push({e,p:coord(p[e][0]+(p[k][0]-p[e][0])*t,p[e][1]+(p[k][1]-p[e][1])*t)});}
   const pair=(a,b)=>segments.push([...hit[a].p,...hit[b].p]);
   if(hit.length===2)pair(0,1);else if(hit.length===4){const center=v.reduce((a,b)=>a+b,0)/4;if((center>=level)===(v[0]>=level)){pair(0,1);pair(2,3);}else{pair(0,3);pair(1,2);}}
  }
  // Join contiguous segments to reduce transfer size and SVG path commands.
  const links=new Map(),edges=segments.map((s,i)=>({a:s.slice(0,2),b:s.slice(2),i}));
  const key=p=>p.join(',');for(const e of edges)for(const p of [e.a,e.b]){const k=key(p);if(!links.has(k))links.set(k,[]);links.get(k).push(e);}
  const used=new Set(),paths=[];for(const edge of edges){if(used.has(edge.i))continue;used.add(edge.i);const path=[edge.a,edge.b];
   const grow=(front)=>{while(path.length<260){const p=front?path[0]:path.at(-1),k=key(p),e=(links.get(k)||[]).find(e=>!used.has(e.i));if(!e)break;used.add(e.i);const next=key(e.a)===k?e.b:e.a;if(front)path.unshift(next);else path.push(next);}};
   grow(false);grow(true);if(path.length>=3)paths.push(path.flat());
  }
  contours.push(paths.slice(0,70));
 }
 for(let y=2;y<M-2;y+=2)for(let x=2;x<N-2;x+=2){const v=at(x,y),dx=at(x+1,y)-at(x-1,y),dy=at(x,y+1)-at(x,y-1),slope=Math.hypot(dx,dy);
  if(v<.24||slope<.035||rand()>Math.min(.75,slope*5))continue;
  const [cx,cy]=coord(x,y),len=7+Math.min(17,slope*80),vx=dx/slope*len,vy=dy/slope*len;
  hatches.push([cx,cy,Math.round(Math.max(0,Math.min(1000,cx-vx))),Math.round(Math.max(0,Math.min(1000,cy-vy)))]);
  if(hatches.length>=320)break;
 }

 // Priority-flood drainage: each cell drains toward an earlier popped cell.
 // Depression filling gives an acyclic outlet network even on flat terrain.
 const size=N*M,filled=new Float32Array(size),parent=new Int32Array(size).fill(-1),seen=new Uint8Array(size),order=[],heap=[];
 const push=(id,v)=>{let i=heap.length;heap.push({id,v});while(i){let p=(i-1)>>1;if(heap[p].v<=v)break;heap[i]=heap[p];i=p;}heap[i]={id,v};};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].v<heap[c].v)c++;if(heap[c].v>=last.v)break;heap[i]=heap[c];i=c;}heap[i]=last;}return top;};
 const dirs=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
 const neighbors=(id,fn)=>{const x=id%N,y=(id/N)|0;for(const [dx,dy] of dirs){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<N&&yy>=0&&yy<M)fn(yy*N+xx);}};
 for(let y=0;y<M;y++)for(let x=0;x<N;x++)if(!x||!y||x===N-1||y===M-1){const id=y*N+x;seen[id]=1;filled[id]=field[id];push(id,filled[id]);}
 while(heap.length){const {id}=pop();order.push(id);neighbors(id,k=>{if(seen[k])return;seen[k]=1;parent[k]=id;filled[k]=Math.max(field[k],filled[id]);push(k,filled[k]);});}
 const accum=new Float32Array(size),rank=new Int32Array(size);
 for(let i=0;i<size;i++){rank[order[i]]=i;const x=i%N,y=(i/N)|0;accum[i]=.7+.3*(1+Math.sin(x*.11+y*.07+phase))+.25*Math.min(1,field[i]);}
 for(let k=order.length-1;k>=0;k--){const id=order[k],p=parent[id];if(p>=0){if(rank[p]>=k||filled[p]>filled[id]+1e-6)throw Error('invalid drainage');accum[p]+=accum[id];}}
 const cell=id=>coord(id%N,(id/N)|0);
 // Low-lying depression cells are joined into lake boundaries, not random ovals.
 const lakes=[],lakeMask=new Uint8Array(size),visited=new Uint8Array(size),groups=[];
 if(wet){
  for(let id=0;id<size;id++){
   if(visited[id]||filled[id]-field[id]<.035)continue;const q=[id];visited[id]=1;
   for(let i=0;i<q.length;i++){const k=q[i],x=k%N,y=(k/N)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,j=yy*N+xx;if(xx<0||xx>=N||yy<0||yy>=M||visited[j]||filled[j]-field[j]<.035)continue;visited[j]=1;q.push(j);}}
   if(q.length>=4&&q.length<=350)groups.push(q);
  }
  groups.sort((a,b)=>b.length-a.length);
  for(const group of groups.slice(0,8)){
   const members=new Set(group),edges=new Map(),add=(x,y,u,v)=>{const a=x+','+y,b=u+','+v;if(!edges.has(a))edges.set(a,[]);edges.get(a).push(b);};
   for(const id of group){let x=id%N,y=(id/N)|0;
    if(y===0||!members.has(id-N))add(x,y,x+1,y);
    if(x===N-1||!members.has(id+1))add(x+1,y,x+1,y+1);
    if(y===M-1||!members.has(id+N))add(x+1,y+1,x,y+1);
    if(x===0||!members.has(id-1))add(x,y+1,x,y);
   }
   const loops=[];for(const [start,next] of edges){while(next.length){let k=start,path=[start],guard=0;do{const list=edges.get(k);if(!list?.length)break;k=list.pop();path.push(k);}while(k!==start&&++guard<1400);
    if(k===start&&path.length>=5&&path.length<=260){const pts=path.flatMap(k=>{const [x,y]=k.split(',').map(Number);return coord(Math.max(0,Math.min(N-1,x-.5)),Math.max(0,Math.min(M-1,y-.5)));});loops.push(pts);}
   }}
   if(loops.length){for(const id of group)lakeMask[id]=1;lakes.push(...loops.slice(0,3));}
  }
 }
 // Split stream network at confluences; width follows upstream catchment.
 const rivers=[],stream=new Uint8Array(size),incoming=new Uint8Array(size),threshold=58;
 if(wet){
  for(let id=0;id<size;id++)if(parent[id]>=0&&accum[id]>=threshold)stream[id]=1;
  for(let id=0;id<size;id++)if(stream[id]&&stream[parent[id]])incoming[parent[id]]++;
  for(const id of [...order].reverse()){
   if(!stream[id]||incoming[id]===1)continue;let k=id,pts=[...cell(k)],max=accum[k];
   while(parent[k]>=0&&pts.length<520){const p=parent[k];pts.push(...cell(p));max=Math.max(max,accum[p]);k=p;if(!stream[k]||incoming[k]!==1)break;}
   if(pts.length>=4)rivers.push({points:pts,width:Math.min(10,Math.max(2,Math.round(Math.sqrt(max)/4)))});
  }
 }
 // One shared terrain field governs vegetation, mountain symbols and water.
 const forest=[],mountains=[];
 const separated=(list,x,y,min)=>list.every(a=>Math.hypot(x-a[0],y-a[1])>=min);
 for(let y=3;y<M-3;y+=2)for(let x=3;x<N-3;x+=2){
  const id=y*N+x,v=field[id],slope=Math.hypot(at(x+1,y)-at(x-1,y),at(x,y+1)-at(x,y-1)),[cx,cy]=cell(id);
  if(v>.28&&slope<.22&&rand()<Math.min(.8,v*.68)&&separated(mountains,cx,cy,48))mountains.push([cx,cy,Math.min(100,Math.round(38+v*62))]);
  const moisture=.28+.23*Math.sin(x*.09+y*.15+phase)+Math.min(.35,Math.log1p(accum[id])*.065);
  if(!lakeMask[id]&&!stream[id]&&v>.065&&v<.44&&slope<.11&&moisture>.35&&rand()<moisture*.55&&separated(forest,cx,cy,34))forest.push([cx,cy,Math.round(35+moisture*45)]);
 }
 return {version:1,terrainVersion:2,contours,hatches:hatches.slice(0,320),rivers:rivers.slice(0,100),lakes:lakes.slice(0,16),forest:forest.slice(0,160),mountains:mountains.slice(0,110)};
}


function cityscape(seed,family,count){
 let h=2166136261;for(const c of seed+'/city-v3')h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;
 const r=()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 const n=Math.min(105,Math.max(17,Math.round(15+count*.42))),phase=r()*6.283;
 // Convex clipped corners, independent of the Voronoi seeds.
 const rim=[[100+r()*100,50],[810+r()*80,50],[950,120+r()*100],[950,790+r()*90],[810+r()*80,950],[120+r()*90,950],[50,790+r()*90],[50,120+r()*100]];
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const inside=(p,poly,margin=0)=>poly.every((v,i)=>{const b=poly[(i+1)%poly.length];return cross(v,b,p)>=margin*Math.hypot(b[0]-v[0],b[1]-v[1])-1e-6;});
 const sites=[],minDist=420/Math.sqrt(n);
 // Sample continuous space, not a jittered rectangular lattice; density rules
 // change the shape of street blocks between the six layout families.
 for(let tries=0;sites.length<n&&tries<16000;tries++){
  const x=65+r()*870,y=65+r()*870,u=(x-500)/450,v=(y-500)/450,d=Math.hypot(u,v),theta=Math.atan2(v,u);
  const bias=[.45+.55*Math.exp(-2*Math.abs(u)),.38+.62*Math.exp(-9*(d-.65)**2),.45+.55*Math.exp(-2*Math.abs(u-v)),.42+.58*Math.cos(u*4+phase)**2*Math.cos(v*4)**2,.4+.6*Math.exp(-3*Math.abs(v-.3*Math.sin(u*3+phase))),.42+.58*Math.cos(theta*3+phase)**2][family];
  if(r()>bias||!inside([x,y],rim,12)||sites.some(p=>Math.hypot(x-p[0],y-p[1])<minDist))continue;
  sites.push([x,y]);
 }
 if(sites.length!==n)throw Error('city sampling incomplete');
 // Exact Euclidean Voronoi by convex half-plane clipping. O(n^2), bounded n.
 const clip=(poly,A,B,C)=>{const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=A*p[0]+B*p[1]-C,dq=A*q[0]+B*q[1]-C;
  if(dp<=1e-7)out.push(p);if((dp<=1e-7)!==(dq<=1e-7)){const t=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}
  return out;
 };
 const diagram=()=>sites.map((p,i)=>{let poly=rim.map(p=>p.slice());for(let j=0;j<sites.length&&poly.length;j++){if(i===j)continue;const q=sites[j];poly=clip(poly,2*(q[0]-p[0]),2*(q[1]-p[1]),q[0]**2+q[1]**2-p[0]**2-p[1]**2);}return poly;});
 const centroid=p=>{let a=0,x=0,y=0;for(let i=0;i<p.length;i++){const v=p[i],w=p[(i+1)%p.length],k=v[0]*w[1]-w[0]*v[1];a+=k;x+=(v[0]+w[0])*k;y+=(v[1]+w[1])*k;}return [x/(3*a),y/(3*a)];};
 // Partial Lloyd step keeps organic variation instead of regular hexagons.
 let cells=diagram();for(let i=0;i<n;i++){const c=centroid(cells[i]);sites[i]=[sites[i][0]*.58+c[0]*.42,sites[i][1]*.58+c[1]*.42];}cells=diagram();
 const round=p=>p.map(Math.round),flat=p=>p.flatMap(round),area=p=>Math.abs(p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[1]-w[0]*v[1];},0))/2;
 const blocks=[],roads=[],buildings=[],parks=[],edgeMap=new Map();
 // Draw a single road on each shared edge; border edges form a walkable ring.
 for(let i=0;i<n;i++){
  const poly=cells[i],c=centroid(poly),green=r()<.13,plaza=!green&&r()<.075;
  const kind=green?1:plaza?2:0;
  blocks.push({points:flat(poly),kind});
  if(green||plaza)parks.push([...round(c),kind]);
  for(let j=0;j<poly.length;j++){
   const p=poly[j],q=poly[(j+1)%poly.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.01)continue;
   const P=round(p),Q=round(q);if(P.join(',')===Q.join(','))continue;
   const key=[P.join(','),Q.join(',')].sort().join('|');
   if(edgeMap.has(key)){edgeMap.get(key).shared=true;}
   else{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,major=family===0?Math.abs(mx-500)<90:family===1?Math.abs(Math.hypot(mx-500,my-500)-290)<65:family===2?Math.abs(mx-my)<100:family===3?Math.abs(mx-500)<65||Math.abs(my-500)<65:family===4?Math.abs(my-500-120*Math.sin(mx*.006+phase))<85:Math.abs(Math.sin(Math.atan2(my-500,mx-500)*3+phase))<.28;
    edgeMap.set(key,{points:[...P,...Q],width:major?10:6,shared:false});
   }
   if(kind||len<24)continue;
   const ux=(q[0]-p[0])/len,uy=(q[1]-p[1])/len,angle=Math.atan2(uy,ux)*180/Math.PI,step=Math.max(15,Math.min(26,Math.sqrt(area(poly))*.18));
   for(let t=step*.75;t<len-step*.5;t+=step){
    if(buildings.length>=520)break;
    const w=Math.round(9+r()*8),h=Math.round(7+r()*6),off=11+h/2+r()*4,x=p[0]+ux*t-uy*off,y=p[1]+uy*t+ux*off,rad=Math.hypot(w,h)/2+1.6;
    if(!inside([x,y],poly,rad)||buildings.some(b=>Math.hypot(x-b[0],y-b[1])<rad+Math.hypot(b[2],b[3])/2+1.6))continue;
    buildings.push([Math.round(x),Math.round(y),w,h,Math.round(angle),Math.floor(r()*4)]);
   }
  }
 }
 for(const e of edgeMap.values())roads.push({points:e.points,width:e.shared?e.width:8,outer:!e.shared});
 return {version:1,cityVersion:1,rim:flat(rim),blocks,roads,buildings,parks};
}

export const info={id:'purrmap-engine',name:'PurrMap Engine',description:'Local procedural relief; no AI or external requests.'};
const cache=new Map();let job=null;let stopped=false;
if(!isMainThread){parentPort.postMessage(workerData.kind==='city'?cityscape(workerData.seed,workerData.family,workerData.count):relief(workerData.seed,workerData.family,workerData.wet));}
export async function init(router){
 stopped=false;
 router.get('/status',(_req,res)=>res.json({version:'0.3.0',protocol:1,features:['relief','terrain-v2','hydrology','vegetation','city-v1','voronoi'],active:!!job}));
 const handle=kind=>async(req,res)=>{
  // Do not accept arbitrary file paths, source text, or cross-site requests.
  if(req.get('sec-fetch-site')==='cross-site')return res.status(403).json({error:'same-origin only'});
  const seed=req.query.seed,family=Number(req.query.family);
  if(typeof seed!=='string'||!/^[a-zA-Z0-9:_-]{1,80}$/.test(seed)||typeof req.query.family!=='string'||! /^[0-5]$/.test(req.query.family)||!Number.isInteger(family))return res.status(400).json({error:'invalid seed or family'});
  if(req.query.wet!==undefined&&req.query.wet!=='0'&&req.query.wet!=='1')return res.status(400).json({error:'invalid wet flag'});
  const count=kind==='city'?Number(req.query.count):0;
  if(kind==='city'&&(typeof req.query.count!=='string'||!/^\d{1,3}$/.test(req.query.count)||count<1||count>200))return res.status(400).json({error:'invalid place count'});
  const wet=req.query.wet==='1',k=kind+':'+seed+':'+family+':'+(kind==='city'?count:Number(wet));
  if(cache.has(k)){const v=cache.get(k);cache.delete(k);cache.set(k,v);return res.json(v);}
  if(job||stopped)return res.status(503).json({error:'engine busy'});
  try{
   const worker=new Worker(new URL(import.meta.url),{workerData:{seed,family,wet,kind,count},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});
   job=worker;
   const result=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('terrain timeout')),7000);
    worker.once('message',v=>{clearTimeout(timer);resolve(v);});
    worker.once('error',e=>{clearTimeout(timer);reject(e);});
    worker.once('exit',()=>{clearTimeout(timer);reject(new Error('worker exited'));});
   });
   if(stopped)return res.status(503).json({error:'engine stopped'});
   cache.set(k,result);while(cache.size>8)cache.delete(cache.keys().next().value);res.json(result);
  }catch(e){console.warn('[PurrMap Engine]',e.message);if(!res.headersSent)res.status(503).json({error:'terrain unavailable'});}
  finally{const w=job;if(w)await w.terminate().catch(()=>{});if(job===w)job=null;}
 };
 router.get('/relief',handle('world'));router.get('/city',handle('city'));
 console.log('[PurrMap Engine] local terrain and city ready');
}
export async function exit(){stopped=true;cache.clear();if(job)await job.terminate().catch(()=>{});}
