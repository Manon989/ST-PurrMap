// Bounded, branch-aware checkpoints. Original map data stays in purrmap_v02.
export const clone=x=>JSON.parse(JSON.stringify(x));
export function prefixes(chat){let a=2166136261,b=0x9e3779b9;const out=['0'];for(const m of chat||[]){const s=JSON.stringify([m?.is_user,m?.is_system,m?.name,m?.send_date,m?.swipe_id,m?.mes]);for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519);}a=Math.imul(a^255,16777619);b=Math.imul(b^255,2246822519);out.push((a>>>0).toString(36)+'-'+(b>>>0).toString(36));}return out;}
export function stamp(p){return {n:p.length-1,h:p.at(-1)};}
export function same(a,b){return !!a&&!!b&&a.n===b.n&&a.h===b.h;}
export function compatible(s,p){return !!s&&p[s.n]===s.h;}
export function reconcile(j,p,current){if(!j?.items?.length)return {journal:{items:[],base:clone(current??null)},state:current??null,changed:false};let i=j.items.length-1;while(i>=0&&!compatible(j.items[i].stamp,p))i--;if(i===j.items.length-1)return {journal:j,state:current,changed:false};return {journal:{...j,items:j.items.slice(0,i+1)},state:clone(i>=0?j.items[i].state:j.base??null),changed:true};}
export function checkpoint(j,s,state,previous){let next=clone(j||{base:previous??null,items:[]});if(same(next.items.at(-1)?.stamp,s))next.items.pop();next.items.push({stamp:s,state:clone(state)});while(next.items.length>20||JSON.stringify(next).length>1500000){if(next.items.length<=1)break;next.items.shift();}return next;}
export function worldPath(data){let w=data?.stat_data?.世界??data?.世界; if(!w||typeof w!=='object')return null;let fields=['国家','地区','城市','建筑','房间'];let path=fields.map(k=>typeof w[k]==='string'?w[k].trim().slice(0,100):'');return path.some(Boolean)?{path,date:[w.纪年,w.日期,w.时辰].filter(x=>typeof x==='string'&&x.trim()).join(' ').slice(0,100)}:null;}

// Read-only history for the active branch. The unstamped base is deliberately
// excluded: its exact story time is unknown. Never synthesize missing versions.
export function historyIndex(j,p){
 return (j?.items||[]).filter(e=>e?.state?.version===2&&compatible(e.stamp,p)).slice(-20).map(e=>{
  const maps=Object.values(e.state.maps||{}),nodes=maps.flatMap(m=>m.nodes||[]);
  const pos=e.state.position,m=e.state.maps?.[pos?.map],n=m?.nodes?.find(n=>n.id===pos?.node);
  return {stamp:{...e.stamp},maps:maps.length,places:nodes.length,roads:maps.reduce((a,m)=>a+(m.roads||[]).length,0),changed:nodes.filter(n=>(n.condition&&n.condition!=='normal')||(n.access&&n.access!=='open')).length,visits:(e.state.history||[]).length,location:n?m.name+' / '+n.n:null};
 });
}
export function historySnapshot(j,p,wanted){
 if(!wanted||!compatible(wanted,p))return null;
 const e=(j?.items||[]).slice(-20).find(e=>same(e.stamp,wanted)&&e.state?.version===2);
 return e?clone(e.state):null;
}

// Explicit collections never participate in automatic branch reconciliation.
export const ARCHIVE_LIMIT=40, ARCHIVE_SIZE=2000000;
export function snapshotDigest(state){
 const s=JSON.stringify(state);let a=2166136261,b=0x9e3779b9;
 for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519);}
 return s.length+'-'+(a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
function archiveItems(raw){
 return Array.isArray(raw?.items)?raw.items.filter(e=>e&&typeof e.id==='string'&&e.state?.version===2&&e.stamp&&Number.isInteger(e.stamp.n)&&typeof e.stamp.h==='string'): [];
}
function archiveText(x,max,required=false){
 if(typeof x!=='string'||x.trim().length>max||required&&!x.trim())throw Error('收藏名称或纪年格式无效');
 return x.trim();
}
export function archiveIndex(raw,p){
 const items=archiveItems(raw);
 return {limit:ARCHIVE_LIMIT,used:JSON.stringify(raw||{items:[]}).length,sizeLimit:ARCHIVE_SIZE,items:items.map(e=>{
  const maps=Object.values(e.state.maps||{}),nodes=maps.flatMap(m=>m.nodes||[]),pos=e.state.position,m=e.state.maps?.[pos?.map],n=m?.nodes?.find(n=>n.id===pos?.node);
  return {id:e.id,title:e.title,era:e.era,date:e.date,note:e.note,created:e.created,stamp:{...e.stamp},compatible:compatible(e.stamp,p),maps:maps.length,places:nodes.length,roads:maps.reduce((a,m)=>a+(m.roads||[]).length,0),changed:nodes.filter(n=>(n.condition&&n.condition!=='normal')||(n.access&&n.access!=='open')).length,visits:(e.state.history||[]).length,location:n?m.name+' / '+n.n:null};
 })};
}
export function archiveRead(raw,id){
 const e=archiveItems(raw).find(e=>e.id===id);return e?clone(e):null;
}
export function archiveChange(raw,action,payload,j,p,created){
 const next=clone(raw||{version:1,items:[]});
 if(next.version!==1||!Array.isArray(next.items)||archiveItems(next).length!==next.items.length)throw Error('收藏档案格式无效，请先备份');
 if(action==='add'){
  if(next.items.length>=ARCHIVE_LIMIT)throw Error('收藏数量已满，请先导出并手动移除收藏');
  const state=historySnapshot(j,p,payload.wanted);
  if(!state||snapshotDigest(state)!==payload.digest)throw Error('源历史版本已更新或不存在，请重新读取');
  const title=archiveText(payload.title,80,true),era=archiveText(payload.era,60),date=archiveText(payload.date,100),note=archiveText(payload.note,500);
  const base='c-'+payload.wanted.n+'-'+snapshotDigest(state);let id=base,i=1;while(next.items.some(e=>e.id===id))id=base+'-'+i++;
  next.items.push({id,title,era,date,note,created,stamp:{...payload.wanted},state});
 }else{
  const e=next.items.find(e=>e.id===payload.archiveId);if(!e)throw Error('收藏不存在');
  if(action==='remove')next.items=next.items.filter(x=>x!==e);
  else if(action==='edit'){e.title=archiveText(payload.title,80,true);e.era=archiveText(payload.era,60);e.date=archiveText(payload.date,100);e.note=archiveText(payload.note,500);}
  else throw Error('未知收藏操作');
 }
 if(action!=='remove'&&JSON.stringify(next).length>ARCHIVE_SIZE)throw Error('收藏容量已满，请先导出并手动移除收藏');
 return next;
}
