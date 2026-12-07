import {choosePreview} from './bridge.js';
import {prefixes,stamp,same,reconcile,checkpoint,worldPath,clone,historyIndex,historySnapshot,snapshotDigest,archiveIndex,archiveRead,archiveChange} from './timeline.js';
// ST-PurrMap 0.5 — isolated map panel, chat-specific metadata.
const KEY='purrmap_v02';
const url=new URL('./map.html?embedded=1',import.meta.url).href;
let panel=null,frame=null,openedChat=null,ready=false,visible=false,timer=null,writing=false,queued=false,autoReply=false,rev=null,lastReply=null;
const J='purrmap_timeline_v04',ARCHIVE='purrmap_chronicle_v01';
const post=(data)=>{if(frame&&ready)frame.contentWindow.postMessage(data,location.origin)};
function getLocation(c){try{const id=c.chat.length-1;if(id<0)return null;let data=globalThis.Mvu?.getMvuData?.({type:'message',message_id:id});return worldPath(data);}catch{return null;}}
async function sync(reply=false){if(writing){queued=true;autoReply||=reply;return;}const c=ctx(),key=chatKey(c);if(!key||!c?.chatMetadata)return;const p=prefixes(c.chat),now=stamp(p),r=reconcile(c.chatMetadata[J],p,c.chatMetadata[KEY]);if(r.changed){c.chatMetadata[J]=r.journal;c.chatMetadata[KEY]=r.state;writing=true;try{await c.saveMetadata?.();}catch(e){console.warn('[PurrMap] rollback save',e)}finally{writing=false;}if(chatKey(ctx())!==key)return;}const changed=!same(rev,now);rev=now;if(frame&&openedChat===key&&ready){if(r.changed)post({type:'purrmap:load',state:r.state,stamp:now,rollback:true});else if(changed)post({type:'purrmap:revision',stamp:now});post({type:'purrmap:mvu',location:getLocation(c),stamp:now});if(reply&&!same(lastReply,now)){lastReply=now;post({type:'purrmap:new-reply'});}}notifyPreview();if(queued){queued=false;const a=autoReply;autoReply=false;schedule(a);}}
function schedule(reply=false){autoReply||=reply;clearTimeout(timer);timer=setTimeout(()=>{let a=autoReply;autoReply=false;sync(a).catch(console.warn)},700);}
const ctx=()=>globalThis.SillyTavern?.getContext?.();
let modelSession={url:'',key:''};
function currentPlayer(c){const n=c?.name1||[...(Array.isArray(c?.chat)?c.chat:[])].reverse().find(m=>m?.is_user&&typeof m.name==='string')?.name;return typeof n==='string'?n.trim().slice(0,100):'';}
function postModelContext(c){post({type:'purrmap:model-context',player:currentPlayer(c),url:modelSession.url,key:modelSession.key});}
function chatKey(c){const id=c?.chatId??c?.getCurrentChatId?.();if(id==null||id==='')return null;const who=c.groupId!=null?'group:'+c.groupId:'char:'+(c.characters?.[c.characterId]?.avatar??c.characterId);return who+'|'+id;}
function fitPanel(){
 if(!panel||!visible)return;
 const vv=window.visualViewport;
 const w=vv?.width||document.documentElement.clientWidth,h=vv?.height||window.innerHeight;
 panel.style.setProperty('--pm-vw',Math.max(1,w)+'px');
 panel.style.setProperty('--pm-vh',Math.max(1,h)+'px');
 panel.style.setProperty('--pm-x',(vv?.offsetLeft||0)+'px');
 panel.style.setProperty('--pm-y',(vv?.offsetTop||0)+'px');
}
function showPanel(){
 visible=true;fitPanel();
 if(!panel.open){if(typeof panel.showModal==='function'){try{panel.showModal();}catch{panel.setAttribute('open','');}}else panel.setAttribute('open','');}
}
window.addEventListener('resize',fitPanel,{passive:true});
window.visualViewport?.addEventListener('resize',fitPanel,{passive:true});
window.visualViewport?.addEventListener('scroll',fitPanel,{passive:true});
function destroy(){clearTimeout(timer);if(panel?.open&&typeof panel.close==='function')panel.close();panel?.remove();panel=null;frame=null;openedChat=null;ready=false;visible=false;rev=null;lastReply=null;autoReply=false;}
function close(){if(panel){visible=false;if(panel.open&&typeof panel.close==='function')panel.close();else panel.removeAttribute('open');post({type:'purrmap:visibility',visible:false});}}
function open(){const c=ctx(),key=chatKey(c);if(!key||!c.chatMetadata){globalThis.toastr?.warning('请先打开一个聊天存档');return;}if(panel&&openedChat===key){if(visible)close();else{showPanel();post({type:'purrmap:visibility',visible:true});schedule();}return;}if(panel)destroy();openedChat=key;visible=true;panel=document.createElement('dialog');panel.id='purrmap-overlay';panel.setAttribute('aria-label','丹青舆图');panel.addEventListener('cancel',e=>{e.preventDefault();close();});const shell=document.createElement('div');shell.className='purrmap-shell';const bar=document.createElement('div');bar.className='purrmap-bar';const label=document.createElement('span');label.textContent='丹青舆图 · PurrMap';const button=document.createElement('button');button.textContent='关闭 ×';button.type='button';button.autofocus=true;button.onclick=close;bar.append(label,button);frame=document.createElement('iframe');frame.title='丹青舆图';frame.src=url;shell.append(bar,frame);panel.append(shell);panel.addEventListener('click',e=>{if(e.target===panel)close()});document.body.append(panel);showPanel();}
window.addEventListener('message',async e=>{if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;const c=ctx();if(!openedChat||chatKey(c)!==openedChat){destroy();return;}const current=frame,key=openedChat;if(e.data?.type==='purrmap:model-key'){const d=e.data;if(typeof d.url==='string'&&d.url.length<=2048&&typeof d.key==='string'&&d.key.length<=8192)modelSession={url:d.url,key:d.key};return;}if(e.data?.type==='purrmap:ready'){ready=true;await sync();if(frame!==current)return;postModelContext(c);post({type:'purrmap:load',state:c.chatMetadata[KEY]??null,stamp:stamp(prefixes(c.chat))});post({type:'purrmap:mvu',location:getLocation(c),stamp:stamp(prefixes(c.chat))});if(focusRequest?.key===key){post({type:'purrmap:focus-map',map:focusRequest.id});focusRequest=null;}}else if(e.data?.type==='purrmap:save'){try{const data=e.data.state,now=stamp(prefixes(c.chat));if(writing||!same(e.data.stamp,now))throw Error('聊天已变更或正在保存，请重试');if(!data||data.version!==2||JSON.stringify(data).length>2e6)throw Error('Invalid map');if(typeof c.saveMetadata!=='function')throw Error('Metadata API unavailable');const old=c.chatMetadata[KEY],oldJ=c.chatMetadata[J];const r=reconcile(oldJ,prefixes(c.chat),old);if(r.changed)throw Error('剧情需要先回溯');const nextJ=checkpoint(r.journal,now,data,old);if(JSON.stringify(nextJ).length>3500000)throw Error('地图过大，请先汇出');writing=true;c.chatMetadata[KEY]=clone(data);c.chatMetadata[J]=nextJ;try{await c.saveMetadata();}catch(err){c.chatMetadata[KEY]=old;c.chatMetadata[J]=oldJ;throw err;}finally{writing=false;}if(frame===current&&chatKey(ctx())===key)post({type:'purrmap:saved',ok:true,requestId:e.data.requestId,stamp:now});notifyPreview();}catch(err){console.error('[PurrMap] save',err);if(frame===current)post({type:'purrmap:saved',ok:false,error:err.message,requestId:e.data.requestId});}finally{if(queued){queued=false;const a=autoReply;autoReply=false;schedule(a);}}}});
function init(){const c=ctx(),events=c?.eventTypes??c?.event_types;if(c?.eventSource){if(events?.CHAT_CHANGED)c.eventSource.on(events.CHAT_CHANGED,()=>{destroy();focusRequest=null;notifyPreview();schedule();});for(const name of ['MESSAGE_RECEIVED','MESSAGE_SWIPED','MESSAGE_DELETED','MESSAGE_EDITED','GENERATION_ENDED'])if(events?.[name])c.eventSource.on(events[name],()=>schedule(name==='MESSAGE_RECEIVED'));c.eventSource.on('mag_variable_update_ended',()=>schedule());}schedule();const mount=()=>{if(document.getElementById('purrmap-menu'))return;const menu=document.querySelector('#extensionsMenu');if(!menu)return;const item=document.createElement('div');item.id='purrmap-menu';item.className='list-group-item flex-container flexGap5 interactable';item.setAttribute('role','button');item.tabIndex=0;const icon=document.createElement('i');icon.className='fa-solid fa-map';const label=document.createElement('span');label.textContent='丹青舆图';item.append(icon,label);item.addEventListener('click',open);item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});menu.append(item);};mount();if(!document.getElementById('purrmap-menu')){let count=0;const t=setInterval(()=>{mount();if(document.getElementById('purrmap-menu')||++count>30)clearInterval(t);},500);}document.addEventListener('keydown',e=>{if(e.key==='Escape'&&visible)close()});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();

