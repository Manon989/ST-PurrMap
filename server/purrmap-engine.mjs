import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as fs from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
function relief(seed,family,wet=false,coast='inland'){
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
 // Optional coastline, generated before drainage. The inland branch is unchanged.
 const marine=new Uint8Array(N*M),coastal=coast!=='inland';
 if(coastal){
  const islands=coast==='islands',south=coast==='south',west=coast==='west',north=coast==='north';
  const edge=(x,y)=>south?y:west?1-x:north?1-y:x;
  const along=(x,y)=>south||north?x:y;
  const extra=Array.from({length:5},(_,i)=>[.15+i*.175,.18+rand()*.64,.065+rand()*.065,.07+rand()*.065]);
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
   const x=i/(N-1),y=j/(M-1),u=edge(x,y),v=along(x,y);
   const boundary=.74+.085*Math.sin(v*8+phase)+.045*Math.sin(v*19+phase*2)+.025*Math.sin(v*39-phase);
   let land=boundary-u;
   if(islands){land=-1;for(const [cx,cy,rx,ry] of extra)land=Math.max(land,1-((x-cx)/rx)**2-((y-cy)/ry)**2+.16*Math.sin(x*45+y*21+phase));land=Math.max(land,1-((x-.38)/.27)**2-((y-.48)/.35)**2+.14*Math.sin(x*32-y*22+phase));}
   else {for(let k=0;k<3;k++){const z=.86+k*.035,cy=.20+k*.28;land=Math.max(land,.04*(1-((u-z)/.027)**2-((v-cy)/.055)**2+.17*Math.sin(v*58+phase)));}}
   const id=j*N+i;if(land<=0){marine[id]=1;field[id]=0;}else field[id]*=Math.min(1,land*(islands?4:15));
  }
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
 for(let y=0;y<M;y++)for(let x=0;x<N;x++)if(!x||!y||x===N-1||y===M-1||marine[y*N+x]){const id=y*N+x;seen[id]=1;filled[id]=field[id];push(id,filled[id]);}
 while(heap.length){const {id}=pop();order.push(id);neighbors(id,k=>{if(seen[k])return;seen[k]=1;parent[k]=id;filled[k]=Math.max(field[k],filled[id]);push(k,filled[k]);});}
 const accum=new Float32Array(size),rank=new Int32Array(size);
 for(let i=0;i<size;i++){rank[order[i]]=i;const x=i%N,y=(i/N)|0;accum[i]=.7+.3*(1+Math.sin(x*.11+y*.07+phase))+.25*Math.min(1,field[i]);}
 for(let k=order.length-1;k>=0;k--){const id=order[k],p=parent[id];if(p>=0){if(rank[p]>=k||filled[p]>filled[id]+1e-6)throw Error('invalid drainage');accum[p]+=accum[id];}}
 const cell=id=>coord(id%N,(id/N)|0);
 // Low-lying depression cells are joined into lake boundaries, not random ovals.
 const lakes=[],lakeMask=new Uint8Array(size),visited=new Uint8Array(size),groups=[];
 if(wet){
  for(let id=0;id<size;id++){
   if(visited[id]||marine[id]||filled[id]-field[id]<.035)continue;const q=[id];visited[id]=1;
   for(let i=0;i<q.length;i++){const k=q[i],x=k%N,y=(k/N)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,j=yy*N+xx;if(xx<0||xx>=N||yy<0||yy>=M||visited[j]||marine[j]||filled[j]-field[j]<.035)continue;visited[j]=1;q.push(j);}}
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
  for(let id=0;id<size;id++)if(!marine[id]&&parent[id]>=0&&accum[id]>=threshold)stream[id]=1;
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
  if(!marine[id]&&!lakeMask[id]&&!stream[id]&&v>.065&&v<.44&&slope<.11&&moisture>.35&&rand()<moisture*.55&&separated(forest,cx,cy,34))forest.push([cx,cy,Math.round(35+moisture*45)]);
 }
 return {version:1,terrainVersion:2,...(coastal?{coast:{version:1,mode:coast,cols:N,rows:M,mask:Array.from({length:M},(_,j)=>Array.from(marine.slice(j*N,(j+1)*N)).join(''))}}:{}),heightfield:{cols:N,rows:M,scale:1000,values:Array.from(field,v=>Math.round(Math.max(0,Math.min(4.095,v))*1000))},contours,hatches:hatches.slice(0,320),rivers:rivers.slice(0,100),lakes:lakes.slice(0,16),forest:forest.slice(0,160),mountains:mountains.slice(0,110)};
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


function dwelling(seed,family,count){
 let h=2166136261;for(const c of seed+'/dwelling-v1')h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;
 const r=()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 const rooms=[],doors=[],dir=[[1,0],[0,1],[-1,0],[0,-1]],phase=r()*Math.PI*2,orient=r()<.5?1:-1;
 const roles=['room','court','corridor','gate'];
 const box=(x,y,w,h,role)=>({x,y,w,h,role});
 const bounds=(a,b)=>[Math.min(a[0],b.x),Math.min(a[1],b.y),Math.max(a[2],b.x+b.w),Math.max(a[3],b.y+b.h)];
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const shared=(a,b)=>{if(a.x+a.w===b.x||b.x+b.w===a.x){const lo=Math.max(a.y,b.y),hi=Math.min(a.y+a.h,b.y+b.h);if(hi-lo>=2)return {x:a.x+a.w===b.x?b.x:a.x,y:(lo+hi)/2,v:true,len:hi-lo};}
  if(a.y+a.h===b.y||b.y+b.h===a.y){const lo=Math.max(a.x,b.x),hi=Math.min(a.x+a.w,b.x+b.w);if(hi-lo>=2)return {x:(lo+hi)/2,y:a.y+a.h===b.y?b.y:a.y,v:false,len:hi-lo};}return null;};
 const add=b=>{b.key=rooms.length;rooms.push(b);return b;};
 const courtBias=[.30,.36,.08,.40,.23,.16][family],branchBias=[.20,.42,.58,.32,.42,.50][family];
 const root=add(box(0,0,family===2||family===5?9:8+Math.floor(r()*4),family===2||family===5?4:7+Math.floor(r()*4),family===2||family===5?'corridor':'court'));
 let extent=[0,0,root.w,root.h],ordinary=0,extras=1;
 const goal=Math.max(4,count+1),extraLimit=Math.min(18,Math.max(3,Math.ceil(count*.16)+2));
 const tryGrow=role=>{
  const candidates=[],dims=role==='court'?[7+Math.floor(r()*5),6+Math.floor(r()*4)]:role==='corridor'?[3+Math.floor(r()*2),5+Math.floor(r()*5)]:[4+Math.floor(r()*4),4+Math.floor(r()*4)];
  // Every candidate attaches to an actual exposed wall, not a template cell.
  // Each proposal is checked against all previously accepted rooms.
  const parents=[...rooms].sort((a,b)=>a.key-b.key);
  const subset=parents.length>52?[...parents.filter(b=>b.role!=='room').slice(0,18),...Array.from({length:42},()=>parents[Math.floor(r()*parents.length)]),...parents.slice(-8)]:parents;
  for(const parent of new Set(subset))for(let side=0;side<4;side++){
   let w=dims[0],h=dims[1];if((side%2===0)===(w<h)&&r()<.62)[w,h]=[h,w];
   const length=side%2===0?parent.h:parent.w,span=side%2===0?h:w;
   const offsets=[Math.round((length-span)/2),0,length-span,Math.floor(r()*(length+span-3))-span+2];
   for(const off of new Set(offsets)){
    const x=side===0?parent.x+parent.w:side===2?parent.x-w:parent.x+off;
    const y=side===1?parent.y+parent.h:side===3?parent.y-h:parent.y+off;
    const b=box(x,y,w,h,role),d=shared(parent,b);
    if(!d||rooms.some(q=>overlap(q,b)))continue;
    const e=bounds(extent,b),bw=e[2]-e[0],bh=e[3]-e[1],cx=x+w/2-root.w/2,cy=y+h/2-root.h/2,base=(extent[2]-extent[0])*(extent[3]-extent[1]),growth=(bw*bh-base)/Math.max(1,w*h);
    const hall=parent.role!=='room',angle=Math.atan2(cy,cx);
    const shape=[Math.abs(bw/bh-1.2),Math.abs(bw/bh-1),Math.abs((orient>0?bw/bh:bh/bw)-1.8),Math.abs(bw/bh-1.4),Math.abs(bw/bh-1.1),Math.abs((orient>0?bw/bh:bh/bw)-1.45)][family];
    const wave=family===1?Math.cos(angle*2+phase):family===3?Math.cos(angle+phase):family===4?Math.sin(angle*3+phase):Math.sin(angle+phase);
    const score=growth*.44+shape*.8+(hall?-1.4:branchBias<.4?1.2:.1)+Math.hypot(cx,cy)*.022+wave*.6+r()*2.8;
    candidates.push({b,parent,d,e,score});
   }
  }
  // Guaranteed exposed extreme wall; used only if bounded candidate search fails.
  if(!candidates.length){const parent=rooms.reduce((a,b)=>b.x+b.w>a.x+a.w?b:a),b=box(parent.x+parent.w,parent.y,dims[0],dims[1],role),d=shared(parent,b);if(!d)throw Error('no growth edge');candidates.push({b,parent,d,e:bounds(extent,b),score:0});}
  candidates.sort((a,b)=>a.score-b.score);
  const chosen=candidates[Math.floor(r()*Math.min(candidates.length,Math.max(2,Math.ceil(branchBias*7))))];
  const b=add(chosen.b);extent=chosen.e;doors.push({...chosen.d,a:chosen.parent.key,b:b.key});return b;
 };
 while(ordinary<goal){let role='room';if(extras<extraLimit&&ordinary>0&&r()<courtBias){role=r()<branchBias?'corridor':'court';extras++;}else ordinary++;
  tryGrow(role);
 }
 // A real exposed south wall hosts the entrance; no opening into another room.
 const extreme=rooms.reduce((a,b)=>b.y+b.h>a.y+a.h?b:a),gate=add(box(extreme.x+Math.floor((extreme.w-3)/2),extreme.y+extreme.h,3,3,'gate'));
 extent=bounds(extent,gate);doors.push({...shared(extreme,gate),a:extreme.key,b:gate.key});
 doors.push({x:gate.x+gate.w/2,y:gate.y+gate.h,v:false,len:gate.w,a:gate.key,b:null});
 // Additional shared walls can create circulation loops, particularly between public spaces.
 const existing=new Set(doors.filter(d=>d.b!==null).map(d=>[d.a,d.b].sort((a,b)=>a-b).join(':')));
 for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){
  if(existing.has(i+':'+j)||rooms[i].role==='gate'||rooms[j].role==='gate')continue;
  if(rooms[i].role==='room'&&rooms[j].role==='room')continue;
  const d=shared(rooms[i],rooms[j]);if(d&&r()<.27)doors.push({...d,a:i,b:j});
 }
 const [x0,y0,x1,y1]=extent;
 // Use integer half-units for exact shared-wall geometry on the client.
 return {version:1,houseVersion:1,width:(x1-x0)*2,height:(y1-y0)*2,rooms:rooms.map(b=>({x:(b.x-x0)*2,y:(b.y-y0)*2,w:b.w*2,h:b.h*2,role:roles.indexOf(b.role)})),doors:doors.map(d=>({x:(d.x-x0)*2,y:(d.y-y0)*2,v:d.v,len:d.len*2,a:d.a,b:d.b}))};
}


