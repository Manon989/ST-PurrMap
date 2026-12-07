import {choosePreview} from './bridge.js';
import {prefixes,stamp,same,reconcile,checkpoint,worldPath,clone} from './timeline.js';
// ST-PurrMap 0.5 — isolated map panel, chat-specific metadata.
const KEY='purrmap_v02';
const url=new URL('./map.html?embedded=1',import.meta.url).href;
let panel=null,frame=null,openedChat=null,ready=false,visible=false,timer=null,writing=false,queued=false,autoReply=false,rev=null,lastReply=null;
const J='purrmap_timeline_v04';
const post=(data)=>{if(frame&&ready)frame.contentWindow.postMessage(data,location.origin)};
function getLocation(c){try{const id=c.chat.length-1;if(id<0)return null;let data=globalThis.Mvu?.getMvuData?.({type:'message',message_id:id});return worldPath(data);}catch{return null;}}
async function sync(reply=false){if(writing){queued=true;autoReply||=reply;return;}const c=ctx(),key=chatKey(c);if(!key||!c?.chatMetadata)return;const p=prefixes(c.chat),now=stamp(p),r=reconcile(c.chatMetadata[J],p,c.chatMetadata[KEY]);if(r.changed){c.chatMetadata[J]=r.journal;c.chatMetadata[KEY]=r.state;writing=true;try{await c.saveMetadata?.();}catch(e){console.warn('[PurrMap] rollback save',e)}finally{writing=false;}if(chatKey(ctx())!==key)return;}const changed=!same(rev,now);rev=now;if(frame&&openedChat===key&&ready){if(r.changed)post({type:'purrmap:load',state:r.state,stamp:now,rollback:true});else if(changed)post({type:'purrmap:revision',stamp:now});post({type:'purrmap:mvu',location:getLocation(c),stamp:now});if(reply&&!same(lastReply,now)){lastReply=now;post({type:'purrmap:new-reply'});}}notifyPreview();if(queued){queued=false;const a=autoReply;autoReply=false;schedule(a);}}
function schedule(reply=false){autoReply||=reply;clearTimeout(timer);timer=setTimeout(()=>{let a=autoReply;autoReply=false;sync(a).catch(console.warn)},700);}
const ctx=()=>globalThis.SillyTavern?.getContext?.();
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
window.addEventListener('message',async e=>{if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;const c=ctx();if(!openedChat||chatKey(c)!==openedChat){destroy();return;}const current=frame,key=openedChat;if(e.data?.type==='purrmap:ready'){ready=true;await sync();if(frame!==current)return;post({type:'purrmap:load',state:c.chatMetadata[KEY]??null,stamp:stamp(prefixes(c.chat))});post({type:'purrmap:mvu',location:getLocation(c),stamp:stamp(prefixes(c.chat))});if(focusRequest?.key===key){post({type:'purrmap:focus-map',map:focusRequest.id});focusRequest=null;}}else if(e.data?.type==='purrmap:save'){try{const data=e.data.state,now=stamp(prefixes(c.chat));if(writing||!same(e.data.stamp,now))throw Error('聊天已变更或正在保存，请重试');if(!data||data.version!==2||JSON.stringify(data).length>2e6)throw Error('Invalid map');if(typeof c.saveMetadata!=='function')throw Error('Metadata API unavailable');const old=c.chatMetadata[KEY],oldJ=c.chatMetadata[J];const r=reconcile(oldJ,prefixes(c.chat),old);if(r.changed)throw Error('剧情需要先回溯');const nextJ=checkpoint(r.journal,now,data,old);if(JSON.stringify(nextJ).length>3500000)throw Error('地图过大，请先汇出');writing=true;c.chatMetadata[KEY]=clone(data);c.chatMetadata[J]=nextJ;try{await c.saveMetadata();}catch(err){c.chatMetadata[KEY]=old;c.chatMetadata[J]=oldJ;throw err;}finally{writing=false;}if(frame===current&&chatKey(ctx())===key)post({type:'purrmap:saved',ok:true});notifyPreview();}catch(err){console.error('[PurrMap] save',err);if(frame===current)post({type:'purrmap:saved',ok:false,error:err.message});}finally{if(queued){queued=false;const a=autoReply;autoReply=false;schedule(a);}}}});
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
Object.defineProperty(window,'PurrMapBridge',{configurable:true,value:Object.freeze({version:'0.5.5',chatKey:()=>chatKey(ctx()),previewUrl(mode,house=''){
 const key=chatKey(ctx());if(!key||!['world','house'].includes(mode))return null;
 const u=new URL('./map.html',import.meta.url);u.searchParams.set('preview',mode);u.hash=new URLSearchParams({chat:key,house:String(house).slice(0,100)}).toString();return u.href;
},snapshot:previewSnapshot,open:showMap})});
function notifyPreview(){window.dispatchEvent(new Event('purrmap:preview-update'));}
function neutralizeTemplate(s){return String(s??'').replace(/<%[\s\S]*?%>/g,' [模板已省略] ').replace(/<%/g,'＜％').replace(/%>/g,'％＞');}
let aiRunning=false;
window.addEventListener('message',async e=>{
 if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;
 const data=e.data;if(!['purrmap:collect','purrmap:generate'].includes(data?.type))return;
 const c=ctx(),key=openedChat,current=frame;if(!key||chatKey(c)!==key)return;
 const reply=(ok,value)=>{if(frame===current&&openedChat===key&&chatKey(ctx())===key)current.contentWindow.postMessage({type:'purrmap:ai-result',id:data.id,ok,...(ok?{value}:{error:String(value)})},location.origin);};
 try{
 if(data.type==='purrmap:collect'){
  const count=Math.max(1,Math.min(200,Math.floor(Number(data.count)||30))),chat=Array.isArray(c.chat)?c.chat:[];
  const currentPrefixes=prefixes(chat);const since=data.since;const incremental=since&&Number.isInteger(since.n)&&since.n>=0&&currentPrefixes[since.n]===since.h;const recent=chat.map((m,i)=>({m,i})).filter(({m,i})=>!m.is_system&&typeof m.mes==='string'&&m.mes.trim()&&(!incremental||i>=since.n)).slice(-count);
  const messages=recent.map(({m,i})=>`[楼层 ${i}｜${m.is_user?'玩家':'角色'}｜${m.name||''}]\n${neutralizeTemplate(m.mes).slice(0,10000)}`).join('\n\n');
  let parts=[],notes=[(incremental?'增量读取 ':'读取 ')+recent.length+' 条正文'];
  if(data.lore){let char=c.characters?.[c.characterId],d=char?.data||char||{};let info=[d.name,d.description,d.personality,d.scenario].filter(x=>typeof x==='string').join('\n');if(info)parts.push('【角色卡】\n'+info.slice(0,12000));let entries=[],world=d.extensions?.world||char?.data?.extensions?.world;
  if(world&&typeof c.loadWorldInfo==='function'){try{let book=await c.loadWorldInfo(world);entries=Object.values(book?.entries||{});notes.push('主世界书：'+world)}catch{notes.push('主世界书读取失败')}}
  if(!entries.length)entries=Array.isArray(d.character_book?.entries)?d.character_book.entries:Object.values(d.character_book?.entries||{});
  let enabled=entries.filter(x=>x&&x.disable!==true&&x.enabled!==false&&typeof x.content==='string');
  let pattern=/地理|地區|地区|城池|城鎮|城镇|地圖|地图|山川|河流|街道|府邸|宅院|房間|房间|地點|地点|國家|国家|疆域|州|縣|县|京城|王都|港口|郡|村落|方位|region|city|location|geography|map|town|room/i;
  const sorted=enabled.map((x,i)=>({x,i,priority:pattern.test([x.comment,x.name,...(Array.isArray(x.key)?x.key:[]),...(Array.isArray(x.keys)?x.keys:[])].join(' '))?1:0})).sort((a,b)=>b.priority-a.priority||a.i-b.i);
  let lore='',included=0;for(const {x} of sorted){const entry='\n【'+(x.comment||x.name||'世界书条目')+'】\n'+neutralizeTemplate(x.content).slice(0,6000);if(lore.length+entry.length>26000)continue;lore+=entry;included++;}if(lore)parts.push('【世界书（地理相关優先，限量）】'+lore);notes.push('世界书 '+included+'/'+enabled.length+' 条');}
  parts.push('【近期剧情（最后发生的正文優先判定位置）】\n'+messages.slice(-60000));reply(true,{text:parts.join('\n\n'),note:notes.join('；'),stamp:stamp(currentPrefixes),empty:recent.length===0});
 }else{
  if(aiRunning)throw Error('已有地理解析请求在执行');if(typeof c.generateRaw!=='function')throw Error('此酒馆版本不支援 generateRaw，请改用独立 API');if(typeof data.prompt!=='string'||data.prompt.length>350000||typeof data.system!=='string'||data.system.length>16000)throw Error('请求资料过長');
  aiRunning=true;try{const result=await c.generateRaw({prompt:neutralizeTemplate(data.prompt),systemPrompt:neutralizeTemplate(data.system)});if(typeof result!=='string')throw Error('酒馆未返回文字');reply(true,result);}finally{aiRunning=false;}
 }
 }catch(err){reply(false,err.message||err);}
});