// AI calls and source collection through the current SillyTavern context.
// Read-only card bridge. Accessible only to same-origin status-bar frames.
let focusRequest=null;
function previewSnapshot(expected,mode,house=''){
 const c=ctx(),key=chatKey(c);if(!key||expected!==key||!c?.chatMetadata)return null;
 const r=reconcile(c.chatMetadata[J],prefixes(c.chat),c.chatMetadata[KEY]);const state=r.state;
 const loc=getLocation(c);const id=choosePreview(state,mode,house,loc?.path||[]);
 return {state:id?clone(state):null,map:id,location:loc};
}
function showMap(mode='world',house=''){
 const c=ctx(),key=chatKey(c);if(!key)return false;
 const data=previewSnapshot(key,mode,house);const id=data?.map;
 if(!panel||openedChat!==key||!visible)open();
 if(id){if(ready)post({type:'purrmap:focus-map',map:id});else focusRequest={key,id};}
 return !!panel;
}
Object.defineProperty(window,'PurrMapBridge',{configurable:true,value:Object.freeze({version:'0.6.1',chatKey:()=>chatKey(ctx()),previewUrl(mode,house=''){
 const key=chatKey(ctx());if(!key||!['world','house'].includes(mode))return null;
 const u=new URL('./map.html',import.meta.url);u.searchParams.set('preview',mode);u.hash=new URLSearchParams({chat:key,house:String(house).slice(0,100)}).toString();return u.href;
},snapshot:previewSnapshot,open:showMap})});
function notifyPreview(){window.dispatchEvent(new Event('purrmap:preview-update'));}
function neutralizeTemplate(s){return String(s??'').replace(/<%[\s\S]*?%>/g,' [模板已省略] ').replace(/<%/g,'＜％').replace(/%>/g,'％＞');}
// Cheap local hints only. Never use them as proof of a story event.
function geographyHints(rows){
 const reasons=new Set(),patterns=[
 ['出行与移动',/抵达|抵達|到达|到達|到访|到訪|来到|來到|前往|赶往|趕往|踏入|走进|走進|进入|進入|离开|離開|返回|回到|搬进|搬進|迁往|遷往|穿过|穿過|经过|經過|途经|途經|下榻|入住|登上|下楼|下樓|上楼|上樓|出城|入城|进城|進城|出发|出發|启程|啟程|乘船|乘车|乘車|\b(?:arriv(?:e|ed|es)|enter(?:ed|s)?|depart(?:ed|s)?|travel(?:led|ed|s)?|move[d]? to|went to|walked into|returned to|checked in)\b/i],
 ['空间与地理描述',/(?:新建|新开|新開|另有|附近有|旁边有|旁邊有|坐落|位于|位於|毗邻|毗鄰|通往|相连|相連|隔着|隔著|对岸|對岸|以北|以南|以东|以東|以西|东边|東邊|西边|西邊|北边|北邊|南边|南邊|地下[一二三四五六七八九十0-9]+层|地下[一二三四五六七八九十0-9]+層|[一二三四五六七八九十0-9]+[楼樓层層](?:的|客房|卧室|臥室|大厅|大廳|书房|書房)|\b(?:located in|next to|north of|south of|east of|west of|across from|leads to|new building|new room|basement|[1-9]\d?F)\b)/i],
 ['建筑与地貌变化',/倒塌|坍塌|焚毁|焚毀|烧毁|燒毀|毁坏|毀壞|废墟|廢墟|重建|修缮|修繕|翻修|扩建|擴建|拆除|封路|封锁|封鎖|改道|决堤|決堤|淹没|淹沒|地震|火灾|火災|\b(?:collapsed|destroyed|burned down|burnt down|rebuilt|renovated|demolished|flooded|road closed)\b/i]
 ];
 let chars=0;for(const row of rows){const v=String(row||'');chars+=v.length;for(const [name,re] of patterns)if(re.test(v))reasons.add(name);}
 return {reasons:[...reasons],chars,rows:rows.length};
}
function selectRecent(rows,budget){const out=[];let length=0,complete=true;for(let i=rows.length-1;i>=0;i--){const row=String(rows[i]),remaining=budget-length;if(row.length+2>remaining){complete=false;if(!out.length&&remaining>100)out.unshift(row.slice(0,Math.floor(remaining*.25))+'\n[本条正文中段省略]\n'+row.slice(-Math.max(1,Math.floor(remaining*.75)-20)));break;}out.unshift(row);length+=row.length+2;}return {text:out.join('\n\n'),complete};}
let aiRunning=false;
window.addEventListener('message',async e=>{
 if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;
 const data=e.data;if(!['purrmap:collect','purrmap:generate','purrmap:history-index','purrmap:history-read','purrmap:archive-index','purrmap:archive-read','purrmap:archive-change'].includes(data?.type))return;
 const c=ctx(),key=openedChat,current=frame;if(!key||chatKey(c)!==key)return;
 const reply=(ok,value)=>{if(frame===current&&openedChat===key&&chatKey(ctx())===key)current.contentWindow.postMessage({type:'purrmap:ai-result',id:data.id,ok,...(ok?{value}:{error:String(value)})},location.origin);};
 try{
 if(['purrmap:archive-index','purrmap:archive-read','purrmap:archive-change'].includes(data.type)){
  if(writing)throw Error('地图正在保存，请重新打开历史');
  const p=prefixes(c.chat),now=stamp(p);if(!same(data.stamp,now))throw Error('剧情版本已变化，请重新打开历史');
  const raw=c.chatMetadata[ARCHIVE];
  if(data.type==='purrmap:archive-index'){reply(true,{stamp:now,...archiveIndex(raw,p)});return;}
  if(data.type==='purrmap:archive-read'){const e=archiveRead(raw,data.archiveId);if(!e)throw Error('收藏不存在');reply(true,{stamp:now,selected:e.stamp,archiveId:e.id,state:e.state,digest:snapshotDigest(e.state)});return;}
  if(typeof c.saveMetadata!=='function')throw Error('Metadata API unavailable');
  const next=archiveChange(raw,data.action,data,c.chatMetadata[J],p,new Date().toISOString());
  writing=true;c.chatMetadata[ARCHIVE]=next;
  try{await c.saveMetadata();}catch(err){if(raw===undefined)delete c.chatMetadata[ARCHIVE];else c.chatMetadata[ARCHIVE]=raw;throw err;}finally{writing=false;if(queued){queued=false;const a=autoReply;autoReply=false;schedule(a);}}
  reply(true,{stamp:now,...archiveIndex(next,p)});return;
 }
 if(data.type==='purrmap:history-index'||data.type==='purrmap:history-read'){
  if(writing)throw Error('地图正在保存，请重新打开历史');
  const p=prefixes(c.chat),now=stamp(p);if(!same(data.stamp,now))throw Error('剧情版本已变化，请重新打开历史');
  const j=c.chatMetadata[J];
  if(data.type==='purrmap:history-index'){reply(true,{stamp:now,items:historyIndex(j,p)});return;}
  const snapshot=historySnapshot(j,p,data.wanted);if(!snapshot)throw Error('该历史检查点已经不存在或不属于当前剧情分支');
  reply(true,{stamp:now,selected:data.wanted,state:snapshot,digest:snapshotDigest(snapshot)});return;
 }
 if(data.type==='purrmap:collect'){
  const full=data.budget==='full',count=Math.max(1,Math.min(200,Math.floor(Number(data.count)||20))),chat=Array.isArray(c.chat)?c.chat:[];
  const currentPrefixes=prefixes(chat);const since=data.since;const incremental=since&&Number.isInteger(since.n)&&since.n>=0&&currentPrefixes[since.n]===since.h;const eligible=chat.map((m,i)=>({m,i})).filter(({m,i})=>!m.is_system&&typeof m.mes==='string'&&m.mes.trim()&&(!incremental||i>=since.n));const recent=eligible.slice(-count);
  const selected=selectRecent(recent.map(({m,i})=>`[楼层 ${i}｜${m.is_user?'玩家':'角色'}｜${m.name||''}]\n${neutralizeTemplate(m.mes)}`),full?32000:10000);const messages=selected.text;
  let parts=[],notes=[(full?'详细':'轻量')+'扫描：最多 '+recent.length+' 条正文'];if(!selected.complete||incremental&&eligible.length>recent.length)notes.push('有正文超出本次范围，保留原增量检查点');
  if(data.lore){let char=c.characters?.[c.characterId],d=char?.data||char||{};let info=[d.name,d.description,d.personality,d.scenario].filter(x=>typeof x==='string').join('\n');if(info)parts.push('【角色卡】\n'+neutralizeTemplate(info).slice(0,full?5000:1200));let entries=[],world=d.extensions?.world||char?.data?.extensions?.world;
  if(world&&typeof c.loadWorldInfo==='function'){try{let book=await c.loadWorldInfo(world);entries=Object.values(book?.entries||{});notes.push('主世界书：'+world)}catch{notes.push('主世界书读取失败')}}
  if(!entries.length)entries=Array.isArray(d.character_book?.entries)?d.character_book.entries:Object.values(d.character_book?.entries||{});
  let enabled=entries.filter(x=>x&&x.disable!==true&&x.enabled!==false&&typeof x.content==='string');
  let pattern=/地理|地區|地区|城池|城鎮|城镇|地圖|地图|山川|河流|街道|府邸|宅院|房間|房间|地點|地点|國家|国家|疆域|州|縣|县|京城|王都|港口|郡|村落|方位|region|city|location|geography|map|town|room/i;
  const geographicTitle=/地理|地圖|地图|疆域|山河|山川|山脉|山脈|城池|州府|行政区|行政區|地志|舆图|輿圖|地貌|地點|地点|世界观|世界觀|geography|atlas|world.?map|location/i;const sorted=enabled.map((x,i)=>{const title=[x.comment,x.name,...(Array.isArray(x.key)?x.key:[]),...(Array.isArray(x.keys)?x.keys:[])].join(' ');const hits=(neutralizeTemplate(x.content).match(new RegExp(pattern.source,'gi'))||[]).length;return {x,i,priority:geographicTitle.test(title)?3:pattern.test(title)?2:hits>=3?1:0};}).sort((a,b)=>b.priority-a.priority||a.i-b.i);
  let lore='',included=0;const loreLimit=full?10000:4000;for(const {x,priority} of sorted){if(!full&&!priority)continue;const title='\n【'+(x.comment||x.name||'世界书条目')+'】\n',body=neutralizeTemplate(x.content),remaining=loreLimit-lore.length-title.length;if(remaining<180)continue;const limit=Math.min(remaining,full?(priority===3?6000:3500):(priority===3?2800:1200));let excerpt=body;if(body.length>limit){const lines=body.split(/\n|(?<=[。；;])/);const ranked=lines.map((line,i)=>({line,i,score:pattern.test(line)?2:0})).sort((a,b)=>b.score-a.score||a.i-b.i);const chosen=[];let used=0;for(const row of ranked){if(!row.line.trim())continue;const v=row.line.slice(0,Math.max(0,limit-used-24));if(!v)break;chosen.push({...row,line:v});used+=v.length+1;if(used>=limit-30)break;}excerpt=chosen.sort((a,b)=>a.i-b.i).map(x=>x.line).join('\n').slice(0,limit-12)+'\n[资料节录]';}lore+=title+excerpt;included++;}if(lore)parts.push('【世界书（地理相关優先，限量）】'+lore);notes.push('世界书 '+included+'/'+enabled.length+' 条');}
  const player=currentPlayer(c);if(player)parts.unshift('【当前玩家身份】\n'+neutralizeTemplate(player));parts.push('【近期剧情（最后发生的正文優先判定位置）】\n'+messages);reply(true,{player,text:parts.join('\n\n'),note:notes.join('；'),stamp:stamp(currentPrefixes),empty:recent.length===0,complete:selected.complete&&(!incremental||eligible.length<=recent.length),coverageComplete:selected.complete&&eligible.length<=recent.length,hints:geographyHints(recent.map(({m})=>neutralizeTemplate(m.mes))),checkpointValid:!!incremental,sourceCount:eligible.length,scanLimit:count,sourceLimit:full?32000:10000});
 }else{
  if(aiRunning)throw Error('已有地理解析请求在执行');if(typeof c.generateRaw!=='function')throw Error('此酒馆版本不支援 generateRaw，请改用独立 API');if(typeof data.prompt!=='string'||data.prompt.length>350000||typeof data.system!=='string'||data.system.length>16000)throw Error('请求资料过長');
  aiRunning=true;try{const result=await c.generateRaw({prompt:neutralizeTemplate(data.prompt),systemPrompt:neutralizeTemplate(data.system)});if(typeof result!=='string')throw Error('酒馆未返回文字');reply(true,result);}finally{aiRunning=false;}
 }
 }catch(err){reply(false,err.message||err);}
});