function artProfile(kind,data,seed){
 // A separate deterministic stream: painting does not alter geometry or drainage.
 let h=2166136261;for(const c of seed+'/'+kind+'/danqing-v1')h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;
 const r=()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 const variants=(items,max)=>items.map(()=>Math.floor(r()*max));
 const profile=kind==='world'?{mountains:variants(data.mountains,4),forest:variants(data.forest,3)}:kind==='city'?{roofs:variants(data.buildings,4)}:{rooms:variants(data.rooms,4)};
 return {...data,artVersion:1,art:profile};
}


function rankGeometry(kind,data){
 const hist=Array(16).fill(0),detail=Array(16).fill(0),cell=(x,y)=>Math.min(3,Math.max(0,Math.floor(x*4/1001)))+4*Math.min(3,Math.max(0,Math.floor(y*4/1001)));
 let quality=0;
 const coverage=a=>a.filter(v=>v>0).length/16;
 const balance=a=>{const sum=a.reduce((x,y)=>x+y,0)||1;let dx=0,dy=0;for(let i=0;i<16;i++){dx+=(i%4-1.5)*a[i]/sum;dy+=(Math.floor(i/4)-1.5)*a[i]/sum;}return 1-Math.min(1,Math.hypot(dx,dy)/2.12);};
 const cap=x=>Math.max(0,Math.min(1,x));
 if(kind==='world'){
  for(const [x,y,v] of data.mountains)hist[cell(x,y)]+=v/100;
  for(const [x,y,v] of data.forest)detail[cell(x,y)]+=v/100;
  for(const r of data.rivers)for(let i=0;i<r.points.length;i+=8)detail[cell(r.points[i],r.points[i+1])]+=.4;
  quality=100*(.30*balance(hist)+.20*coverage(hist)+.20*coverage(detail)+.15*cap(data.contours.filter(a=>a.length).length/6)+.15*cap(data.mountains.length/35));
 }else if(kind==='city'){
  for(const b of data.buildings)hist[cell(b[0],b[1])]++;
  for(const [x,y,k] of data.parks)detail[cell(x,y)]+=k===1?2:1;
  for(const e of data.roads)if(e.width>=9)detail[cell((e.points[0]+e.points[2])/2,(e.points[1]+e.points[3])/2)]+=.6;
  const areas=data.blocks.map(b=>Math.abs(b.points.reduce((s,v,i)=>i%2?s:s+v*b.points[(i+3)%b.points.length]-b.points[i+1]*b.points[(i+2)%b.points.length],0))/2),mean=areas.reduce((a,b)=>a+b,0)/areas.length;
  const varied=areas.filter(a=>a>mean*.38&&a<mean*2.5).length/areas.length,green=data.blocks.filter(b=>b.kind).length/data.blocks.length;
  quality=100*(.27*balance(hist)+.23*coverage(hist)+.20*varied+.15*cap(1-Math.abs(green-.20)/.25)+.15*cap(data.buildings.length/(data.blocks.length*3)));
 }else{
  let area=0,publicArea=0,roomArea=0;const deg=Array(data.rooms.length).fill(0);
  for(const b of data.rooms){const x=(b.x+b.w/2)/data.width*1000,y=(b.y+b.h/2)/data.height*1000,a=b.w*b.h;area+=a;if(b.role===0){roomArea+=a;hist[cell(x,y)]+=a;}else{publicArea+=a;detail[cell(x,y)]+=a;}}
  for(const d of data.doors)if(d.b!==null){deg[d.a]++;deg[d.b]++;detail[cell(d.x/data.width*1000,d.y/data.height*1000)]+=data.width*data.height*.002;}
  const compact=area/(data.width*data.height),ratio=publicArea/area,aspect=Math.min(data.width,data.height)/Math.max(data.width,data.height);
  const leaves=deg.filter(v=>v===1).length/deg.length;
  quality=100*(.30*cap(compact/.65)+.18*aspect+.20*balance(hist)+.17*cap(1-Math.abs(ratio-.23)/.38)+.15*cap(1-Math.abs(leaves-.38)/.62));
 }
 const encode=a=>{const max=Math.max(...a,1e-9);return a.map(v=>Math.round(v/max*15).toString(16)).join('');};
 return {quality:Math.round(quality),fingerprint:encode(hist)+encode(detail)};
}
function fingerprintDistance(a,b){let d=0;for(let i=0;i<32;i++)d+=Math.abs(parseInt(a[i],16)-parseInt(b[i],16));return d/480;}
function selectGeometry(kind,seed,family,count,wet,history=[],budget=3,coast='inland'){
 // Bounded deterministic selection. Large houses already involve costly collision search.
 const limit=kind==='house'?(count>80?1:count>30?2:3):3,attempts=Math.max(1,Math.min(limit,budget));
 let best=null;const previous=history.slice(-6);
 for(let i=0;i<attempts;i++){
  const candidateSeed=i===0?seed:seed+'/candidate-'+i;
  const data=kind==='house'?dwelling(candidateSeed,family,count):kind==='city'?cityscape(candidateSeed,family,count):relief(candidateSeed,family,wet,coast);
  const rank=rankGeometry(kind,data),novelty=previous.length?Math.min(...previous.map(x=>fingerprintDistance(rank.fingerprint,x))):null;
  const score=novelty===null?rank.quality:rank.quality*.58+Math.min(1,novelty/.35)*42-(novelty<.075?30:0);
  if(!best||score>best.score)best={data,rank,novelty,score,candidateSeed,index:i};
 }
 return {...artProfile(kind,best.data,best.candidateSeed),selection:{version:1,fingerprint:best.rank.fingerprint,quality:best.rank.quality,novelty:best.novelty===null?null:Math.round(best.novelty*100),attempts,index:best.index}};
}


