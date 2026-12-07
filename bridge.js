// Pure selection for a read-only view of a saved map. Never invent or mutate locations.
const norm=s=>String(s??'').normalize('NFKC').trim();
export function choosePreview(state,mode,house='',path=[]){
 const maps=state?.maps,root=state?.root;if(!maps||!maps[root])return null;
 if(mode==='world')return maps[root].nodes?.length?root:null;
 if(mode!=='house')return null;
 const entries=Object.entries(maps).filter(([id,m])=>m.kind==='house'&&m.nodes?.length);
 const name=norm(house||path[3]);if(!name)return null;
 let matches=entries.filter(([id,m])=>norm(maps[m.parent]?.nodes?.find(n=>n.id===m.parentNode)?.n)===name);
 const city=norm(path[2]||path[1]||path[0]);
 if(matches.length>1&&city){const narrower=matches.filter(([id,m])=>{const p=maps[m.parent];return norm(maps[p?.parent]?.nodes?.find(n=>n.id===p.parentNode)?.n)===city;});if(narrower.length===1)matches=narrower;}
 return matches.length===1?matches[0][0]:null;
}
