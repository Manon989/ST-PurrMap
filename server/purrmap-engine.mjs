import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
function relief(seed,family){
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
 return {version:1,contours,hatches:hatches.slice(0,320)};
}

export const info={id:'purrmap-engine',name:'PurrMap Engine',description:'Local procedural relief; no AI or external requests.'};
const cache=new Map();let job=null;let stopped=false;
if(!isMainThread){parentPort.postMessage(relief(workerData.seed,workerData.family));}
export async function init(router){
 stopped=false;
 router.get('/status',(_req,res)=>res.json({version:'0.1.0',protocol:1,features:['relief'],active:!!job}));
 router.get('/relief',async(req,res)=>{
  // Do not accept arbitrary file paths, source text, or cross-site requests.
  if(req.get('sec-fetch-site')==='cross-site')return res.status(403).json({error:'same-origin only'});
  const seed=req.query.seed,family=Number(req.query.family);
  if(typeof seed!=='string'||!/^[a-zA-Z0-9:_-]{1,80}$/.test(seed)||typeof req.query.family!=='string'||! /^[0-5]$/.test(req.query.family)||!Number.isInteger(family))return res.status(400).json({error:'invalid seed or family'});
  const k=seed+':'+family;
  if(cache.has(k)){const v=cache.get(k);cache.delete(k);cache.set(k,v);return res.json(v);}
  if(job||stopped)return res.status(503).json({error:'engine busy'});
  try{
   const worker=new Worker(new URL(import.meta.url),{workerData:{seed,family},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});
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
 });
 console.log('[PurrMap Engine] local relief ready');
}
export async function exit(){stopped=true;cache.clear();if(job)await job.terminate().catch(()=>{});}