const CACHE_SCHEMA=1,CACHE_REV='geometry-v0.9.0-coast1',MEM_LIMIT=8,DISK_LIMIT=32,BYTE_LIMIT=1500000,ENTRY_LIMIT=150000;
function makeCacheStore(fs,filename){
 const memory=new Map(),disk=new Map();let diskReady=false,error=false,bytes=0;
 const touch=(map,k,v,limit)=>{map.delete(k);map.set(k,v);while(map.size>limit)map.delete(map.keys().next().value);};
 const valid=(k,v)=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k)&&v&&v.version===1&&(v.terrainVersion===2||v.cityVersion===1||v.houseVersion===1)&&v.selection?.version===1;
 const encode=()=>JSON.stringify({schema:CACHE_SCHEMA,revision:CACHE_REV,entries:[...disk]});
 const trim=()=>{let body=encode();while(disk.size>DISK_LIMIT||Buffer.byteLength(body)>BYTE_LIMIT){disk.delete(disk.keys().next().value);body=encode();}bytes=Buffer.byteLength(body);return body;};
 async function load(){
  memory.clear();disk.clear();bytes=0;
  try{await fs.mkdir(dirname(filename),{recursive:true,mode:0o700});diskReady=true;error=false;
   let stat;try{stat=await fs.stat(filename);}catch(e){if(e.code==='ENOENT')return;throw e;}
   if(!stat.isFile()||stat.size>BYTE_LIMIT)throw Error('cache size invalid');
   const raw=await fs.readFile(filename,'utf8');if(Buffer.byteLength(raw)>BYTE_LIMIT)throw Error('cache size invalid');
   const d=JSON.parse(raw);if(d.schema!==CACHE_SCHEMA||d.revision!==CACHE_REV||!Array.isArray(d.entries)||d.entries.length>DISK_LIMIT)return;
   for(const e of d.entries){if(Array.isArray(e)&&e.length===2&&valid(...e)&&Buffer.byteLength(JSON.stringify(e[1]))<=ENTRY_LIMIT)touch(disk,e[0],e[1],DISK_LIMIT);}
   trim();
  }catch(e){error=true;disk.clear();bytes=0;console.warn('[PurrMap Engine] cache load:',e.message);}
 }
 async function flush(){
  if(!diskReady)return;
  const body=trim(),tmp=filename+'.'+process.pid+'.tmp';
  try{await fs.writeFile(tmp,body,{mode:0o600});await fs.rename(tmp,filename);error=false;}
  catch(e){error=true;try{await fs.unlink(tmp);}catch{}console.warn('[PurrMap Engine] cache write:',e.message);}
 }
 function get(k){
  if(memory.has(k)){const v=memory.get(k);touch(memory,k,v,MEM_LIMIT);if(disk.has(k))touch(disk,k,v,DISK_LIMIT);return {data:v,source:'memory'};}
  if(disk.has(k)){const v=disk.get(k);touch(disk,k,v,DISK_LIMIT);touch(memory,k,v,MEM_LIMIT);return {data:v,source:'disk'};}
  return null;
 }
 async function put(k,v){if(!valid(k,v))return;touch(memory,k,v,MEM_LIMIT);if(!diskReady||Buffer.byteLength(JSON.stringify(v))>ENTRY_LIMIT)return;touch(disk,k,v,DISK_LIMIT);await flush();}
 async function clear(){memory.clear();disk.clear();bytes=0;if(!diskReady)return;try{await fs.unlink(filename);error=false;}catch(e){if(e.code!=='ENOENT'){error=true;throw e;}}}
 function stats(){return {memoryEntries:memory.size,memoryLimit:MEM_LIMIT,diskEntries:disk.size,diskLimit:DISK_LIMIT,diskBytes:bytes,diskByteLimit:BYTE_LIMIT,diskReady:diskReady&&!error};}
 return {load,get,put,clear,stats};
}

export const info={id:'purrmap-engine',name:'PurrMap Engine',description:'Local terrain, city, dwelling and deterministic art profiles; no AI or external requests.'};
const digest=s=>createHash('sha256').update(s).digest('hex');
const cache=isMainThread?makeCacheStore(fs,join(homedir(),'.cache','purrmap-engine',digest(process.cwd()).slice(0,24)+'.json')):null;
let job=null,pending=null,stopped=false,clearing=false;
const metrics={memoryHits:0,diskHits:0,generated:0,failures:0,shared:0,lastMs:null};
if(!isMainThread){const {kind,seed,family,count,wet,history,budget,coast}=workerData;parentPort.postMessage(selectGeometry(kind,seed,family,count,wet,history,budget,coast));}
export async function init(router){
 stopped=false;await cache.load();
 const sameOrigin=req=>req.get('sec-fetch-site')!=='cross-site';
 const status=()=>({version:'0.9.0',protocol:1,features:['relief','terrain-v2','heightfield-v1','coast-v1','hydrology','vegetation','city-v1','voronoi','house-v1','organic-growth','danqing-art-v1','candidate-ranking-v1','persistent-cache-v1','single-flight'],active:!!pending||clearing,...cache.stats(),...metrics});
 router.get('/status',(req,res)=>{if(!sameOrigin(req))return res.status(403).json({error:'same-origin only'});res.set('Cache-Control','no-store');return res.json(status());});
 router.post('/cache/clear',async(req,res)=>{
  // Custom header and same-origin checks complement SillyTavern's own CSRF middleware.
  if(!sameOrigin(req)||req.get('x-purrmap-action')!=='clear-cache')return res.status(403).json({error:'same-origin only'});
  if(pending||clearing||stopped)return res.status(409).json({error:'engine busy'});
  clearing=true;try{await cache.clear();}catch{return res.status(503).json({error:'cache clear failed'});}finally{clearing=false;}return res.json(status());
 });
 const handle=kind=>async(req,res)=>{
  // Do not accept arbitrary file paths, source text, or cross-site requests.
  if(req.get('sec-fetch-site')==='cross-site')return res.status(403).json({error:'same-origin only'});
  const seed=req.query.seed,family=Number(req.query.family);
  if(typeof seed!=='string'||!/^[a-zA-Z0-9:_-]{1,80}$/.test(seed)||typeof req.query.family!=='string'||! /^[0-5]$/.test(req.query.family)||!Number.isInteger(family))return res.status(400).json({error:'invalid seed or family'});
  if(req.query.wet!==undefined&&req.query.wet!=='0'&&req.query.wet!=='1')return res.status(400).json({error:'invalid wet flag'});
  const count=kind!=='world'?Number(req.query.count):0;
  if(kind!=='world'&&(typeof req.query.count!=='string'||!/^\d{1,3}$/.test(req.query.count)||count<1||count>200))return res.status(400).json({error:'invalid place count'});
  const rawHistory=req.query.history,rawBudget=req.query.budget;
  if(rawHistory!==undefined&&(typeof rawHistory!=='string'||!/^[a-f0-9]{32}(,[a-f0-9]{32}){0,5}$/.test(rawHistory)))return res.status(400).json({error:'invalid fingerprints'});
  if(rawBudget!==undefined&&(typeof rawBudget!=='string'||!/^[1-3]$/.test(rawBudget)))return res.status(400).json({error:'invalid candidate budget'});
  const history=rawHistory?rawHistory.split(','):[],budget=rawBudget?Number(rawBudget):1;
  const coast=req.query.coast??'inland';if(typeof coast!=='string'||!['inland','east','west','north','south','islands'].includes(coast))return res.status(400).json({error:'invalid coast mode'});
  const wet=req.query.wet==='1',k=digest(JSON.stringify([CACHE_REV,kind,seed,family,kind==='world'?Number(wet):count,budget,history,kind==='world'?coast:'inland']));
  res.set('Cache-Control','no-store');
  if(stopped||clearing)return res.status(503).json({error:'engine busy'});
  const hit=cache.get(k);
  if(hit){metrics[hit.source==='memory'?'memoryHits':'diskHits']++;res.set('X-PurrMap-Cache',hit.source);return res.json(hit.data);}
  if(pending){
   if(pending.key!==k){res.set('Retry-After','1');return res.status(503).json({error:'engine busy'});}
   metrics.shared++;
   try{const result=await pending.promise;res.set('X-PurrMap-Cache','shared');return res.json(result);}catch{return res.status(503).json({error:'terrain unavailable'});}
  }
  const started=Date.now(),task={key:k,promise:null};pending=task;
  task.promise=(async()=>{
   let worker;
   try{
    worker=new Worker(new URL(import.meta.url),{workerData:{seed,family,wet,kind,count,history,budget,coast:kind==='world'?coast:'inland'},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});job=worker;
    const result=await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(new Error('terrain timeout')),7000);
     worker.once('message',v=>{clearTimeout(timer);resolve(v);});
     worker.once('error',e=>{clearTimeout(timer);reject(e);});
     worker.once('exit',()=>{clearTimeout(timer);reject(new Error('worker exited'));});
    });
    if(stopped)throw Error('engine stopped');
    metrics.generated++;metrics.lastMs=Date.now()-started;
    await cache.put(k,result);return result;
   }catch(e){metrics.failures++;console.warn('[PurrMap Engine]',e.message);throw e;}
   finally{if(worker)await worker.terminate().catch(()=>{});if(job===worker)job=null;if(pending===task)pending=null;}
  })();
  try{const result=await task.promise;res.set('X-PurrMap-Cache','generated');return res.json(result);}
  catch{if(!res.headersSent)return res.status(503).json({error:'terrain unavailable'});}
 };
 router.get('/relief',handle('world'));router.get('/city',handle('city'));router.get('/house',handle('house'));
 console.log('[PurrMap Engine] local terrain and city ready');
}
export async function exit(){stopped=true;if(job)await job.terminate().catch(()=>{});if(pending?.promise)await pending.promise.catch(()=>{});}
