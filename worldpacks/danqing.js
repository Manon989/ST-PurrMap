/* PurrMap world pack API 1: local, trusted, bundled procedural art. */
(function(root){
'use strict';
const freezeTypes=Object.freeze({world:Object.freeze(['都城','州城','城镇','地区','山地','港口','村落','水域','其他']),city:Object.freeze(['城区','街市','居所','楼馆','城门','街道','园林','其他']),house:Object.freeze(['室内','户外','通道','其他'])});
const pack=Object.freeze({id:'danqing',api:1,version:'1.11.5',title:'古风 · 丹青',defs:`<defs><pattern id="paper" width="36" height="31" patternUnits="userSpaceOnUse"><rect width="36" height="31" fill="#f0e7cf"/><path d="M2 6l9 1m8 16l7 -1m-5 -17l2 1m-18 17l4 1" stroke="#aa9a78" opacity=".14" stroke-width=".8"/></pattern><pattern id="wood" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#d8c3a0"/><path d="M0 0H18M0 12H18M8 0v12" stroke="#927e61" opacity=".4" stroke-width=".8"/><path d="M2 4h5m4 4h6" stroke="#9f8c6c" opacity=".23"/></pattern><pattern id="tile" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d9d4b9"/><path d="M0 0H16V16" fill="none" stroke="#a9a58b" stroke-width=".7"/></pattern><filter id="shade" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#514b3a" flood-opacity=".22"/></filter><pattern id="pm-hatch-land" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-3 3L3 -3M0 9L9 0M6 12L12 6" stroke="#718064" stroke-width=".55" opacity=".65"/></pattern><pattern id="pm-hatch-water" width="13" height="8" patternUnits="userSpaceOnUse"><path d="M1 3q3 -2 7 0" stroke="#668d85" stroke-width=".7" fill="none"/></pattern></defs>`,levels:Object.freeze({world:'天下',city:'城中',house:'宅院'}),types:freezeTypes,themes:Object.freeze([{id:'qinglv',label:'青绿山水'},{id:'shuimo',label:'素墨'},{id:'qianjiang',label:'浅绛'},{id:'gujin',label:'古金'}].map(Object.freeze)),aliases:Object.freeze({"城鎮":"城镇","地區":"地区","城區":"城区","樓館":"楼馆","城門":"城门","園林":"园林","室內":"室内","戶外":"户外"}),roomRole(n,source='backend'){const text=n.n+' '+n.t;if(source==='local'){if(!/庭|园|園|池|户外|戶外|通道|廊|入口|门|門/.test(text))return 'room';return /庭|园|園|池|户外|戶外/.test(text)?'court':/入口|门|門/.test(n.n)?'gate':'corridor';}return /庭|园|園|池|户外|戶外/.test(text)?'court':/入口|门|門/.test(n.n)?'gate':/通道|廊/.test(text)?'corridor':'room';},hasWater(n){return /水域|港口|海岸|海岛|海島|江河|河流|湖泊|河口|江畔|湖畔|码头|碼頭/.test(n.n+' '+n.t);},
create(api){
const {rng,hash,line,atlasBlob,atlasPolygon,atlasCurve,inkOutline,getQuality}=api;
const tree=(...args)=>paintedTree(...args),mountainMark=(...args)=>paintedMountain(...args);
function artTone(svg,theme='qinglv'){
 if(theme==='qinglv')return svg;
 const memo=new Map(),convert=hex=>{
  if(hex.toLowerCase()==='#a05648')return hex; // current-location cinnabar
  if(memo.has(hex))return memo.get(hex);
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),max=Math.max(...c),min=Math.min(...c),d=max-min,l=(max+min)/2;
  let hue=d?(max===c[0]?((c[1]-c[2])/d+6)%6:max===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4)*60:0;
  const sat=d?d/(1-Math.abs(2*l-1)):0,green=hue>=65&&hue<155,water=hue>=155&&hue<=240;
  let H,S,L=l;
  if(theme==='shuimo'){H=water?175:green?115:40;S=sat*.13+.025;L=Math.max(.12,Math.min(.97,l*.98+.012));}
  else if(theme==='qianjiang'){H=water?182:green?75:25;S=sat*.62+.045;L=Math.max(.1,Math.min(.97,l*.97+.025));}
  else{H=water?168:green?72:39;S=sat*.84+.055;L=Math.max(.1,Math.min(.96,l*.94+.012));}
  const chroma=(1-Math.abs(2*L-1))*S,x=chroma*(1-Math.abs(H/60%2-1)),m=L-chroma/2;
  const rgb=H<60?[chroma,x,0]:H<120?[x,chroma,0]:H<180?[0,chroma,x]:[0,x,chroma];
  const out='#'+rgb.map(v=>Math.round(Math.max(0,Math.min(1,v+m))*255).toString(16).padStart(2,'0')).join('');memo.set(hex,out);return out;
 };
 return svg.replace(/((?:fill|stroke|stop-color)=")(#[0-9a-fA-F]{6})(")/g,(_,a,b,c)=>a+convert(b)+c);
}

function paintedMountain(x,y,k,r,variant){
 const local=rng(String(Math.round(r()*4294967295))+'/mountain-glyph'),v0=Math.floor(local()*4),v=Number.isInteger(variant)?variant:v0,w=27*k,h=(29+local()*20)*k;
 const forms=[[-.92,-.13,-.52,-.39,-.19,-.92,.04,-1,.19,-.72,.39,-.40,.72,-.16,.95,.15],[-.98,.13,-.76,-.30,-.49,-.74,-.27,-.57,.06,-.98,.22,-.69,.51,-.33,.97,.14],[-.97,.14,-.60,-.18,-.25,-.52,.02,-1,.19,-.83,.39,-.51,.61,-.32,.99,.12],[-.98,.15,-.78,-.44,-.55,-.88,-.34,-.71,-.10,-.47,.23,-.95,.46,-.51,.98,.14]];
 const pts=[];for(let i=0;i<forms[v].length;i+=2)pts.push([+(forms[v][i]*w).toFixed(1),+(forms[v][i+1]*h).toFixed(1)]);
 const path='M'+pts.map(q=>q.join(' ')).join('L')+'Z',base=pts[pts.length-1];
 let out='<g transform="translate('+x+' '+y+')"><path d="'+path+'" fill="#869b7c" fill-opacity=".82" stroke="#64795f" stroke-width=".8"/>';
 const peak=pts.reduce((a,b)=>b[1]<a[1]?b:a),px=peak[0],py=peak[1];
 out+='<path d="M'+px+' '+py+'Q'+(px+w*.22)+' '+(py+h*.52)+' '+base.join(' ')+'L'+(w*.06)+' '+(h*.12)+'Q'+(px+w*.04)+' '+(py+h*.4)+' '+px+' '+py+'Z" fill="#60775f" opacity=".28"/>';
 out+='<path d="M'+px+' '+py+'L'+(px-w*.17)+' '+(py+h*.35)+'L'+(px-w*.05)+' '+(py+h*.30)+'Q'+(px+w*.10)+' '+(py+h*.72)+' '+(w*.28)+' '+(h*.07)+'" fill="none" stroke="#e0dfbe" stroke-width="1.05" opacity=".85"/>';
 if(getQuality()!=='light'){
  let lines='';const n=getQuality()==='fine'?6:3;
  for(let i=0;i<n;i++){const t=(i+1)/(n+1),a=px+(w*.82-px)*t,b=py+(h*.03-py)*t,dx=w*(.06+local()*.07),dy=h*(.12+local()*.08);lines+='M'+a.toFixed(1)+' '+b.toFixed(1)+'q'+dx.toFixed(1)+' '+dy.toFixed(1)+' '+(dx*1.4).toFixed(1)+' '+(dy*1.8).toFixed(1);}
  out+='<path d="'+lines+'" fill="none" stroke="#587058" stroke-width=".65" opacity=".43"/>';
 }
 return out+'</g>';
}
function paintedTree(x,y,s=1,variant){
 const v=Number.isInteger(variant)?variant:hash(String(Math.round(x))+'/'+Math.round(y))%3;
 const shapes=['M-11 1Q-15 -9 -6 -11Q-1 -20 6 -12Q16 -10 11 0Q3 8 -11 1Z','M0 -20L-10 -6H-5L-13 2Q0 8 13 2L5 -6H10Z','M-12 -3Q-15 -13 -6 -13Q-4 -18 3 -14Q12 -17 15 -7Q18 0 8 3Q0 8 -12 -3Z'];
 let out='<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="3" cy="5" rx="10" ry="5" fill="#687359" opacity=".18"/><path d="M0 -8V9m0 -5l5 -3" stroke="#72694b" stroke-width="1.8" fill="none"/><path d="'+shapes[v]+'" fill="'+['#889b71','#758e72','#a1aa78'][v]+'" stroke="#63795c" stroke-width=".8"/>';
 if(getQuality()!=='light')out+='<path d="'+['M-8 -5Q-2 -12 5 -8M-5 1L0 -6 6 -2','M0 -17V1M-7 -5L0 -10 7 -5M-9 1L0 -4 9 1','M-9 -6Q-3 -12 1 -7M1 -9Q8 -14 11 -6M-6 0Q1 -5 8 -1'][v]+'" fill="none" stroke="#c1c79a" stroke-width="1.05" opacity=".85"/>';
 return out+'</g>';
}
function paintedRoof(x,y,w,h,theta,style,variant){
 const v=Number.isInteger(variant)?variant:style,fill=['#9ca78d','#b39b79','#a79d84','#b3a18d'][style],shade=['#738469','#957e5d','#877d69','#8e7a67'][style],a=w/2,b=h/2;
 const rim=v===1?'M'+(-a)+' '+(-b)+'H'+a+'V'+b+'H'+(-a)+'Z':v===2?'M0 '+(-b-1)+'L'+a+' '+(-b*.35)+'V'+b+'H'+(-a)+'V'+(-b*.35)+'Z':v===3?'M'+(-a)+' '+(-b)+'Q0 '+(-b*1.18)+' '+a+' '+(-b)+'L'+(a+.9)+' 0L'+a+' '+b+'Q0 '+(b*1.18)+' '+(-a)+' '+b+'L'+(-a-.9)+' 0Z':'M'+(-a)+' '+(-b)+'H'+a+'L'+(a+1)+' 0L'+a+' '+b+'H'+(-a)+'L'+(-a-1)+' 0Z';
 let s='<g transform="translate('+x+' '+y+') rotate('+theta+')"><rect x="'+(-a+1.3)+'" y="'+(-b+1.8)+'" width="'+w+'" height="'+h+'" fill="#75664d" opacity=".20"/><path d="'+rim+'" fill="'+fill+'" stroke="#6e634f" stroke-width=".65"/><path d="M'+(-a)+' 0H'+a+'V'+b+'H'+(-a)+'Z" fill="'+shade+'" opacity=".55"/><path d="M'+(-a)+' 0H'+a+'M'+(-a)+' '+(-b)+'L'+(-a+2)+' 0L'+(-a)+' '+b+'M'+a+' '+(-b)+'L'+(a-2)+' 0L'+a+' '+b+'" fill="none" stroke="#eadcb8" stroke-width=".65"/>';
 if(getQuality()!=='light'){let tiles='';const n=getQuality()==='fine'?5:3;for(let i=1;i<=n;i++){const q=-a+2*a*i/(n+1);tiles+='M'+q.toFixed(1)+' '+(-b*.82)+'V'+(b*.82);}s+='<path class="pm-city-roof-tiles" d="'+tiles+'" stroke="#e3d5b5" stroke-width=".45" opacity=".65" fill="none"/>';}
 return s+'</g>';
}



/* Seeded miniature architectural compounds; no new named places. */
function heritageKind(n){
 const name=String(n.n||''),t=String(n.t||'');
 if(t==='都城')return 'capital';if(t==='州城')return 'prefecture';
 if(/渡口|码头|碼頭|津渡$/.test(name))return 'ferry';
 if(/关隘|關隘|关口|關口|关城|關城|[关關]$/.test(name))return 'pass';
 if(/驿站|驛站|驿馆|驛館|[驿驛]$/.test(name))return 'post';
 if(/(?:寺|庙|廟|道观|道觀|禅院|禪院)$/.test(name))return 'temple';
 if(/塔$/.test(name))return 'pagoda';
 if(/[桥橋]$/.test(name))return 'bridge';
 if(/港口/.test(t))return 'harbor';if(/村落/.test(t))return 'village';if(/城镇|城鎮/.test(t))return 'town';
 return '';
}
/* Architectural appearance, not an inferred ethnic identity or new place.
   Explicit construction descriptions outrank the schematic terrain. */
function regionalArchitecture(n,p,data){
 const text=String(n.n||'')+' '+String(n.d||''),kind=heritageKind(n);
 if(/吊脚楼|吊腳樓|干栏|干欄|高脚木楼|高腳木樓/.test(text))return 'stilt';
 if(/土筑|土築|夯土|土坯|泥砖|泥磚|土堡|土楼|土樓/.test(text))return 'earthen';
 if(/白墙黛瓦|白牆黛瓦|粉墙黛瓦|粉牆黛瓦|徽派|江南水乡|江南水鄉/.test(text))return 'waterfront';
 if(/木栈桥|木棧橋|木桥|木橋/.test(text)&&kind==='bridge')return 'timber';
 if(/石拱桥|石拱橋|石桥|石橋/.test(text)&&kind==='bridge')return 'stone';
 if(/城墙|城牆|堡垒|堡壘|边塞|邊塞|烽火台|关隘|關隘/.test(text))return 'fortified';
 if(/渔村|漁村|海港|滨海|濱海|海滨|海濱/.test(text))return 'coastal';
 if(/山寨|山城|依山而建|山中聚落/.test(text))return 'hillside';
 if(!p||!data?.heightfield||!data.climate)return kind==='pass'?'fortified':'classic';
 const {W,H}=p,{cols,rows,values,scale}=data.heightfield,span=Math.min(W/800,H/600),x=n.x,y=n.y;
 const at=(x,y)=>values[Math.max(0,Math.min(rows-1,Math.round(y/H*(rows-1))))*cols+Math.max(0,Math.min(cols-1,Math.round(x/W*(cols-1))))]/scale;
 const biome=biomeAt(data.climate,W,H,x,y);
 if(biome==='sea')return 'classic';
 const coast=data.coast,sea=(x,y)=>coast&&coast.mask[Math.max(0,Math.min(coast.rows-1,Math.round(y/H*(coast.rows-1))))][Math.max(0,Math.min(coast.cols-1,Math.round(x/W*(coast.cols-1))))]==='1';
 const nearbySea=Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>[20,40,60].some(d=>sea(x+Math.cos(a)*d*span,y+Math.sin(a)*d*span)));
 if(kind==='harbor'||kind==='ferry'||kind==='village'){if(nearbySea)return 'coastal';}
 if(kind==='pass')return biome==='desert'?'earthen':'fortified';
 if(biome==='desert')return 'earthen';
 const slope=Math.hypot(at(x+12*span,y)-at(x-12*span,y),at(x,y+12*span)-at(x,y-12*span));
 if(n.terrainRole==='hilltown'||(slope>.10&&at(x,y)>.18))return 'hillside';
 if(biome==='wetland')return 'waterfront';
 if(biome==='snow')return 'cold';
 return 'classic';
}
function regionalMiniature(kind,seed,style){
 const r=rng(seed+'/regional-building'),q=getQuality(),f=v=>Math.round(v*10)/10;
 const palette={waterfront:['#eee8d5','#677971','#465c55'],earthen:['#d3b58b','#b28f62','#806b4e'],hillside:['#c5ae87','#7d8b72','#596d59'],stilt:['#c5aa82','#7c8b70','#576a55'],coastal:['#d9c9aa','#82948a','#566f66'],cold:['#c8b697','#778683','#526765'],fortified:['#c7b99b','#84907a','#6d705a']};
 if(style==='classic'||!style)return '';
 if(kind==='bridge'){
  if(style==='stone'||style==='waterfront'||style==='fortified')return '';
  const stone=style==='earthen'||style==='cold';
  return '<g class="pm-miniature-bridge pm-architecture-'+style+'"><path d="M-25 7H25L25 12H-25Z" fill="'+(stone?'#b8a98b':'#a99170')+'" stroke="#756d58" stroke-width=".8"/><path d="M-22 6V-2M-11 6V-2M0 6V-2M11 6V-2M22 6V-2M-24 -2H24M-16 12V17M16 12V17" fill="none" stroke="#756d58" stroke-width="1.2"/></g>';
 }
 if(!['capital','prefecture','town','village','post','pass','ferry','harbor','temple'].includes(kind)||!palette[style])return '';
 const [wall,roof,ink]=palette[style],big=kind==='capital'||kind==='prefecture',port=kind==='harbor'||kind==='ferry',count=big?5:kind==='town'?4:kind==='village'?3:port?2:kind==='temple'?3:2;
 const house=(x,y,w,h,main=false)=>{
  const a=w/2,top=-h*.76,base=h*.24,lift=style==='stilt'?5:0,peak=top-w*(style==='cold'?.59:style==='waterfront'?.42:.35);
  let b='<g transform="translate('+f(x)+' '+f(y-lift)+')">';
  if(lift)b+='<path d="M'+f(-a+1)+' '+f(base)+'v7M'+f(a-1)+' '+f(base)+'v7M'+f(-a+1)+' '+f(base+6)+'l'+f(w-2)+' -6" stroke="'+ink+'" stroke-width="1.15" fill="none"/>';
  b+='<path d="M'+f(-a)+' '+f(top)+'H'+f(a)+'V'+f(base)+'H'+f(-a)+'Z" fill="'+wall+'" stroke="'+ink+'" stroke-width=".7"/>';
  b+='<path d="M'+f(a)+' '+f(top)+'l'+f(w*.19)+' -2V'+f(base-2)+'l'+f(-w*.19)+' 2Z" fill="'+roof+'" opacity=".36" stroke="'+ink+'" stroke-width=".55"/>';
  if(style==='earthen')b+='<path d="M'+f(-a-1)+' '+f(top+1)+'V'+f(top-3)+'H'+f(-a+w*.25)+'V'+f(top-1)+'H'+f(a-w*.25)+'V'+f(top-3)+'H'+f(a+1)+'V'+f(top+1)+'Z" fill="'+roof+'" stroke="'+ink+'" stroke-width=".75"/>';
  else if(style==='waterfront')b+='<path d="M'+f(-a-2)+' '+f(top+1)+'L'+f(-a-2)+' '+f(top-4)+'L'+f(-a*.55)+' '+f(top-4)+'L0 '+f(peak)+'L'+f(a*.55)+' '+f(top-4)+'L'+f(a+2)+' '+f(top-4)+'V'+f(top+1)+'Z" fill="'+roof+'" stroke="'+ink+'" stroke-width=".85"/>';
  else b+='<path d="M'+f(-a-2)+' '+f(top+1)+'L0 '+f(peak)+'L'+f(a+2)+' '+f(top+1)+'L'+f(a)+' '+f(top+3)+'H'+f(-a)+'Z" fill="'+roof+'" stroke="'+ink+'" stroke-width=".8"/>';
  b+='<path d="M-1.6 '+f(base)+'v'+f(-h*.48)+'h3.2v'+f(h*.48)+'Z" fill="'+ink+'"/>';
  if(q!=='light')b+='<path d="M'+f(-a*.58)+' '+f(top+3)+'v3M'+f(a*.58)+' '+f(top+3)+'v3" stroke="'+ink+'" stroke-width="1.1"/>';
  return b+'</g>';
 };
 let out='<ellipse cx="0" cy="13" rx="27" ry="5" fill="'+ink+'" opacity=".12"/>';
 const buildings=[];
 for(let i=0;i<count;i++){const x=(i-(count-1)/2)*(big?8.8:10)+(r()-.5)*3,y=style==='hillside'||style==='stilt'?Math.abs(x)*.25-6+(r()-.5)*3:style==='waterfront'||port?3+(i%2)*-5:(r()-.5)*9;buildings.push({x,y,w:(big?10:9)+r()*4,h:8+r()*5});}
 if(big)buildings.push({x:0,y:-10,w:18,h:15});
 buildings.sort((a,b)=>a.y-b.y);out+=buildings.map(b=>house(b.x,b.y,b.w,b.h)).join('');
 if(big||kind==='pass'||style==='fortified'&&kind==='post'){
  const w=big?52:43;out+='<path d="M'+(-w/2)+' 14V3L'+(-w/2+4)+' 0H'+(w/2-4)+'L'+w/2+' 3V14H5V7H-5V14Z" fill="'+wall+'" stroke="'+ink+'" stroke-width=".9"/><path d="M'+(-w/2)+' 3v-3m7 3v-3m7 3v-3M'+(w/2-14)+' 3v-3m7 3v-3m7 3v-3" stroke="'+ink+'" stroke-width="1.2"/>'+house(0,-2,kind==='pass'?17:14,12,true);
 }
 if(port)out+='<path d="M-24 12H23M-19 7H12V12M-14 7v5M-6 7v5M2 7v5" stroke="'+ink+'" stroke-width="1.1" fill="none"/><path d="M13 13H26L22 16H17Z" fill="'+roof+'" stroke="'+ink+'" stroke-width=".65"/>';
 return '<g class="pm-miniature-'+kind+' pm-architecture-'+style+'">'+out+'</g>';
}
function miniature(kind,seed,style='classic'){
 const regional=regionalMiniature(kind,seed,style);if(regional)return regional;
 const r=rng(seed+'/miniature'),q=getQuality(),f=v=>Math.round(v*10)/10;
 const colors=[['#778b75','#506b58'],['#879487','#5d7268'],['#a18e72','#746a56'],['#8e9c7d','#61775b']],pal=colors[Math.floor(r()*colors.length)];
 const house=(x,y,w,h,style=0)=>{
  const a=w/2,b=-h*.7,c=h*.3,peak=b-w*(style===1?.34:.46),off=style===2?w*.12:0;
  let s='<g transform="translate('+f(x)+' '+f(y)+')"><path d="M'+f(-a)+' '+f(b)+'H'+f(a)+'V'+f(c)+'H'+f(-a)+'Z" fill="#d9c7a3" stroke="#766950" stroke-width=".65"/><path d="M'+f(a)+' '+f(b)+'l'+f(w*.18)+' -2V'+f(c-2)+'l'+f(-w*.18)+' 2Z" fill="#b9aa88" stroke="#766950" stroke-width=".5"/><path d="M'+f(-a-2)+' '+f(b+1)+'Q'+f(-a*.52)+' '+f(b-w*.08)+' '+f(off)+' '+f(peak)+'Q'+f(a*.5)+' '+f(b-w*.08)+' '+f(a+2)+' '+f(b+1)+'L'+f(a)+' '+f(b+3)+'H'+f(-a)+'Z" fill="'+pal[0]+'" stroke="'+pal[1]+'" stroke-width=".8"/><path d="M'+f(off)+' '+f(peak)+'Q'+f(a*.48)+' '+f(b-w*.08)+' '+f(a+2)+' '+f(b+1)+'L'+f(a)+' '+f(b+3)+'L'+f(off)+' '+f(b+1)+'Z" fill="'+pal[1]+'" opacity=".65"/><path d="M-1.8 '+f(c)+'V'+f(c-h*.51)+'h3.6V'+f(c)+'" fill="#8c795e"/>';
  if(q!=='light'&&w>9)s+='<path d="M'+f(-a*.63)+' '+f(b+4)+'v'+f(h*.29)+'M'+f(a*.63)+' '+f(b+4)+'v'+f(h*.29)+'" stroke="#998365" stroke-width="1.3"/>';
  if(q==='fine')s+='<path d="M'+f(-a)+' '+f(b+1)+'Q'+f(-a*.5)+' '+f(peak+3)+' '+f(off)+' '+f(peak)+'M'+f(off)+' '+f(peak)+'Q'+f(a*.26)+' '+f(peak+4)+' '+f(a*.75)+' '+f(b+1)+'" stroke="#d8d9b4" stroke-width=".5" fill="none"/>';
  return s+'</g>';
 };
 const fence=(w,h)=>'<path d="M'+(-w/2)+' 14V'+(14-h)+'L0 '+(10-h)+'L'+w/2+' '+(14-h)+'V14H5V8H-5V14Z" fill="#c8ba97" stroke="#807359" stroke-width=".8"/><path d="M'+(-w/2)+' '+(14-h)+'v-3m7 3v-3m7 3v-3m7 3v-3M'+(w/2-14)+' '+(14-h)+'v-3m7 3v-3m7 3v-3" stroke="#807359" stroke-width="1.2"/>';
 const boat=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-8 0H9L5 4H-5Z" fill="#a38966" stroke="#7b6c51" stroke-width=".7"/><path d="M0 0V-10L5 -1Z" fill="#eee1bf" stroke="#9a8a6c" stroke-width=".55"/></g>';
 let out='<ellipse cx="0" cy="12" rx="27" ry="5" fill="#a89d78" opacity=".16"/>';
 if(kind==='capital'||kind==='prefecture'){
  const big=kind==='capital',form=Math.floor(r()*3),w=big?54:46;
  if(form===0)out+=house(-15,-7,11,12)+house(15,-7,11,12)+house(0,-12,big?23:18,big?18:15,1)+house(-9,3,11,9,2)+house(11,2,12,10);
  else if(form===1)out+=house(-17,-5,11,13)+house(0,-12,19,16,2)+house(16,-4,13,11)+house(-12,4,13,10)+house(12,4,10,8);
  else out+=house(-12,-11,16,15,1)+house(12,-10,15,14,1)+house(-18,3,9,8)+house(17,3,10,8)+house(0,-4,16,13);
  out+=fence(w,12+Math.floor(r()*3))+house(0,0,big?17:14,12,1);
 }else if(kind==='town'||kind==='village'||kind==='post'){
  const num=kind==='town'?5:kind==='village'?3+Math.floor(r()*2):2,bs=[];
  for(let i=0;i<num;i++)bs.push({x:(i-(num-1)/2)*10+(r()-.5)*4,y:(r()-.5)*12,w:9+r()*6,h:7+r()*7});
  bs.sort((a,b)=>a.y-b.y);out+=bs.map(a=>house(a.x,a.y,a.w,a.h,Math.floor(r()*3))).join('');
  if(kind==='post')out+='<path d="M13 11V-11H22V-4H13" fill="#c5a77f" stroke="#8d795a" stroke-width=".7"/>';
  if(kind==='village')out+='<path d="M-24 12H-10M-23 15H-9M13 13H25M14 16H26" stroke="#9f9f74" stroke-width=".9"/>';
 }else if(kind==='ferry'||kind==='harbor'){
  out='<path d="M-27 7Q-18 2 -9 7T9 7T27 7M-23 15Q-15 11 -7 15T9 15T25 15" stroke="#80a49c" stroke-width="1.4" fill="none"/>'+house(-12,-6,14,11,1)+'<path d="M-17 3H-4V12H-17ZM-17 6H-4M-13 3V12M-8 3V12" fill="#b8a183" stroke="#8a7758" stroke-width=".7"/>'+boat(12,9)+(kind==='harbor'?boat(21,-3):'');
 }else if(kind==='pass')out+=fence(49,15)+house(0,-8,19,15,1)+'<path d="M-24 13L-21 -5M24 13L21 -5" stroke="#88795d" stroke-width="1.6"/>';
 else if(kind==='temple')out+=house(-18,3,11,9)+house(18,3,11,9)+house(0,-10,22,16,1)+house(0,6,18,11,1);
 else if(kind==='pagoda'){for(let j=0;j<3;j++)out+=house(0,10-j*10,15-j*4,7,1);out+='<path d="M0 -29V-34" stroke="#8b7958" stroke-width="1.1"/>';}
 else if(kind==='bridge')out='<path d="M-28 8Q-16 3 -4 8T20 8M-26 13Q-14 9 -2 13T22 13" stroke="#80a49c" stroke-width="1.3" fill="none"/><path d="M-24 12Q0 -24 24 12L19 14Q0 -13 -19 14Z" fill="#c4b79a" stroke="#877759" stroke-width="1"/><path d="M-25 9Q0 -29 25 9M-15 -1l3 5M0 -10v6M15 -1l-3 5" fill="none" stroke="#8c7d62" stroke-width=".9"/>';
 return '<g class="pm-miniature-'+kind+'">'+out+'</g>';
}

function mapSymbol(n){
 if(n.cityPalace||n.cityCompound)return '<g class="pm-city-palace-pin"><circle r="4.5" fill="#f4e5c1" stroke="#98734c" stroke-width="1.5"/><circle r="1.6" fill="#98734c"/></g>';
 if(n.cityCore)return '<g class="pm-city-imperial-symbol"><path d="M-27 12V-5L-21 -9H21L27 -5V12H5V5H-5V12Z" fill="#c5a87e" stroke="#8e7655" stroke-width="1"/><path d="M-18 -7L-9 -18L0 -21L9 -18L18 -7Z" fill="#9e7950" stroke="#7e6546" stroke-width="1"/><path d="M-13 -7V5H13V-7M-6 4V-4M6 4V-4" fill="#dfc8a3" stroke="#8e7655" stroke-width=".9"/><path d="M-23 -11L-15 -20L0 -29L15 -20L23 -11L18 -9H-18Z" fill="#a98955" stroke="#806746" stroke-width="1.2"/><path d="M-14 -16L0 -25L14 -16M-25 9H-7M7 9H25" fill="none" stroke="#ead5a7" stroke-width="1"/></g>';
 if(n.cityDetail){const detail=cityBuildingSymbol(cityBuildingKind(n),String(n.artSeed||n.id||n.n));if(detail)return detail;}
 const kind=heritageKind(n);if(kind)return miniature(kind,String(n.artSeed||n.id||n.n||n.t),n.architectureStyle||'classic');
 const t=n.t||'',roof=(x,y,w,h)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-2" width="${w}" height="${h}" fill="#d8c4a0" stroke="#827459" stroke-width="1"/><path d="M${-w/2-5} 0Q${-w/3} -4 0 ${-w*.45}Q${w/3} -4 ${w/2+5} 0L${w/2+2} 3H${-w/2-2}Z" fill="#74866b" stroke="#52654f" stroke-width="1"/><path d="M-3 ${h-2}v-${h-5}h6v${h-5}" fill="#958363"/></g>`;
 if(t==='都城')return `<rect x="-23" y="-9" width="46" height="24" rx="2" fill="#c5b99a" stroke="#746b53"/><path d="M-23 -7v-5h6v5h6v-5h6v5m10 0v-5h6v5h6v-5h6v5" stroke="#746b53" stroke-width="2" fill="none"/>`+roof(0,-10,20,22)+roof(-17,1,9,10)+roof(17,1,9,10);
 if(t==='州城')return '<path d="M-25 15V-5L0 -15 25 -5V15Z" fill="#d6c7a4" stroke="#8b8063" stroke-width="1"/>'+roof(-14,1,11,10)+roof(0,-10,21,22)+roof(15,2,12,11);
 if(/城镇|城鎮/.test(t))return roof(-16,4,10,9)+roof(-5,-6,15,17)+roof(10,0,14,13)+roof(20,6,8,8);
 if(/城门|城門|楼馆|樓館|居所/.test(t))return roof(-9,0,15,12)+roof(8,-6,18,17);
 if(/村落|街市|街道/.test(t))return roof(-13,1,12,10)+roof(0,-6,15,13)+roof(13,2,11,9);
 if(/山地/.test(t))return `<path d="M-24 12L-11 -16L0 -3L9 -22L24 12Z" fill="#8a9d7b" stroke="#718369"/><path d="M-11 -16L-7 4L0 -3M9 -22L10 3L17 0" fill="none" stroke="#e7e2cb" stroke-width="1.5"/>`;
 if(/港口|水域/.test(t))return `<path d="M-24 9q8 -7 16 0t16 0t16 0M-19 14q8 -5 16 0t16 0" fill="none" stroke="#80a49c" stroke-width="2"/><path d="M-14 1H16L9 8H-6Z" fill="#9f8967" stroke="#79694e"/><path d="M0 0V-20L12 -2Z" fill="#e8dfc1" stroke="#8a8063"/>`;
 if(/园林|園林/.test(t))return tree(-9,1,.7)+tree(10,-3,.85);
 if(/地区|地區|城区|城區/.test(t))return `<path d="M-21 1Q-16 -14 1 -13Q17 -13 22 2Q17 13 1 12Q-14 13 -21 1Z" fill="#dce0c7" stroke="#87977b" stroke-dasharray="3 2"/><path d="M-11 4Q0 -9 13 4" fill="none" stroke="#87977b"/>`;
 return `<path d="M0 -9L9 0L0 9L-9 0Z" fill="#75846a" stroke="#eee5cb" stroke-width="2"/>`;
}

function roomStyle(n){const name=n.n||'',t=n.t||'';if(/庭|花园|花園|园林|園林|院落/.test(name)||/户外|戶外/.test(t))return 'garden';if(/廚|厨|膳|灶|食/.test(name))return 'kitchen';if(/寢|寝|臥|卧|客房|居$|苑$/.test(name))return 'bed';if(/書|书|学|學/.test(name))return 'study';if(/厅|廳|堂|殿|阁|閣/.test(name))return 'hall';if(/库|庫|杂物|雜物|仓|倉|锦衣|錦衣/.test(name))return 'store';if(/药|藥|百草/.test(name))return 'medicine';if(/廊|通道|门|門/.test(name)||t==='通道')return 'passage';return 'room'}

function houseStructure(){return {exterior:'#746953',interior:'#93816a',court:'#a3ae8b',window:'#a0b9b0',frame:'#85765f',column:'#b59a73'};}
function housePalette(k,role){
 const fill=k==='terrace'?'#ddd5c0':role==='court'?'#d5ddc5':role==='corridor'||role==='gate'?'#eee4d0':['kitchen','bath','medicine','workshop'].includes(k)?'#e3ddc7':k==='bed'?'#eadcc9':k==='study'?'#e3dec9':'#ece0cb';
 return {fill,stroke:'#796e59',pattern:['kitchen','bath','medicine','workshop'].includes(k)?'tile':'wood'};
}
function houseDoor(d,l){
 // Threshold with jambs, no invented swing direction.
 const x=d.x,y=d.y,h=l/2,mark=d.v?'M'+(x-2.6)+' '+(y-h)+'h5.2M'+(x-2.6)+' '+(y+h)+'h5.2':'M'+(x-h)+' '+(y-2.6)+'v5.2M'+(x+h)+' '+(y-2.6)+'v5.2';
 return '<path class="pm-house-door-jamb" d="'+mark+'" stroke="#8b795c" stroke-width="1.05" fill="none"/>';
}
// Art occupies a normalized footprint; the shared planner controls size.
function furnitureObjectBase(kind,detail=true){
 const wood='#b69a76',edge='#806d54',light='#d5bf9a',cloth='#a8b39a',linen='#f3e8d1',rich=detail&&getQuality()!=='light';
 const rect=(x,y,w,h,fill,rx=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="2.4"/>';
 const path=(d,c=edge,sw=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'" stroke-linecap="round"/>';
 const circle=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="2"/>';
 let a='';
 if(kind==='bed'){
  a=rect(3,3,94,94,wood,5)+rect(8,7,84,85,linen,4)+rect(15,13,32,16,linen)+rect(53,13,32,16,linen)+rect(9,34,82,55,cloth,4)+rect(3,3,94,7,wood,2);
  if(rich)a+=path('M15 45H85M15 51H85M15 80H85','#d8dfc7',1.6)+path('M23 58V75M77 58V75','#d8dfc7',1.1);
 }else if(kind==='cabinet'||kind==='shelf'||kind==='chest'){
  a=rect(3,6,94,88,wood,3)+rect(8,13,84,72,light,2);
  if(kind==='shelf'){a+=path('M8 37H92M8 62H92');if(rich)for(let i=0;i<6;i++)a+=rect(12+i*13,18,9,15,['#a3af96','#b78e7b','#c0aa80'][i%3],1);}
  else {a+=path('M50 13V85');if(rich)a+=circle(44,50,3,edge)+circle(56,50,3,edge);}
 }else if(['desk','table','dining','workbench','counter'].includes(kind)){
  a=rect(3,4,94,92,wood,kind==='dining'?12:5)+rect(8,9,84,82,light,kind==='dining'?10:3);
  if(kind==='desk'&&rich)a+=rect(15,19,30,42,linen,2)+path('M20 30H40M20 39H38M20 48H35','#9f9276',1.4)+rect(64,18,18,20,'#a2aa8c',2);
  if(kind==='dining'&&rich)for(const x of [25,75])a+=circle(x,50,12,linen)+circle(x,50,7,'#c5b18d');
  if(kind==='counter'||kind==='workbench')a+=path('M12 72H88');
 }else if(kind==='chair'||kind==='bench'){
  a=rect(4,4,92,92,wood,7)+rect(13,20,74,67,cloth,8)+rect(5,4,90,15,wood,3);if(rich)a+=path('M20 28H80','#dce2cc',1.5);
 }else if(kind==='hearth'){
  a=rect(4,5,92,90,'#b2a189',4)+circle(30,47,19,'#8c7b65')+circle(71,47,16,'#91816d');if(rich)a+=circle(30,47,9,'#c1a37a')+path('M15 83H85');
 }else if(kind==='basin'||kind==='bath'){
  a=rect(3,4,94,92,'#b8a081',10)+'<ellipse cx="50" cy="51" rx="39" ry="35" fill="#d4e1d7" stroke="#8d9f8f" stroke-width="2.5"/>';if(rich)a+=path('M24 45Q50 32 76 45','#f3f0df',2.3);
 }else if(kind==='screen'){
  a=rect(3,12,94,76,wood,3);for(let i=0;i<4;i++)a+=rect(7+i*22,18,18,64,'#d9d3b6',1);
 }else if(kind==='plant'){
  a=circle(50,50,43,'#c3b18c');for(const [x,y,r] of [[31,37,20],[67,34,21],[50,64,24]])a+=circle(x,y,r,'#9eaf8e');
 }
 return a;
}
// Room-scale material textures and decorative textiles are not obstacles.
// All generated marks remain within the floor rectangle.
function houseFloor(b,k,seed,detail=true){
 const {x,y,w,h}=b;if(w<12||h<12)return '';
 const q=getQuality(),rich=detail&&q!=='light',f=v=>Math.round(v*100)/100;
 const rect=(x,y,w,h,fill,opacity=1)=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+fill+'" opacity="'+opacity+'"/>';
 const wet=['kitchen','bath','medicine','workshop','terrace'].includes(k),court=b.role==='court'&&k!=='terrace',pass=b.role==='corridor'||b.role==='gate';
 const step=Math.max(8,Math.min(19,Math.min(w,h)/8)),r=rng(seed+'/'+b.key+'/floor-v2');
 let a='<g class="pm-house-floor" pointer-events="none">';
 if(court)return a+'</g>';
 const left=x+3,right=x+w-3,top=y+3,bottom=y+h-3;
 let grain='';
 if(wet||pass){
  for(let yy=top+step;yy<bottom;yy+=step){
   grain+='M'+f(left)+' '+f(yy)+'H'+f(right);
   if(rich)for(let xx=left+step*(1+(Math.round((yy-top)/step)%2)*.5);xx<right;xx+=step*1.5)grain+='M'+f(xx)+' '+f(yy)+'V'+f(Math.min(bottom,yy+step));
  }
 }else{
  const horizontal=w>=h;
  for(let u=(horizontal?top:left)+step*.65;u<(horizontal?bottom:right);u+=step*.65){
   grain+=horizontal?'M'+f(left)+' '+f(u)+'H'+f(right):'M'+f(u)+' '+f(top)+'V'+f(bottom);
   if(rich){const lo=horizontal?left:top,hi=horizontal?right:bottom;for(let v=lo+step*(.8+r());v<hi;v+=step*2.8)grain+=horizontal?'M'+f(v)+' '+f(u)+'V'+f(Math.min(bottom,u+step*.65)):'M'+f(u)+' '+f(v)+'H'+f(Math.min(right,u+step*.65));}
  }
 }
 if(grain)a+='<path class="pm-floor-grain" d="'+grain+'" stroke="'+(wet||pass?'#b8b09a':'#b89e7b')+'" stroke-width=".65" opacity="'+(rich?.43:.25)+'" fill="none"/>';
 // Rugs are surface art, not extra furniture, and do not impede movement.
 if(['bed','study','hall','dining'].includes(k)&&b.node&&Math.min(w,h)>66){
  const rw=Math.min(w*.40,92),rh=Math.min(h*.34,67),rx=x+(w-rw)/2,ry=y+(h-rh)/2,colors=['#b6baa2','#c4aaa0','#b5b7a3','#c9b18e'],color=colors[Math.floor(r()*colors.length)];
  a+='<g class="pm-house-rug">'+rect(rx,ry,rw,rh,color,.55)+rect(rx+2,ry+2,rw-4,rh-4,'#e9dec3',.42);
  if(rich){const d='M'+f(rx+4)+' '+f(ry+4)+'H'+f(rx+rw-4)+'V'+f(ry+rh-4)+'H'+f(rx+4)+'Z';
   a+='<path d="'+d+'" fill="none" stroke="#9e8c74" stroke-width=".7" opacity=".65"/>';
   const cx=rx+rw/2,cy=ry+rh/2,rr=Math.min(rw,rh)*.23;
   a+='<path d="M'+f(cx)+' '+f(cy-rr)+'L'+f(cx+rr)+' '+f(cy)+'L'+f(cx)+' '+f(cy+rr)+'L'+f(cx-rr)+' '+f(cy)+'Z" fill="none" stroke="#a38f78" stroke-width=".8"/>';
  }a+='</g>';
 }
 // Soft inset wall shading, no expensive SVG filter per room.
 a+=rect(x,y,w,3,'#887358',.09)+rect(x,y,3,h,'#887358',.07);
 return a+'</g>';
}
function furnitureObject(kind,detail=true,variant=0){
 const n=(variant>>>0)%4,rich=detail&&getQuality()!=='light',fine=detail&&getQuality()==='fine',base=furnitureObjectBase(kind,detail);
 if(!base)return '';
 const woods=['#b69a76','#a98a69','#c2a684','#9f846b'],cloths=['#a8b39a','#b7a4a3','#a1b3b5','#c3b28e'],wood=woods[n],cloth=cloths[n],edge='#806d54';
 let body=base.replaceAll('#b69a76',wood).replaceAll('#a8b39a',cloth);
 // Keep every highlight, shadow and ornament inside the normalized
 // 100x100 footprint, including strokes.
 let ornament='';
 const path=(d,c='#e7d6b9',sw=1.3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+sw+'" fill="none" stroke-linecap="round"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 if(kind==='bed'){
  if(n===1)body=body.replace('<rect x="15" y="13" width="32" height="16"','<rect x="14" y="13" width="35" height="16"');
  if(n===2)ornament+=path('M9 34H91M9 89H91','#907b63',2);
  if(rich){
   if(n%2===0)for(const y of [61,70])for(const x of [23,41,59,77])ornament+=path('M'+x+' '+(y-3)+'l3 3 -3 3 -3 -3Z','#eee5d1',1);
   else for(const x of [20,35,50,65,80])ornament+=path('M'+x+' 39V84','#eee5d1',.9);
   if(fine)ornament+=path('M12 38H88V86H12Z','#e7d6b9',1);
  }
 }else if(['desk','table','dining','workbench','counter'].includes(kind)){
  if(rich&&kind==='table')ornament+='<ellipse cx="48" cy="50" rx="24" ry="19" fill="#c3aa85" stroke="#99836a" stroke-width="1.5"/>'+dot(48,47,9,'#7e9688')+dot(31,56,4,'#eee3cb')+dot(66,56,4,'#eee3cb');
  if(rich&&kind==='desk')ornament+=path('M65 64l14 -17M68 69l14 -17','#8e7054',2)+dot(20,76,5,'#777b6a');
  if(rich&&kind==='workbench')ornament+=path('M20 20L43 39M48 20L70 39M27 54H71','#8e7054',3);
  if(rich&&kind==='counter')for(const x of [24,48,72])ornament+=dot(x,44,9,'#a69b83')+dot(x,44,5,'#d5c9ad');
  if(fine)ornament+=path('M12 12H88M12 88H88','#e5d1ad',1);
 }else if(kind==='cabinet'||kind==='chest'){
  if(rich){ornament+=path(n%2?'M13 25H87M13 75H87':'M16 22V79M84 22V79','#ebd4ad',1.4);if(kind==='chest')ornament+=path('M12 46H88','#806d54',2);}
 }else if(kind==='chair'||kind==='bench'){
  if(rich)ornament+=path(n%2?'M19 40H81M19 60H81':'M24 28V80M76 28V80','#e1deca',1.2);
 }else if(kind==='screen'&&rich){
  for(let i=0;i<4;i++){const x=16+22*i;ornament+=path('M'+x+' 72Q'+(x-5)+' 49 '+x+' 29M'+x+' 54l5 -8m-5 0l-5 -8','#86967d',1.7);}
 }else if(kind==='plant'&&rich){ornament+=path('M31 37l12 -9M67 34l-9 -9M50 64l9 -13','#d3d9b7',2);}
 // Underlay is clipped by the actual footprint without using filters.
 const shadow='<rect x="4" y="7" width="94" height="91" rx="5" fill="#6e5d49" opacity=".13"/>';
 return '<g class="pm-furniture-variant" data-variant="'+n+'">'+shadow+body+ornament+'</g>';
}
// All garden art fits a normalized footprint. Landscape geometry is
// shared with future world packs; only these materials are Danqing-specific.
function gardenPath(d,width,detail=true){
 const f=v=>Math.round(v*1000)/1000;
 return '<g class="pm-garden-path"><path d="'+d+'" stroke="#a8aa8b" stroke-width="'+f(width+1.2)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="'+d+'" stroke="#eee3c9" stroke-width="'+f(width)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+(detail&&getQuality()!=='light'?'<path d="'+d+'" stroke="#c7b99b" stroke-width=".65" stroke-dasharray="1 5" fill="none"/>':'')+'</g>';
}
function gardenObject(kind,detail=true,variant=0){
 const n=(variant>>>0)%4,rich=detail&&getQuality()!=='light',r=rng('garden-art/'+variant),edge='#84917a',green=['#8fa483','#a3ae84','#7c9a84','#a4b697'][n],f=v=>Math.round(v*10)/10;
 const ellipse=(x,y,rx,ry,fill,stroke=edge)=>'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
 const path=(d,c,w=1.7)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 let a='';
 if(kind==='pond'){
  const outline=n%2?'M9 53Q4 32 29 18T70 13Q91 16 94 40T85 73Q68 93 40 88T9 53Z':'M8 50Q10 18 37 13T72 17Q95 26 91 51T74 83Q51 97 30 84T8 50Z';
  a='<path d="'+outline+'" fill="#9dbdb1" stroke="#758f82" stroke-width="2.7"/>'+ellipse(49,51,28,23,'#a8c7bc','#91b3a7');
  if(rich){a+=path('M18 44q11 -5 22 0m7 15q14 -7 26 0m-35 15q12 -5 23 0','#e1ead1');for(const [x,y] of [[21,32],[75,37],[69,70]])a+=ellipse(x,y,5,4,'#8ea782')+ellipse(x+2,y-2,2.8,2.4,'#d2aa9c','#ba9989');}
 }else if(kind==='pavilion'){
  a='<rect x="8" y="8" width="84" height="84" rx="5" fill="#c9b58d" stroke="#a18b67" stroke-width="2"/><path d="M50 4L96 50L50 96L4 50Z" fill="#9da58a" stroke="#6f826e" stroke-width="2.3"/><path d="M50 4L50 50L96 50Z" fill="#b9bea1"/><path d="M50 96L50 50L4 50Z" fill="#85917b"/>'+path('M50 4V96M4 50H96','#e5dfc0',1.8)+ellipse(50,50,5,5,'#c0a879','#8f795a');
  if(rich)for(let i=1;i<5;i++){const k=i*8;a+=path('M50 '+(4+k)+'L'+(96-k)+' 50L50 '+(96-k)+'L'+(4+k)+' 50Z','#d6d7b5',.9);}
 }else if(kind==='rock'){
  a='<path d="M8 68L18 38L34 27L43 8L58 25L73 20L91 48L85 76L63 90L28 85Z" fill="#b0ad98" stroke="#858875" stroke-width="2.2"/><path d="M18 38L43 8L45 51L28 85L8 68Z" fill="#c7c4ad"/><path d="M45 51L73 20L91 48L85 76L63 90Z" fill="#939887"/>';
  if(rich)a+=path('M24 47l14 -10m14 24l19 -15m-9 30l12 -7','#e0deca',2);
 }else if(kind==='flower'||kind==='shrub'||kind==='tree'){
  const tree=kind==='tree';
  a=ellipse(52,56,43,39,tree?'#879c7c':'#b3c19b','#879b7c');
  if(tree){for(const [x,y,z] of [[31,33,21],[66,32,23],[30,66,21],[66,65,24],[50,48,26]])a+=ellipse(x,y,z,z*.9,green,'#819575');if(rich)a+=ellipse(42,38,17,12,'#bac6a1','#a5b58f');}
  else if(kind==='flower'){for(let i=0;i<(rich?13:6);i++){const x=16+r()*67,y=23+r()*54;a+=ellipse(x,y,4.5,4,['#cfaca0','#e3c7a1','#e6ddbe'][i%3],'#ab9983');}}
  else{for(const [x,y] of [[26,39],[53,30],[72,58],[37,70]])a+=ellipse(x,y,16,14,green);}
 }else if(kind==='fountain'){
  a=ellipse(50,50,43,43,'#c7bb9f','#93866c')+ellipse(50,50,35,35,'#9dbdb1','#819a8e')+ellipse(50,50,14,14,'#ded0ad','#a28d70');
  if(rich)a+=path('M30 45Q50 20 70 45M30 55Q50 80 70 55','#e5edda',2);
 }else if(kind==='bench'){
  a='<rect x="5" y="19" width="90" height="62" rx="8" fill="#b9a17c" stroke="#8b785d" stroke-width="2"/><rect x="11" y="30" width="78" height="43" rx="4" fill="#d7c5a1" stroke="#9c8666" stroke-width="1.5"/>'+path('M15 46H85M15 60H85','#b3a082',1.5);
 }
 return a;
}
function houseDetails(b,k,seed){
 const r=rng(seed+'/'+b.key+'/furnish'),x=b.x,y=b.y,w=b.w,h=b.h;
 if(k==='room'&&b.role==='room'&&!b.node)return '';
 if(w<27||h<23)return '';
 const rr=(x,y,w,h,f='#c2a47e',stroke='#78634b',rad=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+f+'" stroke="'+stroke+'" stroke-width=".8"/>';
 const ln=(d,c='#8d785e',sw=.75)=>line(d,c,sw);
 const ellipse=(x,y,rx,ry,f,stroke='#7c8468')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+stroke+'" stroke-width=".8"/>';
 if(b.role==='corridor'||b.role==='gate'){
  let out='',vert=h>w;
  for(let i=1;i<Math.min(12,Math.floor((vert?h:w)/23));i++){let p=i/(Math.min(12,Math.floor((vert?h:w)/23)));out+=ln(vert?'M'+(x+4)+' '+(y+h*p)+'H'+(x+w-4):'M'+(x+w*p)+' '+(y+4)+'V'+(y+h-4),'#b6a586',.7);}
  return out;
 }
 const scale=Math.min((w-12)/120,(h-12)/92),cx=x+w/2,cy=y+h/2;
 const variant=Number.isInteger(b.art)?b.art:hash(seed+'/'+b.key)%4;let out='<g transform="translate('+cx+' '+cy+') scale('+(variant%2?-scale:scale)+' '+(variant>1?-scale:scale)+') translate(-60 -46)">';
 const cabinet=(a,b,w,h)=>rr(a,b,w,h,'#b49b79')+ln('M'+(a+w/2)+' '+b+'v'+h)+ln('M'+(a+3)+' '+(b+h*.6)+'h'+(w-6),'#dbc9a3',.8);
 const bench=(a,b,w,h)=>rr(a,b,w,h,'#a69372')+rr(a+2,b+2,w-4,h-4,'#d8c7a4','#a18b68');
 const screen=(a,b,w)=>rr(a,b,w,5,'#bda37e')+Array.from({length:getQuality()==='fine'?8:4},(_,i)=>ln('M'+(a+i*w/(getQuality()==='fine'?8:4))+' '+b+'v5','#6e7156',.75)).join('')+(getQuality()==='fine'?ln('M'+a+' '+(b+2.5)+'h'+w,'#e5d4b5',.7):'');
 const table=(a,b,w,h)=>rr(a,b,w,h,'#b5a17d')+rr(a+3,b+3,w-6,h-6,'#d3c09b','#9a8260');
 const plant=(a,b)=>ellipse(a,b,5,4,'#ab9270','#806e52')+tree(a,b-5,.45);
 if(b.role==='court'||k==='garden'){
  out+=rr(4,4,112,84,'#d9dfc2','#a2ad86',8);
  const type=Math.floor(r()*3);
  if(type===0){
   out+='<path d="M12 64 Q7 48 23 38 T46 31 Q64 37 68 53 T48 77 Q22 85 12 64Z" fill="#9ebbb0" stroke="#758f83" stroke-width="1.2"/>';
   out+=ln('M17 58q8 -5 18 0m-7 9q10 -4 19 0m-10 -23q8 -5 16 0','#e4e9d0',1);
   out+=rr(48,46,21,8,'#d5c39e','#927c5f',2)+ln('M52 46v8m5 -8v8m5 -8v8','#958162');
  }else if(type===1){
   out+=ellipse(60,43,20,15,'#e3d6b3','#9f9676')+ellipse(60,43,14,10,'#d0bf9b','#a08e70');
   out+=rr(54,37,12,12,'#b49c79')+ln('M54 43h12m-6 -6v12');
  }else{
   out+=ellipse(40,36,23,15,'#c6d2ad')+ellipse(83,57,24,15,'#b9cba2');
   out+=ln('M12 79 Q47 60 60 44T109 13','#f2e8cd',11)+ln('M12 79 Q47 60 60 44T109 13','#9f967a',.8);
  }
  for(const [a,b] of [[13,13],[105,15],[100,76],[20,77]])out+=tree(a+r()*6,b+r()*5,.65+r()*.2);
  for(let i=0;i<9;i++){let a=10+r()*100,b=8+r()*76;if(a<25||a>91||b<16||b>74)out+=ellipse(a,b,2+r()*2,1.6,'#91a47e','#849574');}
 }else{
  // Inset wood grain and woven rugs are actual furniture drawings, not generic square dots.
  out+=rr(2,2,116,88,'#e9dbbd','#c0ac88',2);
  for(let i=8;i<116;i+=getQuality()==='light'?18:9)out+=ln('M'+i+' 3V89','#c5b28e',.45);if(getQuality()==='fine'){out+=rr(5,5,110,82,'none','#a18b68',2)+rr(7,7,106,78,'none','#d3bf99',1);}
  if(k==='bed'){
   out+=rr(10,10,37,54,'#9b805f','#725d46',2)+rr(13,13,31,15,'#f4e9d1')+rr(13,30,31,30,'#9bac94','#71836c',2);
   for(let i=34;i<58;i+=5)out+=ln('M16 '+i+'h25','#c6d0b4',.65);
   out+=cabinet(77,8,29,15)+screen(57,28,48)+table(77,49,27,17)+bench(80,70,21,9)+plant(108,80);
  }else if(k==='study'){
   out+=cabinet(9,8,102,13)+table(39,35,43,22)+rr(50,39,19,7,'#f2e7ce')+ln('M54 41h11m-11 3h9','#96856c')+bench(50,61,20,9)+cabinet(10,32,14,42)+plant(105,74);
  }else if(k==='kitchen'||k==='store'||k==='medicine'){
   out+=cabinet(8,8,104,18)+cabinet(8,32,20,43)+table(53,31,38,23);
   for(let i=0;i<4;i++)out+=ellipse(60+i*9,39,3,3,'#c7b28b','#8e7a5d');
   out+=rr(88,62,23,15,'#a89373')+ellipse(100,69,6,5,'#d5c09a');
  }else{
   out+=rr(32,24,56,39,'#c0ac8d','#a28c69',3)+rr(36,28,48,31,'#d8c9a7','#aa9470',2);
   out+=table(43,33,34,21)+bench(49,19,23,8)+bench(49,61,23,8)+bench(28,36,10,15)+bench(82,36,10,15);
   out+=cabinet(9,8,34,12)+screen(76,9,33)+plant(106,75);
  }
 }
 return out+'</g>';
}


function paintCityBase(m,p){
 const {W,H,slots,edges,family}=p,r=rng((m.seed||m.name)+'/city-art'),seed=m.seed||m.name;
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/>';
 const land=atlasBlob(W/2,H/2,W*.49,H*.48,r,28);
 s+=atlasPolygon(land,'#e1dfc5','#a49c7c',1)+inkOutline(land,seed+'/city-outline','#918a6d',1.2);
 // Every ordinary lane is illustrative. The confirmed routes are drawn separately.
 const wet=m.nodes.some(n=>/水域|港口|河流|湖泊|水乡|水鄉|码头|碼頭/.test(n.t+' '+n.n));
 if(wet){const pts=Array.from({length:13},(_,i)=>[Math.round(W*(.18+.06*Math.sin(i*.66+p.phase))),Math.round(H*i/12)]),d='M'+pts.map(q=>q.join(' ')).join('L');s+=line(d,'#819c92',30)+line(d,'#acc6b9',24)+line(d,'#d8e1c9',1.4);}
 // Plot blocks along the road network, not around isolated location labels.
 const plots=[],nodeNear=(x,y)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<33);
 const distance=(x,y,A,B)=>{const dx=B.x-A.x,dy=B.y-A.y,t=Math.max(0,Math.min(1,((x-A.x)*dx+(y-A.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-A.x-dx*t,y-A.y-dy*t);};
 for(const e of edges){
  const A=e.a,B=e.b,dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy);if(len<40)continue;
  const ux=dx/len,uy=dy/len,angle=Math.atan2(dy,dx)*180/Math.PI;
  for(let q=19;q<len-14;q+=18+r()*9)for(const sign of [-1,1]){
   const off=(e.major?19:15)+r()*8,x=A.x+ux*q-uy*off*sign,y=A.y+uy*q+ux*off*sign;
   if(plots.length>=420||x<35||y<35||x>W-35||y>H-35||nodeNear(x,y)||plots.some(o=>Math.hypot(o.x-x,o.y-y)<17)||edges.some(o=>o!==e&&distance(x,y,o.a,o.b)<10))continue;
   if(wet&&Math.abs(x-W*(.18+.06*Math.sin(y/H*12*.66+p.phase)))<23)continue;
   plots.push({x,y,angle,w:10+r()*10,h:8+r()*7,green:r()<.13});
  }
 }
 for(const e of edges){const d=atlasCurve(e.a,e.b,0);s+=line(d,'#ad9b79',e.major?15:9)+line(d,'#f3e9d0',e.major?11:6);}
 for(const q of plots){if(q.green){s+=tree(q.x,q.y,.42+r()*.17);continue;}const {x,y,w,h,angle}=q;
 s+='<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect x="'+(-w/2+1)+'" y="'+(-h/2+2)+'" width="'+w+'" height="'+h+'" fill="#958365" opacity=".25"/><rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" fill="'+(r()<.27?'#a0a88b':'#c1ad89')+'" stroke="#807458" stroke-width=".8"/><path d="M'+(-w/2)+' 0H'+w/2+'M'+(-w/2)+' '+(-h/2)+'L0 0L'+w/2+' '+(-h/2)+'" fill="none" stroke="#eee1bf" stroke-width=".7"/></g>';
 }
 for(const n of p.nodes){if(/园林|園林|花园|花園/.test(n.n+' '+n.t)){for(let j=0;j<4;j++){let a=j*1.57+.5;s+=tree(n.x+Math.cos(a)*27,n.y+Math.sin(a)*22,.6);}}}
 return s;
}

function paintWorldBase(m,p){
 const {W,H,family,phase}=p,r=rng((m.seed||m.name)+'/world-art'),seed=m.seed||m.name;
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/>';
 const near=(x,y,d)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d);
 // Continuous regional relief is generated from seed-driven ridges, basins and
 // grouped terrain. Coastline/water is illustrative and only used with water clues.
 const water=m.nodes.some(n=>/水域|港口|海岸|海岛|海島|江河|河流|湖泊/.test(n.n+' '+n.t));
 const ridges=[],regions=[];
 if(family===0){for(let i=0;i<3;i++)ridges.push([W*(.17+.32*i),H*(.22+r()*.55),W*.18,H*.20]);}
 else if(family===1){ridges.push([W*.23,H*.28,W*.25,H*.22],[W*.75,H*.73,W*.23,H*.22]);}
 else if(family===2){for(let i=0;i<6;i++){let a=i*6.283/6+phase;ridges.push([W/2+Math.cos(a)*W*.33,H/2+Math.sin(a)*H*.33,W*.15,H*.15]);}}
 else if(family===3){for(let i=0;i<4;i++)ridges.push([W*(.25+.15*i),H*(.16+.22*i),W*.19,H*.20]);}
 else if(family===4){for(let i=0;i<5;i++)ridges.push([W*(.13+r()*.74),H*(.15+r()*.70),W*.13,H*.16]);}
 else{for(let i=0;i<4;i++)ridges.push([W*(.17+.22*i),H*(.45+.21*Math.sin(i*1.4+phase)),W*.19,H*.16]);}
 for(const n of p.nodes)if(/山地|山脉|山脈/.test(n.t+' '+n.n))ridges.push([n.x,n.y,64,50]);
 const land=atlasBlob(W/2,H/2,W*.48,H*.46,r,36);s+=atlasPolygon(land,'#e4dfc5','#a7a286',.8);
 for(let i=0;i<Math.min(ridges.length,18);i++){const [cx,cy,rx,ry]=ridges[i],pts=atlasBlob(cx,cy,rx,ry,r,18);s+=atlasPolygon(pts,'#c8cfb0','#98a084',.7);
  const clip='pm-ridge-'+i;s+='<defs><clipPath id="'+clip+'"><polygon points="'+pts.map(q=>q.join(',')).join(' ')+'"/></clipPath></defs><g clip-path="url(#'+clip+')">';
  for(let j=0;j<Math.min(27,Math.floor(rx*ry/420));j++){const x=cx+(r()-.5)*rx*2,y=cy+(r()-.5)*ry*2;if(!near(x,y,28))s+=mountainMark(x,y,.46+r()*.60,r);}
  s+='</g>';
 }
 if(water){
  const pts=Array.from({length:15},(_,i)=>{let t=i/14;return family===1||family===5?[W*t,H*(.40+.15*Math.sin(t*5+phase))]:[W*(.46+.17*Math.sin(t*6+phase)),H*t];});
  const d='M'+pts.map(q=>q.map(v=>Math.round(v)).join(' ')).join('L');s+=line(d,'#769a8d',13)+line(d,'#adc4b3',9)+line(d,'#dbe4ca',1);
  for(const n of p.nodes.filter(n=>/水域|湖泊|湖|海/.test(n.t+' '+n.n)).slice(0,8)){const q=atlasBlob(n.x,n.y,50+r()*20,28+r()*16,r,16);s+=atlasPolygon(q,'#a4bfb5','#75998e',1);}
 }
 for(let i=0;i<18;i++){let x=50+r()*(W-100),y=55+r()*(H-110);if(near(x,y,50)||ridges.some(([a,b,rx,ry])=>((x-a)/rx)**2+((y-b)/ry)**2<.7))continue;
  for(let j=0;j<5;j++){const xx=x+(r()-.5)*45,yy=y+(r()-.5)*34;if(!near(xx,yy,32))s+=tree(xx,yy,.45+r()*.25);}
 }
 // Light engraved regional boundaries, distinct from recorded travel roads.
 for(const n of p.nodes.filter(n=>/地区|地區|州城/.test(n.t)).slice(0,16)){const q=atlasBlob(n.x,n.y,42+r()*22,32+r()*18,r,12);s+='<polygon points="'+q.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#a39876" stroke-width="1" stroke-dasharray="4 5"/>';}
 return s;
}



/* City geography is a derived display plan; the engine protocol and saved
   places remain untouched. Water corridors require explicit story evidence. */
function cityProfile(m,parent){
 const own=[m.name,...(m.nodes||[]).map(n=>[n.n,n.t,n.d].join(' '))].join(' '),context=[m.name,parent?.n,parent?.d].join(' ');
 if(/海港|滨海|濱海|海滨|海濱|海岸|渔港|漁港|沿海|海湾|海灣|海码头|海碼頭/.test(context)||/海港|海岸|海湾|海灣/.test(own))return 'port';
 if(/水乡|水鄉|水城|河谷城|沿河|运河|運河|河道|水网|水網|河流|江畔|河畔|渡口|码头|碼頭/.test(context+' '+own))return 'river';
 if(/山城|山寨|依山|山间|山間|山谷|山坡|山地/.test(context)||/山寨|山城|依山/.test(own))return 'hill';
 if(/沙漠|戈壁|荒漠|大漠|绿洲|綠洲|土筑|土築|夯土|土坯/.test(context))return 'dry';
 return 'classic';
}
function shapeRegionalCity(data,profile){
 if(!data?.cityVersion||profile==='classic')return data;
 const flat=a=>a.flatMap(p=>p.map(v=>Math.round(v))),pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
 const clamp=v=>Math.max(0,Math.min(1000,v));
 const transform=(p,side=0)=>{
  let [x,y]=p;
  if(profile==='river'){x=side<0?x*.91:545+(x-500)*.91;}
  else if(profile==='port')x=30+x*.70;
  else if(profile==='hill'){const u=(x-500)/500,v=(y-500)/500;x=500+u*(400-52*Math.abs(v))+55*Math.sin(v*2.5);y=500+v*400+65*Math.sin(u*2.4);}
  else if(profile==='dry'){x=500+(x-500)*.84;y=500+(y-500)*.84;}
  return [clamp(x),clamp(y)];
 };
 const clip=(poly,side)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=p=>side<0?p[0]<=500:p[0]>=500;if(inside(a))out.push(a);if(inside(a)!==inside(b)){const t=(500-a[0])/(b[0]-a[0]);out.push([500,a[1]+(b[1]-a[1])*t]);}}return out;};
 const sides=profile==='river'?[-1,1]:[0],blocks=[],roads=[],buildings=[],parks=[],bridges=[],rims=[],roofArt=[];
 for(const side of sides){
  const rim=profile==='river'?clip(pairs(data.rim),side):pairs(data.rim);
  if(rim.length>=3)rims.push(flat(rim.map(p=>transform(p,side))));
  for(const b of data.blocks){const poly=profile==='river'?clip(pairs(b.points),side):pairs(b.points);if(poly.length>=3){
   const area=Math.abs(poly.reduce((sum,a,i)=>{const z=poly[(i+1)%poly.length];return sum+a[0]*z[1]-z[0]*a[1];},0))/2;
   if(area>80)blocks.push({...b,points:flat(poly.map(p=>transform(p,side)))});
  }}
 }
 const crossings=[];
 for(const e of data.roads){
  const [a,b]=pairs(e.points);
  if(profile==='river'){
   const sa=a[0]<500?-1:1,sb=b[0]<500?-1:1;
   if(sa===sb){roads.push({...e,points:flat([transform(a,sa),transform(b,sb)])});continue;}
   const t=(500-a[0])/(b[0]-a[0]),mid=[500,a[1]+(b[1]-a[1])*t],left=transform(mid,-1),right=transform(mid,1);
   for(const [p,side] of [[a,sa],[b,sb]]){const u=transform(p,side),v=transform(mid,side);if(Math.hypot(u[0]-v[0],u[1]-v[1])>1)roads.push({...e,points:flat([u,v])});}
   crossings.push({y:mid[1],width:e.width,points:flat([left,right]),outer:e.outer});
  }else roads.push({...e,points:flat([transform(a),transform(b)])});
 }
 if(profile==='river'){
  crossings.sort((a,b)=>Number(a.outer)-Number(b.outer)||b.width-a.width||Math.abs(a.y-500)-Math.abs(b.y-500));
  for(const e of crossings){if(bridges.length===3)break;if(bridges.some(b=>Math.abs(b[1]-e.y)<130))continue;bridges.push(e.points);}
  if(!bridges.length)return data;
 }
 for(const [i,b] of data.buildings.entries()){
  const [x,y,w,h,angle,kind]=b,rad=Math.hypot(w,h)/2+3;
  if(profile==='river'&&Math.abs(x-500)<rad+7)continue;
  const side=x<500?-1:1,a=transform([x,y],side),r=angle*Math.PI/180,z=transform([x+Math.cos(r),y+Math.sin(r)],side),theta=Math.atan2(z[1]-a[1],z[0]-a[0])*180/Math.PI;
  const factor=profile==='port'?.70:profile==='hill'?.68:profile==='dry'?.84:.91;
  buildings.push([...a.map(Math.round),w*factor,h*factor,Math.round(theta),kind]);roofArt.push(data.art?.roofs?.[i]);
 }
 for(const [x,y,k] of data.parks){if(profile==='river'&&Math.abs(x-500)<28)continue;parks.push([...transform([x,y],x<500?-1:1).map(Math.round),k]);}
 const water=profile==='river'?[455,545]:profile==='port'?[745,1000]:null;
 return {...data,regionalProfile:profile,rims,blocks,roads,buildings,parks,bridges,water,art:{...data.art,roofs:roofArt}};
}
/* Functional districts describe the existing story places. The inferred
   decorative blocks never become named places or persisted plot facts. */
function cityFortification(m,parent,profile){
 if(!['classic','dry'].includes(profile))return 'none';
 const t=[m.name,parent?.n,parent?.t,parent?.d,...(m.nodes||[]).map(n=>[n.n,n.t,n.d].join(' '))].join(' ');
 if(/无城墙|無城牆|没有城墙|沒有城牆|不设城墙|不設城牆/.test(t))return 'none';
 if(!/皇城|皇宫|皇宮|城墙|城牆|城门|城門|护城河|護城河|内城|內城|外城|都城/.test(t))return 'none';
 return /护城河|護城河/.test(t)&&!/无护城河|無護城河|没有护城河|沒有護城河/.test(t)?'moat':'wall';
}
function fortifyCity(data,mode){
 if(mode==='none'||!data?.cityVersion||data.water||data.regionalProfile==='hill')return data;
 const pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
 const scale=.70,move=p=>p.map(v=>Math.round(500+(v-500)*scale)),transform=a=>pairs(a).map(move).flat();
 const rim=pairs(transform(data.rim)),cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const inside=p=>rim.every((v,i)=>cross(v,rim[(i+1)%rim.length],p)>=-1e-5);
 const dist=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v||1)));return Math.hypot(p[0]-a[0]-u*t,p[1]-a[1]-v*t);};
 const roads=data.roads.map(e=>({...e,points:transform(e.points)})),boundary=roads.filter(e=>e.outer).flatMap(e=>pairs(e.points));
 const gates=[];
 for(const [dir,u,v] of [['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]){
  let hit=null;
  for(let i=0;i<rim.length;i++){const a=rim[i],b=rim[(i+1)%rim.length],dx=b[0]-a[0],dy=b[1]-a[1],den=u*dy-v*dx;if(Math.abs(den)<1e-9)continue;
   const t=((a[0]-500)*dy-(a[1]-500)*dx)/den,k=((a[0]-500)*v-(a[1]-500)*u)/den;
   if(t>0&&k>=-1e-7&&k<=1+1e-7&&(!hit||t<hit.t))hit={t,i,p:[500+t*u,500+t*v]};
  }
  if(!hit)return data;
  const p=hit.p,junction=[...boundary].sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1]))[0];
  if(!junction)return data;gates.push({dir,p,i:hit.i,junction,out:p.map(c=>500+(c-500)*1.30),angle:Math.atan2(v,u)*180/Math.PI});
 }
 const outerRim=rim.map(p=>p.map(v=>500+(v-500)*(mode==='moat'?1.12:1))),exterior=[];
 for(let y=65;y<=935;y+=48)for(let x=65;x<=935;x+=48){const p=[x,y];if(inside(p)||Math.min(...rim.map((a,i)=>dist(p,a,rim[(i+1)%rim.length])))<(mode==='moat'?68:42)||gates.some(g=>dist(p,g.p,g.out)<35))continue;exterior.push(p);}
 return {...data,rim:rim.flat(),rims:[rim.flat()],blocks:data.blocks.map(b=>({...b,points:transform(b.points)})),roads,buildings:data.buildings.map(b=>[...move(b.slice(0,2)),b[2]*scale,b[3]*scale,b[4],b[5]]),parks:data.parks.map(b=>[...move(b.slice(0,2)),b[2]]),fortification:{mode,rim,outerRim,gates,exterior}};
}
function cityBoundaryRoute(A,B,fort,W,H){
 if(!fort)return null;
 const norm=p=>[p.x/W*1000,p.y/H*1000],a=norm(A),b=norm(B),rim=fort.rim;
 const cross=(u,v,p)=>(v[0]-u[0])*(p[1]-u[1])-(v[1]-u[1])*(p[0]-u[0]);
 const inside=(p,poly=rim)=>poly.every((v,i)=>cross(v,poly[(i+1)%poly.length],p)>=-.01);
 const outer=fort.mode==='moat'?fort.outerRim:rim;
 // Exterior segments must not enter the wall or moat envelope. Only
 // designated gate connectors may cross that envelope.
 const cuts=(a,b,poly)=>{
  let lo=0,hi=1;for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],x=cross(u,v,a)-.01,y=cross(u,v,b)-.01;
   if(x<=0&&y<=0)return false;if(x>0&&y>0)continue;const t=x/(x-y);if(x<=0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>=hi)return false;}
  return hi-lo>1e-8;
 };
 if(inside(a)&&inside(b))return [a,b];
 const expanded=rim.map(p=>p.map(v=>500+(v-500)*(fort.mode==='moat'?1.25:1.10)));
 const vertices=[a,b,...expanded,...fort.gates.flatMap(g=>[g.p,g.out])],N=vertices.length;
 const gatePairs=new Set(fort.gates.map((_,i)=>{const j=2+expanded.length+i*2;return j+':'+(j+1);}));
 const allowed=(i,j)=>{
  if(gatePairs.has(i+':'+j))return true;
  const u=vertices[i],v=vertices[j],ui=inside(u),vi=inside(v);if(ui&&vi)return true;
  if(ui||vi)return false;
  return !cuts(u,v,outer);
 };
 const dist=Array(N).fill(Infinity),prev=Array(N).fill(-1),seen=new Set();dist[0]=0;
 for(let k=0;k<N;k++){let i=-1;for(let j=0;j<N;j++)if(!seen.has(j)&&(i<0||dist[j]<dist[i]))i=j;if(i<0||!Number.isFinite(dist[i]))break;if(i===1)break;seen.add(i);
  for(let j=0;j<N;j++){if(j===i||seen.has(j)||!allowed(Math.min(i,j),Math.max(i,j)))continue;const z=dist[i]+Math.hypot(vertices[i][0]-vertices[j][0],vertices[i][1]-vertices[j][1]);if(z<dist[j]){dist[j]=z;prev[j]=i;}}
 }
 if(!Number.isFinite(dist[1]))return [];
 const out=[];for(let i=1;i>=0;i=prev[i])out.push(vertices[i]);return out.reverse();
}
function cityBoundaryArt(m,p,data){
 const fort=data.fortification;if(!fort)return {ground:'',walls:''};
 const sx=p.W/1000,sy=p.H/1000,scale=Math.min(sx,sy),f=v=>Math.round(v*10)/10,pt=a=>f(a[0]*sx)+' '+f(a[1]*sy),path=a=>'M'+a.map(pt).join('L'),r=rng((m.seed||m.name)+'/outskirts');
 let ground='<g class="pm-city-outskirts">',walls='<g class="pm-city-fortification">';
 for(const [i,q] of fort.exterior.entries()){const [x,y]=q;if(p.nodes.some(n=>Math.hypot(n.x-x*sx,n.y-y*sy)<35*scale)||r()>.40)continue;
  const t='translate('+pt(q)+') scale('+f(scale*(.65+r()*.30))+')';
  if(data.regionalProfile==='dry')ground+='<g transform="'+t+'"><path d="M-14 4Q-4 -7 15 4M-11 9Q0 4 12 9" stroke="#b39b73" fill="none" stroke-width="1.3"/></g>';
  else if(i%3===0)ground+='<g transform="'+t+'"><rect x="-16" y="-11" width="32" height="22" rx="2" fill="#c9cda4" stroke="#a9b28a"/><path d="M-16 -4H16M-16 3H16M-5 -11V11M6 -11V11" stroke="#9fac81" fill="none" stroke-width=".8"/></g>';
  else ground+='<g transform="'+t+'"><ellipse rx="18" ry="10" fill="#d4d8b8" opacity=".65"/><circle cx="-9" cy="-1" r="4" fill="#9aaf87"/><circle cx="1" cy="-5" r="5" fill="#8fa57c"/><circle cx="10" cy="4" r="4" fill="#a4b38d"/></g>';
 }
 ground+='</g>';
 const split=(poly,gap,k=1)=>{
  let out='';for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),cuts=[];
   for(const g of fort.gates){const q=g.p.map(v=>500+(v-500)*k),u=b[0]-a[0],v=b[1]-a[1],t=((q[0]-a[0])*u+(q[1]-a[1])*v)/(len*len||1),d=Math.hypot(q[0]-a[0]-u*Math.max(0,Math.min(1,t)),q[1]-a[1]-v*Math.max(0,Math.min(1,t)));if(d<2)cuts.push([Math.max(0,t-gap/len),Math.min(1,t+gap/len)]);}
   cuts.sort((a,b)=>a[0]-b[0]);let from=0;const point=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(const [l,r] of [...cuts,[1,1]]){if(l>from)out+=path([point(from),point(l)]);from=Math.max(from,r);}
  }return out;
 };
 if(fort.mode==='moat'){const d=split(fort.outerRim,16,1.12);ground+='<path class="pm-city-moat" d="'+d+'" stroke="#86a99b" stroke-width="'+f(18*scale)+'" fill="none"/><path d="'+d+'" stroke="#b3cbb9" stroke-width="'+f(12*scale)+'" fill="none"/>';}
 for(const g of fort.gates){const d=path([g.junction,g.p,g.out]);walls+=line(d,'#a99a7a',8*scale)+line(d,'#eee0bd',5*scale);}
 const wall=split(fort.rim,12);walls+='<path class="pm-city-wall" d="'+wall+'" stroke="#80755c" stroke-width="'+f(7*scale)+'" fill="none" stroke-linejoin="round"/><path d="'+wall+'" stroke="#c3b292" stroke-width="'+f(4*scale)+'" fill="none"/>';
 for(const g of fort.gates){walls+='<g class="pm-city-gate" transform="translate('+pt(g.p)+') rotate('+f(g.angle+90)+') scale('+f(scale)+')"><path d="M-14 -5H-5V5H-14ZM5 -5H14V5H5Z" fill="#bbab8a" stroke="#786e56"/><path d="M-15 -5L0 -12L15 -5Z" fill="#7c9078" stroke="#5f745f"/></g>';}
 for(const n of p.nodes){const role=cityFunction(n);if(!['burial','hunt'].includes(role))continue;const x=n.x/sx,y=n.y/sy;if(!fort.exterior.some(q=>Math.hypot(q[0]-x,q[1]-y)<2))continue;
  const z=role==='burial'?'<path d="M-16 2q5 -9 10 0ZM6 2q5 -9 10 0ZM-5 12q5 -9 10 0Z" fill="#a9a189" stroke="#89836d" stroke-width=".8"/>':'<circle cx="-15" cy="5" r="5" fill="#94a981"/><circle cx="12" cy="6" r="5" fill="#8ea47b"/><circle cx="0" cy="12" r="4" fill="#9eb18b"/>';
  ground+='<g class="pm-city-outside-'+role+'" transform="translate('+f(n.x)+' '+f(n.y+10*scale)+') scale('+f(scale)+')">'+z+'</g>';
 }
 return {ground,walls:walls+'</g>'};
}
// Detailed building vocabulary is separate from district land use.
// A named district mentioning shops does not become a single shop.
function cityBuildingKind(n){
 const name=String(n.n||''),type=String(n.t||''),desc=String(n.d||'');
 if(/城区|城區|地区|地區|街道|街市/.test(type)||/王府区|王府區|^[东西南北東](?:城|市)$/.test(name))return '';
 const match=v=>{
  if(/王府|侯府|王[旧舊新]府|国公府|國公府/.test(v))return 'estate';
  if(/书院|書院|学宫|學宮|学堂|學堂|国子监|國子監/.test(v))return 'academy';
  if(/青楼|青樓|风月场所|風月場所|歌舞坊|乐坊|樂坊/.test(v))return 'music';
  if(/戏楼|戲樓|戏台|戲臺|戏院|戲院|戏班|戲班/.test(v))return 'theatre';
  if(/茶馆|茶館|茶楼|茶樓|茶肆/.test(v))return 'tea';
  if(/酒楼|酒樓|酒馆|酒館|酒肆|食肆|饭馆|飯館/.test(v))return 'restaurant';
  if(/钱庄|錢莊|票号|票號|银号|銀號/.test(v))return 'bank';
  if(/客栈|客棧|旅店|旅舍/.test(v))return 'inn';
  if(/绣坊|繡坊|布庄|布莊|裁缝|裁縫|织坊|織坊/.test(v))return 'textile';
  if(/书铺|書鋪|书肆|書肆|书斋|書齋|书屋|書屋/.test(v))return 'bookshop';
  if(/寺庙|寺廟|道观|道觀|禅院|禪院|[寺庙廟]$/.test(v))return 'temple';
  if(/官署|衙门|衙門|府衙|御天司/.test(v))return 'office';
  if(/商铺|商鋪|古董铺|古董鋪|药铺|藥鋪|店铺|店鋪|商馆|商館|[铺鋪]$/.test(v))return 'shop';
  return '';
 };
 return match(name)||match(type)||(/楼馆|樓館|商铺|商鋪|居所|其他/.test(type)?match(desc):'')||(/[楼樓阁閣台臺]$/.test(name)&&/楼馆|樓館/.test(type)?'pavilion':'');
}
// Front-elevation miniatures have different structural features, not
// just alternate pigments. Their bounds fit the original map node hitbox.
function cityBuildingSymbol(kind,seed){
 if(!kind)return '';
 const r=rng(seed+'/building/'+kind),q=getQuality(),f=v=>Math.round(v*10)/10;
 const colors={estate:'#788974',academy:'#758d7e',music:'#a68d7b',theatre:'#9b8068',tea:'#87977c',restaurant:'#9a896b',bank:'#78857c',inn:'#8e947a',textile:'#a28b78',bookshop:'#7c9283',temple:'#a28e63',office:'#79867a',shop:'#8f987e',pavilion:'#84917c'};
 const roof=colors[kind];if(!roof)return '';
 const ink='#716b57',wall='#ded0af';
 const body=(x,y,w,h,tiers=1)=>{
  const a=w/2,top=y-h,base=y,peak=w*.23;
  let out='<path d="M'+f(x-a)+' '+f(top)+'H'+f(x+a)+'V'+base+'H'+f(x-a)+'Z" fill="'+wall+'" stroke="'+ink+'" stroke-width=".8"/>';
  for(let i=0;i<tiers;i++){const yy=top+i*h/tiers,ww=a+(tiers-i)*.7;out+='<path d="M'+f(x-ww-3)+' '+f(yy+1)+'Q'+f(x-ww*.5)+' '+f(yy-peak*.3)+' '+x+' '+f(yy-peak)+'Q'+f(x+ww*.5)+' '+f(yy-peak*.3)+' '+f(x+ww+3)+' '+f(yy+1)+'L'+f(x+ww)+' '+f(yy+3)+'H'+f(x-ww)+'Z" fill="'+roof+'" stroke="'+ink+'" stroke-width=".8"/>';
   if(q!=='light')out+='<path d="M'+f(x-ww+2)+' '+f(yy+2)+'Q'+x+' '+f(yy-peak*.55)+' '+f(x+ww-2)+' '+f(yy+2)+'" fill="none" stroke="#e5d5b3" stroke-width=".6"/>';
   if(i<tiers-1)out+='<path d="M'+f(x-a+3)+' '+f(yy+5)+'v'+f(h/tiers-5)+'M'+f(x+a-3)+' '+f(yy+5)+'v'+f(h/tiers-5)+'" stroke="'+ink+'" stroke-width="1"/>';
  }
  out+='<path d="M'+f(x-3)+' '+base+'v-7h6v7M'+f(x-a+4)+' '+f(base-5)+'v-4M'+f(x+a-4)+' '+f(base-5)+'v-4" fill="#9a8668" stroke="'+ink+'" stroke-width=".65"/>';return out;
 };
 const sign=(x,y)=>'<path d="M'+x+' '+y+'v9" stroke="'+ink+'"/><rect x="'+(x-2.5)+'" y="'+(y+1)+'" width="5" height="7" rx=".5" fill="#c5a078" stroke="'+ink+'" stroke-width=".6"/>';
 const fence='<path d="M-25 13V7H-7V12M7 12V7H25V13" fill="none" stroke="#9a896b" stroke-width="2.5"/>';
 let a='<ellipse cy="13" rx="26" ry="4" fill="#a89d78" opacity=".18"/>';
 if(kind==='estate')a+=body(-15,6,13,13)+body(15,6,13,13)+body(0,1,24,20)+fence+body(0,13,14,8);
 else if(kind==='academy')a+=body(-16,9,11,10)+body(16,9,11,10)+body(0,3,29,15)+'<path d="M-21 12H21M-18 8V15M18 8V15" stroke="#9c8e70"/><circle cx="-23" cy="4" r="3.5" fill="#91a582"/><circle cx="23" cy="4" r="3.5" fill="#91a582"/>';
 else if(kind==='music')a+=body(-15,11,12,12)+body(15,11,12,12)+body(0,11,28,25,2)+'<path d="M-11 -3H11M-11 -1H11M-8 -3v5M0 -3v5M8 -3v5" stroke="#a0886c" fill="none"/>'+[-13,13].map(x=>'<circle cx="'+x+'" cy="3" r="2.5" fill="#bd8f78" stroke="#9f7965" stroke-width=".6"/>').join('');
 else if(kind==='theatre')a+=body(0,1,34,19)+'<path d="M-20 2H20V10H-20Z" fill="#c3a783" stroke="'+ink+'"/><path d="M-14 -2V8M14 -2V8M-15 1H15" stroke="'+ink+'" stroke-width="1.4"/><path d="M-11 2Q0 9 11 2" fill="none" stroke="#b38b73" stroke-width="2"/>';
 else if(kind==='tea')a+=body(0,4,31,18)+body(-19,11,10,8)+'<path d="M-18 9H22M-16 5V13M20 5V13" stroke="'+ink+'" stroke-width="1.1"/>'+sign(19,-8)+'<circle cx="8" cy="10" r="3" fill="#b8a384"/>';
 else if(kind==='restaurant')a+=body(0,11,34,24,2)+sign(22,-13)+'<path d="M-20 8H19" stroke="#ad9473" stroke-width="1.8"/>';
 else if(kind==='bank')a+=body(0,10,29,17)+fence+'<path d="M-18 2H18M-9 1V9M9 1V9" stroke="#81765e" stroke-width="1.4"/><rect x="-6" y="-10" width="12" height="4" rx=".7" fill="#b49b70" stroke="#837453" stroke-width=".6"/>';
 else if(kind==='inn')a+=body(-14,9,15,12)+body(13,3,20,19)+fence+sign(-22,-7);
 else if(kind==='textile')a+=body(0,5,32,17)+'<path d="M-20 2H20V9H-20Z" fill="#bda487" stroke="'+ink+'" stroke-width=".6"/>'+[-14,-5,4,13].map((x,i)=>'<rect x="'+x+'" y="3" width="5" height="10" fill="'+['#bc9784','#879f90','#c2af85','#a6a2bd'][i]+'" stroke="#8f806c" stroke-width=".45"/>').join('');
 else if(kind==='bookshop')a+=body(0,8,29,17)+'<path d="M-13 0H13V8H-13ZM-8 0V8M-3 0V8M3 0V8M8 0V8" fill="#bda987" stroke="#86775e" stroke-width=".7"/>'+sign(18,-6);
 else if(kind==='temple')a+=body(-17,8,11,10)+body(17,8,11,10)+body(0,0,27,19)+body(0,12,18,8);
 else if(kind==='office')a+=body(0,3,31,16)+fence+body(0,12,17,9)+'<path d="M-20 7V-3H-15V2H-20M20 7V-3H15V2H20" fill="#a8926c" stroke="#837453" stroke-width=".7"/>';
 else if(kind==='pavilion')a+=body(0,12,27,25,3)+'<path d="M-19 12H19M-16 9V15M16 9V15" stroke="'+ink+'" stroke-width="1.3"/>';
 else a+=body(0,9,31,16)+sign(19,-5)+'<path d="M-19 2H19L16 7H-16Z" fill="#c5ad86" stroke="#8d7c60" stroke-width=".7"/>';
 // Seeded small trim variations do not alter the building's use.
 if(q==='fine')a+='<path d="M-22 15H'+f(-10+r()*5)+'M10 15H22" stroke="#a99a7a" stroke-width=".65"/>';
 return '<g class="pm-business-symbol pm-business-'+kind+'">'+a+'</g>';
}
function cityFunction(n){
 const name=String(n.n||''),type=String(n.t||''),desc=String(n.d||'');
 const match=t=>{
  if(/乱葬岗|亂葬崗|坟场|墳場|墓地|陵园|陵園|义冢|義塚|坟冢|墳塚/.test(t))return 'burial';
  if(/猎场|獵場|围场|圍場|猎苑|獵苑/.test(t))return 'hunt';
  if(/皇城|皇宫|皇宮|宫城|宮城|禁苑|禁宫|禁宮|宫殿|宮殿/.test(t))return 'palace';
  if(/王府|侯府|国公府|國公府|王[旧舊新]?府|贵族宅邸|貴族宅邸/.test(t))return 'estate';
  if(/书院|書院|学宫|學宮|国子监|國子監|学堂|學堂|藏书楼|藏書樓/.test(t))return 'academy';
  if(/寺庙|寺廟|道观|道觀|佛寺|禅院|禪院|[寺庙廟]$/.test(t))return 'temple';
  if(/官署|衙门|衙門|御史台|御史臺|府衙|县衙|縣衙|司署|钦天监|欽天監|御天司/.test(t))return 'office';
  if(/码头|碼頭|港口|货栈|貨棧|仓储|倉儲|粮仓|糧倉|渡口/.test(t))return 'warehouse';
  if(/市集|街市|集市|商铺|商鋪|商会|商會|钱庄|錢莊|酒楼|酒樓|客栈|客棧|茶楼|茶樓|戏楼|戲樓|绣坊|繡坊|[东西南北東西南北]市$/.test(t))return 'market';
  if(/园林|園林|花园|花園|别苑|別苑|园苑|園苑/.test(t))return 'garden';
  if(/民居|住宅|宅邸|居民|里坊|居所|内城|內城|外城/.test(t))return 'residential';
  return '';
 };
 const role=match(name)||match(type),kind=cityBuildingKind(n);return role||(kind&&['restaurant','tea','bank','inn','textile','bookshop','shop','music','theatre','pavilion'].includes(kind)?'market':'')||match(desc)||'';
}
function cityZonePlan(p,data){
 const {W,H,nodes}=p,sx=W/1000,sy=H/1000,span=Math.min(W/800,H/600);
 const inside=(x,y,poly)=>{let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const u=poly[i],v=poly[j];if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])b=!b;}return b;};
 const distance=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
 const zones=data.blocks.map((b,index)=>{const poly=Array.from({length:b.points.length/2},(_,i)=>[b.points[2*i]*sx,b.points[2*i+1]*sy]),cx=poly.reduce((a,v)=>a+v[0],0)/poly.length,cy=poly.reduce((a,v)=>a+v[1],0)/poly.length;
 return {index,poly,cx,cy,role:b.kind===1?'garden':b.kind===2?'plaza':'residential',source:null};});
 const roles=nodes.map(n=>({n,role:cityFunction(n)})).filter(a=>a.role);
 const rank={palace:0,hunt:1,burial:2,estate:3,academy:4,temple:5,office:6,warehouse:7,market:8,garden:9,residential:10};
 const anchors=roles.sort((a,b)=>Number(!!b.n.cityCore)-Number(!!a.n.cityCore)||rank[a.role]-rank[b.role]||String(a.n.id).localeCompare(String(b.n.id)));
 // One block has one controlling anchor. Districts can extend locally,
 // but cannot overwrite another explicit place's primary block.
 const primary=new Map(),unmatched=[];
 for(const {n,role} of anchors){
  if(data.water&&n.x>data.water[0]*sx&&n.x<data.water[1]*sx){unmatched.push(n.id);continue;}
  const eligible=zones.filter(z=>!primary.has(z.index)&&(!data.water||((n.x<=data.water[0]*sx)===(z.cx<=data.water[0]*sx))));
  const score=z=>inside(n.x,n.y,z.poly)?-1:Math.min(...z.poly.map((v,i)=>distance(n.x,n.y,v,z.poly[(i+1)%z.poly.length])));
  eligible.sort((a,b)=>score(a)-score(b)||Math.hypot(a.cx-n.x,a.cy-n.y)-Math.hypot(b.cx-n.x,b.cy-n.y)||a.index-b.index);
  const z=eligible[0];if(!z||score(z)>48*span){unmatched.push(n.id);continue;}z.role=role;z.source=n.id;primary.set(z.index,n.id);
 }
 const broad=anchors.filter(a=>/皇城|王府区|王府區|猎场|獵場|围场|圍場|城区|城區|内城|內城|外城|[东西南北東]市$/.test(String(a.n.n||'')+' '+String(a.n.t||'')));
 for(const z of zones){if(primary.has(z.index))continue;
  let best=null,cost=Infinity;
  for(const a of broad){if(![...primary.values()].includes(a.n.id))continue;const d=Math.hypot(a.n.x-z.cx,a.n.y-z.cy);if(d>95*span||data.water&&((a.n.x<=data.water[0]*sx)!==(z.cx<=data.water[0]*sx)))continue;if(d<cost){cost=d;best=a;}}
  if(best){z.role=best.role;z.source=best.n.id;}
 }
 const find=(x,y)=>zones.find(z=>inside(x,y,z.poly));
 for(const z of zones){const n=nodes.find(n=>n.id===primary.get(z.index));z.business=n&&z.role==='market'?cityBuildingKind(n):'';}
 // A precinct may claim neighboring unassigned blocks, but only across
 // removable minor lanes. Keep major roads, outer streets and other anchors.
 const compounds=[],claimed=new Set(),removedRoads=new Set(),roadKey=(a,b)=>[a.join(','),b.join(',')].sort().join('|');
 const edges=new Map(),roadIndex=new Map();
 for(const [i,e] of data.roads.entries()){const a=[e.points[0]*sx,e.points[1]*sy],b=[e.points[2]*sx,e.points[3]*sy];roadIndex.set(roadKey(a,b),i);}
 for(const z of zones)for(let i=0;i<z.poly.length;i++){const a=z.poly[i],b=z.poly[(i+1)%z.poly.length],key=roadKey(a,b);if(!edges.has(key))edges.set(key,{a,b,cells:[],road:roadIndex.get(key)});edges.get(key).cells.push(z.index);}
 const neighbors=zones.map(()=>[]);
 for(const e of edges.values())if(e.cells.length===2&&e.road!==undefined){const r=data.roads[e.road];if(!r.outer&&r.width<10){const [a,b]=e.cells;neighbors[a].push(b);neighbors[b].push(a);}}
 // Check connectivity of every original road vertex component after
 // removals; a whole internal vertex may disappear, never strand a road.
 const components=skip=>{const adj=new Map();for(const [i,e] of data.roads.entries()){if(skip.has(i))continue;const a=e.points.slice(0,2).join(','),b=e.points.slice(2,4).join(',');if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);}
  const groups=new Map();let k=0;for(const a of adj.keys()){if(groups.has(a))continue;const queue=[a];groups.set(a,k);for(let j=0;j<queue.length;j++)for(const b of adj.get(queue[j]))if(!groups.has(b)){groups.set(b,k);queue.push(b);}k++;}return groups;};
 const original=components(new Set());
 const connected=skip=>{const map=components(skip),seen=new Map();for(const [v,k] of map){const o=original.get(v);if(seen.has(o)&&seen.get(o)!==k)return false;seen.set(o,k);}return true;};
 const core=nodes.find(n=>n.cityCore);
 const patrons=anchors.filter(a=>a.n===core||['estate','academy'].includes(a.role)&&!/王府区|王府區|城区|城區/.test(a.n.n||'')).slice(0,12);
 function fit(n,role,indices){
  const set=new Set(indices),boundary=[],internal=[];
  for(const e of edges.values()){const count=e.cells.filter(i=>set.has(i)).length;if(count===1)boundary.push(e);else if(count===2){if(e.road===undefined||data.roads[e.road].outer||data.roads[e.road].width>=10)return null;internal.push(e.road);}}
  if(indices.length>1&&(!internal.length||!connected(new Set([...removedRoads,...internal]))))return null;
  const points=[[n.x,n.y]];
  for(const i of indices){const z=zones[i],xs=z.poly.map(v=>v[0]),ys=z.poly.map(v=>v[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);points.push([z.cx,z.cy]);for(let j=1;j<=7;j++)for(let k=1;k<=7;k++)points.push([minX+(maxX-minX)*k/8,minY+(maxY-minY)*j/8]);}
  for(const e of edges.values())if(internal.includes(e.road))points.push([(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2]);
  let best=null,score=-Infinity;
  for(const [x,y] of points){
   if(!indices.some(i=>inside(x,y,zones[i].poly))&&!internal.some(i=>{const a=data.roads[i].points;return distance(x,y,[a[0]*sx,a[1]*sy],[a[2]*sx,a[3]*sy])<.001;}))continue;
   let r=Math.min((role==='palace'?118:76)*span,Math.min(...boundary.map(e=>distance(x,y,e.a,e.b)))-7*span);
   for(const other of nodes)if(other.id!==n.id)r=Math.min(r,Math.hypot(other.x-x,other.y-y)-21*span);
   for(const v of compounds)r=Math.min(r,Math.hypot(v.x-x,v.y-y)-v.r-4*span);
   if(data.water){const l=data.water[0]*sx,h=data.water[1]*sx;r=Math.min(r,x<=l?l-x:x>=h?x-h:0);}
   if(r<11*span||Math.hypot(n.x-x,n.y-y)>r+15*span)continue;
   // At least one removed lane must actually pass through the new site.
   if(indices.length>1&&!internal.some(i=>{const a=data.roads[i].points;return distance(x,y,[a[0]*sx,a[1]*sy],[a[2]*sx,a[3]*sy])<r*.48;}))continue;
   const value=r-Math.hypot(n.x-x,n.y-y)*.23;
   if(value>score){score=value;best={id:n.id,role,index:indices[0],indices:[...indices],internal:[...internal],x,y,r,width:r*1.08,height:r*1.48,courts:r>=32*span?3:r>=19*span?2:1,score:value};}
  }
  return best;
 }
 for(const {n,role} of patrons){
  const z=zones.find(v=>primary.get(v.index)===n.id&&v.role===role);if(!z||claimed.has(z.index))continue;
  let best=fit(n,role,[z.index]);
  // On warped or split waterfront geometry keep single-block mode until
  // irregular topology can be tested separately.
  if(!data.water&&data.regionalProfile!=='hill'){
   const may=i=>!claimed.has(i)&&(!primary.has(i)||primary.get(i)===n.id)&&(!zones[i].source||zones[i].source===n.id);
   const options=neighbors[z.index].filter(may).sort((a,b)=>Math.hypot(zones[a].cx-n.x,zones[a].cy-n.y)-Math.hypot(zones[b].cx-n.x,zones[b].cy-n.y)).slice(0,5);
   const sets=options.map(i=>[z.index,i]);
   if(role==='palace')for(const i of options)for(const j of [...new Set([...neighbors[i],...neighbors[z.index]])].filter(j=>j!==i&&j!==z.index&&may(j)).slice(0,4))sets.push([z.index,i,j]);
   for(const group of sets){const v=fit(n,role,group);if(v&&v.r>=(best?best.r*1.16:19*span)&&(!best||v.score>best.score+3*span))best=v;}
  }
  if(!best)continue;compounds.push(best);for(const i of best.indices){claimed.add(i);zones[i].role=role;zones[i].source=n.id;}for(const i of best.internal)removedRoads.add(i);
 }
 const palace=compounds.find(v=>v.role==='palace'&&v.id===core?.id)||null;
 // Choose inscribed decorative footprints, away from existing labels and
 // road edges. No need to add or alter any road or interactive node.
 for(const z of zones){
  const xs=z.poly.map(v=>v[0]),ys=z.poly.map(v=>v[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),points=[];
  for(let j=1;j<=5;j++)for(let i=1;i<=5;i++)points.push([minX+(maxX-minX)*i/6,minY+(maxY-minY)*j/6]);
  points.push([z.cx,z.cy]);z.lots=[];
  const max=claimed.has(z.index)?0:z.role==='market'?3:z.role==='residential'?2:1;
  for(let i=0;i<max;i++){let pick=null,best=0;for(const [x,y] of points){if(!inside(x,y,z.poly))continue;
   let clearance=Math.min(...z.poly.map((v,j)=>distance(x,y,v,z.poly[(j+1)%z.poly.length])))-5*span;
   for(const n of nodes)clearance=Math.min(clearance,Math.hypot(n.x-x,n.y-y)-25*span);
   for(const b of z.lots)clearance=Math.min(clearance,Math.hypot(b.x-x,b.y-y)-b.r-4*span);
   const radius=Math.min(clearance,(z.role==='palace'||z.role==='estate'?39:z.role==='market'?23:29)*span);
   if(radius>best){best=radius;pick={x,y,r:radius};}}
   if(!pick||best<10*span)break;z.lots.push(pick);
  }
 }
 return {zones,find,unmatched,palace,compounds,removedRoads:[...removedRoads]};
}
/* Imperial precinct drawn from its fitted dimensions, not an overlay
   that changes the street graph. Courtyards, gates and halls are illustrative. */
function imperialPrecinct(v,seed){
 if(!v)return '';
 if(v.role==='estate'||v.role==='academy')return civicCompound(v,seed);
 const q=getQuality(),r=rng(seed+'/palace/'+v.id),fmt=x=>Math.round(x*1000)/1000;
 const sc=v.height/100,w=v.width/sc,half=w/2,role=v.role||'palace',wall=role==='palace'?'#967b57':'#827d64',gold=role==='palace'?'#b99a60':role==='academy'?'#7d927f':'#87927a',dark=role==='palace'?'#8f7047':'#65765f',paper='#e9d6ae',brick='#b7a07a';
 const rect=(x,y,w,h,fill,stroke=wall,sw=.7)=>'<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" rx=".6" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const hall=(x,y,w,h,main=false)=>{
  const a=w/2,b=h/2;
  let out='<g class="pm-imperial-hall'+(main?' pm-imperial-main-hall':'')+'" transform="translate('+fmt(x)+' '+fmt(y)+')">';
  out+=rect(-a-2,-b-1,w+4,h+3,'#c3a77d',wall,.6)+rect(-a-1,-b,w+2,h+1.5,paper,wall,.55);
  out+='<path d="M'+fmt(-a)+' '+fmt(-b)+'H'+fmt(a)+'L'+fmt(a+1.1)+' 0L'+fmt(a)+' '+fmt(b)+'H'+fmt(-a)+'L'+fmt(-a-1.1)+' 0Z" fill="'+(main?gold:'#a99870')+'" stroke="'+dark+'" stroke-width=".9" stroke-linejoin="round"/><path d="M'+fmt(-a)+' 0H'+fmt(a)+'V'+fmt(b)+'H'+fmt(-a)+'Z" fill="'+dark+'" opacity=".38"/><path d="M'+fmt(-a)+' 0H'+fmt(a)+'M'+fmt(-a)+' '+fmt(-b)+'l3 '+fmt(b)+'l-3 '+fmt(b)+'M'+fmt(a)+' '+fmt(-b)+'l-3 '+fmt(b)+'l3 '+fmt(b)+'" fill="none" stroke="#f0dcb0" stroke-width=".7"/>';
  if(q!=='light'){let d='';for(let i=1;i<(main?8:5);i++){const xx=-a+2*a*i/(main?8:5);d+='M'+fmt(xx)+' '+fmt(-b*.78)+'V'+fmt(b*.78);}out+='<path class="pm-city-roof-tiles" d="'+d+'" fill="none" stroke="#e4ca94" stroke-width=".45" opacity=".7"/>';}
  if(main)out+=rect(-3,b+1,6,2.5,'#e6d5b3',wall,.45);
  return out+'</g>';
 };
 let a='<g class="'+(role==='palace'?'pm-imperial-precinct':'pm-large-compound pm-large-'+role)+'" data-blocks="'+(v.indices?.length||1)+'" data-courts="'+v.courts+'" transform="translate('+fmt(v.x)+' '+fmt(v.y)+') scale('+fmt(sc)+')">';
 a+=rect(-half,-50,w,100,'#dbc69c',wall,1.4)+rect(-half+2,-48,w-4,96,'#e6d4ae','#b7a27b',.65);
 a+=rect(-3,-43,6,88,'#f1e2bf','#d0b88c',.35);
 const rows=v.courts===3?[-32,-5,22]:v.courts===2?[-24,19]:[-12];
 const sideW=Math.max(3.2,w*.11);
 for(const [i,y] of rows.entries()){
  const main=i===Math.floor(rows.length/2),ww=w*(main?.57:.43),hh=main?9:7;
  a+=rect(-half+5,y-12,w-10,24,'#e9d9b7','#c5b18b',.45)+rect(-3,y-11,6,23,'#f3e5c3','#d4c39c',.3);
  a+=hall(0,y-5,ww,hh,main);
  if(v.courts>1||q!=='light'){a+=hall(-half+7.5,y+4,sideW,8)+hall(half-7.5,y+4,sideW,8);}
  if(i<rows.length-1){const div=(y+rows[i+1])/2;a+='<path d="M'+fmt(-half+3)+' '+fmt(div)+'H-4M4 '+fmt(div)+'H'+fmt(half-3)+'" fill="none" stroke="'+brick+'" stroke-width="1.3"/>';}
  if(q!=='light'){for(const x of [-half+11,half-11])a+='<circle cx="'+fmt(x)+'" cy="'+fmt(y+8)+'" r="'+fmt(1.2+r()*.5)+'" fill="#8d9e79" stroke="#798968" stroke-width=".4"/>';}
 }
 // South-facing gate, with the entrance kept visually open.
 a+='<path d="M'+fmt(-half)+' 50H-5M5 50H'+fmt(half)+'" stroke="'+wall+'" stroke-width="2" fill="none"/>'+hall(0,43,w*.34,5,true);
 for(const x of [-half+3,half-3])for(const y of [-47,47])a+=rect(x-1.5,y-1.5,3,3,'#a98a5a',wall,.55);
 return a+'</g>';
}
// Estate: enclosed domestic courts and a rear garden. Academy: wide
// teaching hall, study wings and open lecture court. All within the
// same fitted envelope; no alteration of reserved geometry.
function civicCompound(v,seed){
 const r=rng(seed+'/civic/'+v.id),q=getQuality(),sc=v.r/30,f=x=>Math.round(x*1000)/1000,estate=v.role==='estate',w=v.width/sc,h=v.height/sc,a=w/2,b=h/2,ink='#81775f';
 const rect=(x,y,w,h,fill)=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx=".45" fill="'+fill+'" stroke="'+ink+'" stroke-width=".6"/>';
 const roof=(x,y,w,h,style=0)=>paintedRoof(x,y,w,h,0,style,style);
 let out='<g class="pm-large-compound pm-large-'+v.role+'" data-blocks="'+v.indices.length+'" data-courts="'+v.courts+'" transform="translate('+f(v.x)+' '+f(v.y)+') scale('+f(sc)+')">';
 out+=rect(-a,-b,w,h,'#ded2b1')+rect(-a+1.5,-b+1.5,w-3,h-3,'#e7dbbb');
 if(estate){
  out+=rect(-a+3,-b+3,w-6,h*.30,'#c3cda6');
  for(let i=0;i<5;i++){const x=(i%2?-1:1)*(a-6-r()*2),y=-b+6+r()*5;out+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(1.4+r()*.7)+'" fill="#92a67e"/>';}
  out+=roof(0,-b+8,w*.28,4,2)+roof(0,-2,w*.64,6,0)+roof(-a+5,7,4,12,0)+roof(a-5,7,4,12,0);
  if(v.courts>1)out+=roof(0,-b*.48,w*.56,5,0);
  out+='<path d="M'+f(-a+2)+' 12H-3M3 12H'+f(a-2)+'" stroke="'+ink+'" stroke-width="1.1"/>'+roof(0,b-4,w*.35,4,1);
 }else{
  out+=rect(-a+3,-b+4,w-6,12,'#d3d5b3')+roof(0,-b+9,w*.74,7,0);
  out+=roof(-a+5,0,4.5,18,0)+roof(a-5,0,4.5,18,0);
  if(v.courts>1)out+=roof(0,-b*.17,w*.38,5,0);
  out+=rect(-a+8,5,w-16,10,'#eee2c3');
  for(let i=0;i<3;i++){const y=7+i*3;out+='<path d="M'+f(-a+10)+' '+y+'H'+f(a-10)+'" stroke="#b4a583" stroke-width=".65"/>';}
  out+=roof(0,b-4,w*.35,4,1);
  if(q!=='light')for(const x of [-a+5,a-5])out+='<circle cx="'+f(x)+'" cy="'+f(b-6)+'" r="2" fill="#91a582"/>';
 }
 return out+'</g>';
}
function cityZoneArt(z,lot,seed,profile){
 const {x,y,r}=lot,role=z.role,scale=r/30,q=getQuality(),f=v=>Math.round(v*100)/100,rng0=rng(seed+'/district/'+z.index+'/'+f(x)+'/'+f(y));
 const roof=(x,y,w,h,style=0)=>profile==='dry'?'<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" fill="#cbb18a" stroke="#927b5a" stroke-width=".8"/>':paintedRoof(x,y,w,h,0,style,style);
 const wall=(x,y,w,h,fill='#dfd2b0')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+fill+'" stroke="#998967" stroke-width="1.2"/>';
 let a='';
 if(role==='residential'){
  const variant=Math.floor(rng0()*3);
  if(variant===0)a=wall(-20,-20,40,40)+roof(0,-13,29,8,0)+roof(-14,1,7,16,1)+roof(14,1,7,16,1)+roof(0,15,14,6,0)+'<circle cx="7" cy="6" r="2.4" fill="#92a67e"/>';
  else if(variant===1)a=wall(-20,-18,40,36)+wall(-18,-16,16,32,'#e8dcbd')+wall(2,-16,16,32,'#e8dcbd')+roof(-10,-10,13,7,1)+roof(10,-10,13,7,0)+roof(-10,10,13,7,0)+roof(10,10,13,7,1)+'<path d="M0 -18V18" stroke="#c7b797" stroke-width="1.5"/>';
  else a=wall(-20,-20,40,40)+roof(-12,-10,12,11,0)+roof(9,-11,15,9,1)+roof(-12,9,12,10,1)+roof(11,10,12,8,0)+'<path d="M-3 -19V20" stroke="#f0e4c7" stroke-width="4"/><circle cx="5" cy="1" r="2.5" fill="#98a981"/>';
 }else if(['palace','estate','academy','temple','office'].includes(role)){
  const grand=role==='palace'||role==='estate',t=role==='temple',official=role==='office',sch=role==='academy';
  a=wall(-20,-20,40,40,grand?'#e4d2aa':'#e2d6b6')+roof(0,-13,grand?31:25,8,grand?0:1)+roof(-14,0,7,15,1)+roof(14,0,7,15,1)+roof(0,15,18,6,0);
  if(grand||t||official||sch)a+=roof(0,-1,grand?23:18,7,0);
  if(t)a+='<circle cx="0" cy="9" r="2.8" fill="#c3a16f" stroke="#9e875d"/>';
  if(sch)a+='<path d="M-5 7H5M-5 10H5" stroke="#ad9976"/>';
  if(role==='estate')a+='<circle cx="-7" cy="7" r="3.5" fill="#9cb08c"/><circle cx="7" cy="7" r="3" fill="#93a680"/>';
 }else if(role==='market'&&z.business){
  // An individual business gets an actual lot pattern, rather than
  // replacing every nearby generic market block with the same shop.
  const kind=z.business;
  if(kind==='bank'||kind==='inn'||kind==='bookshop'){
   a=wall(-20,-19,40,38)+roof(0,-11,28,8,kind==='bank'?1:0)+roof(-14,3,6,16,1)+roof(14,3,6,16,1)+roof(0,15,15,5,0);
  }else if(kind==='music'||kind==='theatre'||kind==='pavilion'){
   a=wall(-20,-20,40,40)+roof(0,-10,29,12,3)+roof(-14,5,7,15,0)+roof(14,5,7,15,0)+'<path d="M-9 10H9M-9 14H9" stroke="#b49b7c" stroke-width="1.4"/>';
  }else{
   a=wall(-20,-18,40,36)+roof(0,-9,31,9,0)+roof(-13,5,9,11,1)+roof(13,5,9,11,1);
   for(let i=0;i<5;i++)a+='<rect x="'+(-16+i*7)+'" y="12" width="5" height="4" fill="'+(kind==='textile'?['#bc9784','#879f90','#c2af85'][i%3]:'#b8a383')+'"/>';
  }
  a='<g class="pm-business-lot-'+kind+'">'+a+'</g>';
 }else if(role==='market'){
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const u=-17+i*11,v=(j?10:-10);a+=roof(u,v,9,8,(i+j)%4);if(q!=='light')a+='<rect x="'+(u-4)+'" y="'+(v+(j?-6:4))+'" width="8" height="3" fill="'+['#c69c7f','#9eae8b','#c7b283'][(i+j)%3]+'"/>';}
  a+='<path d="M-22 0H22" stroke="#c1ad8a" stroke-width="2" stroke-dasharray="2 3"/>';
 }else if(role==='warehouse'){
  a=wall(-21,-18,42,36)+roof(-11,-8,16,11,1)+roof(10,-8,17,11,1)+roof(0,7,28,9,1);
  for(let i=0;i<4;i++)a+='<rect x="'+(-12+i*7)+'" y="14" width="4" height="4" fill="#ac936d" stroke="#8d795d" stroke-width=".5"/>';
 }else if(role==='hunt'||role==='garden'){
  a='<ellipse rx="22" ry="17" fill="'+(role==='hunt'?'#c5d0a6':'#bfcda5')+'" stroke="#a1ad85" stroke-width=".8"/>';
  for(let i=0;i<(role==='hunt'?6:4);i++){const ang=i*2.399+rng0()*.3,u=Math.cos(ang)*(9+rng0()*8),v=Math.sin(ang)*(7+rng0()*6);a+='<circle cx="'+f(u)+'" cy="'+f(v)+'" r="'+f(2.5+rng0()*2)+'" fill="#8ea47c" stroke="#7d9670" stroke-width=".55"/>';}
  if(role==='garden')a+=roof(0,0,9,7,0)+'<path d="M-16 9Q0 2 16 9" stroke="#e5d6b0" fill="none" stroke-width="1.4"/>';
 }else if(role==='burial'){
  a='<ellipse rx="21" ry="16" fill="#c9c5a5" opacity=".8"/>';
  for(let i=0;i<6;i++){const u=-14+(i%3)*14,v=-7+Math.floor(i/3)*14;a+='<path d="M'+(u-4)+' '+v+'q4 -8 8 0Z" fill="#a7a084" stroke="#8c886f" stroke-width=".7"/>';}
 }else if(role==='plaza')a='<circle r="16" fill="#e9dfc2" stroke="#b19e7b"/><circle r="10" fill="none" stroke="#c4b28e"/>';
 return a?'<g class="pm-city-lot pm-city-lot-'+role+'" transform="translate('+f(x)+' '+f(y)+') scale('+f(scale)+')">'+a+'</g>':'';
}
/* Street fabric works on the surviving schematic road network. Short
   court lanes and roadside objects are illustrative, not saved routes. */
function cityStreetFabric(m,p,data,plan){
 const {W,H,nodes}=p,sx=W/1000,sy=H/1000,span=Math.min(W/800,H/600),scale=Math.min(sx,sy),seed=m.seed||m.name,r=rng(seed+'/street-fabric'),roads=[],alleys=[],items=[],occupied=[],claimed=new Set(plan.compounds.flatMap(v=>v.indices)),removed=new Set(plan.removedRoads);
 const distance=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
 const inside=(x,y,poly)=>{let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;};
 for(const [i,e] of data.roads.entries()){if(removed.has(i))continue;const a=[e.points[0]*sx,e.points[1]*sy],b=[e.points[2]*sx,e.points[3]*sy],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue;roads.push({i,a,b,len,w:e.width*scale,kind:e.outer?'outer':e.width>=10?'major':'local'});}
 const extra=(a,b,w)=>({a,b,w,i:-1});
 const extraRoads=(data.bridges||[]).map(v=>extra([v[0]*sx,v[1]*sy],[v[2]*sx,v[3]*sy],10*scale));
 for(const g of data.fortification?.gates||[]){const pt=a=>[a[0]*sx,a[1]*sy];extraRoads.push(extra(pt(g.junction),pt(g.p),8*scale),extra(pt(g.p),pt(g.out),8*scale));}
 const allRoads=[...roads,...extraRoads];
 for(const n of nodes)occupied.push({x:n.x,y:n.y,r:24*span});
 for(const z of plan.zones)occupied.push(...z.lots);
 occupied.push(...plan.compounds);
 // Protect even the original roofs that might be culled by the painter.
 for(const [x,y,w,h] of data.buildings)occupied.push({x:x*sx,y:y*sy,r:Math.hypot(w,h)*scale/2+2*span});
 const clear=(x,y,rad,z,ignore=-2)=>{
  if(!inside(x,y,z.poly)||claimed.has(z.index)||Math.min(...z.poly.map((a,i)=>distance(x,y,a,z.poly[(i+1)%z.poly.length])))<rad+1.2*span)return false;
  if(data.water&&x+rad>=data.water[0]*sx&&x-rad<=data.water[1]*sx)return false;
  return !occupied.some(v=>Math.hypot(x-v.x,y-v.y)<rad+v.r+1.3*span)&&!allRoads.some(e=>e.i!==ignore&&distance(x,y,e.a,e.b)<rad+e.w/2+1.2*span);
 };
 const sides=[],usedAlley=new Set();
 for(const e of roads){if(e.kind==='outer'||e.len<19*span)continue;
  const u=(e.b[0]-e.a[0])/e.len,v=(e.b[1]-e.a[1])/e.len;
  for(const side of [-1,1]){
   const nx=-v*side,ny=u*side,mid=[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2],z=plan.find(mid[0]+nx*2*span,mid[1]+ny*2*span);
   if(!z||claimed.has(z.index)||!['market','residential','garden'].includes(z.role))continue;
   sides.push({e,z,nx,ny,u,v,mid});
  }
 }
 // Alleys are short access spurs from surviving minor streets, never
 // cross another street or a reserved lot, and never replace a road.
 for(const a of sides){const {e,z,nx,ny,mid}=a;if(e.kind!=='local'||z.role!=='residential'||usedAlley.has(z.index)||e.len<27*span||r()>.8)continue;
  const start=e.w/2+3*span,rad=1.8*span;
  let length=0;for(let d=start;d<=start+24*span;d+=2*span){if(!clear(mid[0]+nx*d,mid[1]+ny*d,rad,z,e.i))break;length=d;}
  if(length-start<10*span)continue;
  const end=[mid[0]+nx*length,mid[1]+ny*length];
  alleys.push({a:mid,b:end,zone:z.index,road:e.i,width:rad*2});usedAlley.add(z.index);
  for(let d=start;d<=length;d+=2*span)occupied.push({x:mid[0]+nx*d,y:mid[1]+ny*d,r:rad});
 }
 // Quality-independent candidate placement keeps motifs stable across
 // quality changes. The art layer may omit small details at light quality.
 for(const a of sides){const {e,z,nx,ny,u,v}=a;if(items.length>=150)break;
  for(let k=0;k<Math.min(4,Math.floor(e.len/(17*span)));k++){
   const t=(k+1)/(Math.min(4,Math.floor(e.len/(17*span)))+1),kind=z.role==='market'?'stall':z.role==='garden'?'tree':r()<.50?'tree':'well';
   if(r()>(kind==='stall'?.88:.64)||kind==='well'&&items.some(v=>v.kind==='well'&&v.zone===z.index))continue;
   const rad=(kind==='stall'?4.4:kind==='tree'?3.8:3.1)*span;
   for(const offset of [e.w/2+rad+2.8*span,e.w/2+rad+7*span,e.w/2+rad+12*span]){
    const x=e.a[0]+u*e.len*t+nx*offset,y=e.a[1]+v*e.len*t+ny*offset;
    if(!clear(x,y,rad,z))continue;
    const item={x,y,r:rad,kind,zone:z.index,road:e.i,angle:Math.atan2(v,u)*180/Math.PI};items.push(item);occupied.push(item);break;
   }
   if(items.length>=150)break;
  }
 }
 return {roads,alleys,items};
}
function streetFabricArt(fabric){
 const q=getQuality(),f=v=>Math.round(v*100)/100,pt=p=>f(p[0])+' '+f(p[1]),path=(a,b)=>'M'+pt(a)+'L'+pt(b);
 let streets='',details='';
 // Draw minor streets first, then the wider civic arteries. Muted edge
 // contrast removes the heavy polygon-grid effect without losing paths.
 for(const e of [...fabric.roads].sort((a,b)=>({local:0,outer:1,major:2}[a.kind]-{local:0,outer:1,major:2}[b.kind]))){
  const d=path(e.a,e.b),major=e.kind==='major',outer=e.kind==='outer';
  streets+='<g class="pm-city-road pm-city-road-'+e.kind+'">'+line(d,major?'#b6a382':outer?'#b4a68a':'#c6b89b',e.w+(major?2.2:1.1))+line(d,major?'#f2e7cb':outer?'#e8dcc0':'#eee3c8',e.w);
  if(major&&q!=='light'&&e.len>14){const u=(e.b[0]-e.a[0])/e.len,v=(e.b[1]-e.a[1])/e.len;let marks='';for(let t=5;t<e.len-4;t+=Math.max(5,e.w*.9)){const x=e.a[0]+u*t,y=e.a[1]+v*t,half=e.w*.38;marks+=path([x-v*half,y+u*half],[x+v*half,y-u*half]);}streets+='<path class="pm-city-paving" d="'+marks+'" fill="none" stroke="#c7b797" stroke-opacity=".55" stroke-width=".55"/>';}
  streets+='</g>';
 }
 for(const a of fabric.alleys)streets+='<g class="pm-city-alley">'+line(path(a.a,a.b),'#c8b99b',a.width+1)+line(path(a.a,a.b),'#ede0c1',a.width)+'</g>';
 for(const a of fabric.items){
  if(q==='light'&&a.kind==='well')continue;
  const z=a.r/5;
  let art=a.kind==='stall'?'<rect x="-3.8" y="-2.4" width="7.6" height="4.8" rx=".5" fill="#c6a584" stroke="#947b61" stroke-width=".65"/><path d="M-2 -2.4V2.4M0 -2.4V2.4M2 -2.4V2.4" stroke="#eee0bd" stroke-width=".9"/>':a.kind==='tree'?'<circle r="3.8" fill="#93a781" stroke="#7d956e" stroke-width=".65"/><circle cx="-1" cy="-1" r="2" fill="#b2bf99" opacity=".65"/>':'<circle r="3.5" fill="#d5c5a1" stroke="#9c8969" stroke-width=".75"/><circle r="1.9" fill="#88a79c" stroke="#8b876f" stroke-width=".55"/>';
  details+='<g class="pm-city-street-detail pm-city-street-'+a.kind+'" transform="translate('+f(a.x)+' '+f(a.y)+') rotate('+f(a.angle)+') scale('+f(z)+')">'+art+'</g>';
 }
 return {streets,details};
}
function paintNaturalCity(m,p,data){
 const {W,H}=p,r=rng((m.seed||m.name)+'/city-v3-art'),sx=W/1000,sy=H/1000,scale=Math.min(sx,sy);
 const path=a=>'M'+Array.from({length:a.length/2},(_,i)=>Math.round(a[i*2]*sx*10)/10+' '+Math.round(a[i*2+1]*sy*10)/10).join('L');
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/>';const profile=data.regionalProfile||'classic';
 if(data.water){const [a,b]=data.water;s+='<rect class="pm-city-water" x="'+(a*sx)+'" width="'+((b-a)*sx)+'" height="'+H+'" fill="#afc9bb"/><path d="M'+(a*sx)+' 0V'+H+'M'+(b*sx)+' 0V'+H+'" stroke="#82a99a" stroke-width="1.4" fill="none"/>';for(let i=0;i<12;i++){const y=(i+.5)*H/12,x=(a+(b-a)*(.2+r()*.6))*sx;s+='<path d="M'+(x-7)+' '+y+'q7 -3 14 0" fill="none" stroke="#e1e5ce" stroke-width=".9"/>';}}
 for(const rim of data.rims||[data.rim])s+='<path d="'+path(rim)+'Z" fill="'+(profile==='dry'?'#dac7a1':profile==='hill'?'#d3d8b7':'#ddd9bc')+'" stroke="#9e9475" stroke-width="2"/>';
 const boundary=cityBoundaryArt(m,p,data);s+=boundary.ground;
 const near=(x,y,d)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d),plan=cityZonePlan(p,data),fabric=cityStreetFabric(m,p,data,plan),street=streetFabricArt(fabric);
 const colors={palace:'#ddc79e',estate:'#e1d2b1',office:'#d9ceb2',academy:'#d8d4b2',temple:'#e1d4ae',market:'#e3cfad',warehouse:'#d4c4a4',hunt:'#c8d1ac',garden:'#cbd5b2',burial:'#d2ccb3',plaza:'#e5d6b5',residential:'#dfd5b8'};
 for(const [i,b] of data.blocks.entries()){const z=plan.zones[i],fill=colors[z.role];s+='<path class="pm-city-zone pm-city-zone-'+z.role+'" d="'+path(b.points)+'Z" fill="'+fill+'" stroke="#c8b99b" stroke-opacity=".28" stroke-width=".45"/>';}
 // Shared borders are lanes; keep road decoration behind labels and buildings.
 s+=street.streets;
 for(const a of data.bridges||[]){const d=path(a);s+='<g class="pm-city-bridge">'+line(d,'#958467',10*scale+2)+line(d,'#e2d1ad',10*scale)+'</g>';}
 for(const [i,b] of data.buildings.entries()){const [x,y,w,h,angle,style]=b,px=x*sx,py=y*sy,z=plan.find(px,py);if(near(px,py,29)||z&&(!['residential','market'].includes(z.role)||z.lots.some(a=>Math.hypot(px-a.x,py-a.y)<a.r+Math.hypot(w,h)*scale/2+2)))continue;
  const bw=w*scale,bh=h*scale,theta=Math.atan2(Math.sin(angle*Math.PI/180)*sy,Math.cos(angle*Math.PI/180)*sx)*180/Math.PI;
  // Only incidental small roofs are thinned; all planned courts and landmarks remain.
  const secondary=hash(String(m.seed||m.name)+'/roof/'+x+'/'+y)%3===0;
  if(secondary)s+='<g class="pm-city-secondary-roof">';
  if(profile==='dry')s+='<g transform="translate('+px+' '+py+') rotate('+theta+')"><rect x="'+(-bw/2)+'" y="'+(-bh/2)+'" width="'+bw+'" height="'+bh+'" fill="#cbb18a" stroke="#927b5a" stroke-width=".65"/><path d="M'+(-bw/2+1)+' '+(-bh/2+1)+'H'+(bw/2-1)+'V'+(bh/2-1)+'" stroke="#e6d0a6" fill="none" stroke-width=".7"/></g>';
  else s+=paintedRoof(px,py,bw,bh,theta,style,data.art?.roofs[i]);
  if(secondary)s+='</g>';
 }
 for(const z of plan.zones)for(const lot of z.lots)s+=cityZoneArt(z,lot,m.seed||m.name,profile);
 for(const v of plan.compounds)s+=imperialPrecinct(v,m.seed||m.name);
 return '<g class="pm-city-scene">'+s+street.details+boundary.walls+'</g>';
}




/* Continuous relief, painted from the same elevation surface as drainage. */

/* Illustrated mountain ranges. The elevation grid controls where the ridges grow;
   all relief faces are generated paths, not a heat map or repeated stock glyphs. */

function biomeAt(climate,W,H,x,y){
 if(!climate)return 'temperate';
 const i=Math.max(0,Math.min(climate.cols-1,Math.round(x/W*(climate.cols-1)))),j=Math.max(0,Math.min(climate.rows-1,Math.round(y/H*(climate.rows-1))));
 return climate.types[j*climate.cols+i]||'temperate';
}
function alpineCover(climate,W,H,x,y){if(!climate?.snowCover)return 0;const i=Math.max(0,Math.min(climate.cols-1,Math.round(x/W*(climate.cols-1)))),j=Math.max(0,Math.min(climate.rows-1,Math.round(y/H*(climate.rows-1))));const k=j*climate.cols+i,center=climate.snowCover[k]||0;if(center<12)return 0;let sum=0,n=0;for(let v=Math.max(0,j-1);v<=Math.min(climate.rows-1,j+1);v++)for(let u=Math.max(0,i-1);u<=Math.min(climate.cols-1,i+1);u++){sum+=climate.snowCover[v*climate.cols+u]||0;n++;}return Math.min(1,(center*.6+sum/n*.4)/100);}
const biomePalette={
 snow:{light:'#c2c3b1',dark:'#a4ada0',shade:'#788b80',ink:'#707e71',ridge:'#d8d9c4',base:'#b6bdab'},
 desert:{light:'#ddc18f',dark:'#c8a271',shade:'#a37e53',ink:'#98744d',ridge:'#f1d9a9',base:'#cdb386'},
 steppe:{light:'#c9cba1',dark:'#aeb78b',shade:'#86956c',ink:'#7c8967',ridge:'#e3ddad',base:'#bec5a0'},
 tropical:{light:'#9fb78d',dark:'#789b74',shade:'#466e58',ink:'#466b53',ridge:'#c1d1a0',base:'#9eb28e'},
 wetland:{light:'#b8c9ac',dark:'#94b39a',shade:'#658d7c',ink:'#61816d',ridge:'#d8e1bd',base:'#b4c5ac'}
};
function ecologicalTree(kind,x,y,z,variant){
 if(kind==='snow'){
  return '<g class="pm-eco-conifer" transform="translate('+x+' '+y+') scale('+z+')"><path d="M0 -23L-7 -11H-4L-11 -3H-6L-14 5Q0 9 14 5L6 -3H11L4 -11H7Z" fill="#6d8986" stroke="#567572" stroke-width=".9"/><path d="M0 -22L-6 -11H0L6 -11ZM-4 -7L-10 -2H-3L0 -4L7 -2L4 -7ZM-8 1L-13 5H-3L0 3L8 5L5 1" fill="#e6e9df"/><path d="M0 5V11" stroke="#827968" stroke-width="1.6"/></g>';
 }
 if(kind==='tropical'){
  const r=rng(String(x)+'/'+y+'/canopy'),p=['#537f60','#75966a','#8baa76'][Math.floor(r()*3)];
  return '<g class="pm-eco-canopy" transform="translate('+x+' '+y+') scale('+z+')"><path d="M0 -5L-1 11M0 4L6 -1" stroke="#746b4d" stroke-width="2" fill="none"/><path d="M-14 -4Q-19 -14 -9 -17Q-7 -25 2 -21Q10 -23 15 -13Q23 -9 15 0Q7 8 0 2Q-10 7 -14 -4Z" fill="'+p+'" stroke="#426c54" stroke-width=".8"/><path d="M-10 -7Q-4 -16 1 -10M3 -15Q10 -19 13 -10M-5 0Q3 -7 10 -3" stroke="#acc18b" stroke-width="1" fill="none"/></g>';
 }
 if(kind==='desert'||kind==='steppe')return '<g class="pm-eco-scrub" transform="translate('+x+' '+y+') scale('+z+')"><path d="M0 6V-4M0 2L-8 -5M0 1L7 -5" stroke="#8d8057" stroke-width="1.5" fill="none"/><path d="M-13 -2Q-12 -11 -5 -7Q-1 -13 4 -7Q11 -12 15 -4Q10 2 2 0Q-6 4 -13 -2Z" fill="'+(kind==='desert'?'#aaa16c':'#a1ad78')+'" stroke="#8b9169" stroke-width=".8"/></g>';
 return tree(x,y,z,variant);
}
/* Shared, deterministic visual emphasis; never modifies geography. */
function landscapeComposition(m,p,data){
 const {W,H,nodes}=p,hf=data.heightfield,clamp=v=>Math.max(0,Math.min(1,v));
 if(!hf)return {at:()=>1,focus:[],wash:()=>''};
 const {cols,rows,values,scale}=hf,seed=m.seed||m.name,r=rng(seed+'/composition-v1'),span=Math.min(W/800,H/600);
 const max=Math.max(...values)/scale||1,at=(x,y)=>values[Math.max(0,Math.min(rows-1,Math.round(y/H*(rows-1))))*cols+Math.max(0,Math.min(cols-1,Math.round(x/W*(cols-1))))]/scale;
 const sea=(x,y)=>{const c=data.coast;return biomeAt(data.climate,W,H,x,y)==='sea'||(c&&c.mask[Math.max(0,Math.min(c.rows-1,Math.round(y/H*(c.rows-1))))][Math.max(0,Math.min(c.cols-1,Math.round(x/W*(c.cols-1))))]==='1');};
 const candidates=[];
 for(let j=2;j<rows-2;j+=2)for(let i=2;i<cols-2;i+=2){
  const x=i*W/(cols-1),y=j*H/(rows-1),h=at(x,y);
  if(sea(x,y)||x<W*.09||x>W*.91||y<H*.09||y>H*.91||nodes.some(n=>Math.hypot(n.x-x,n.y-y)<38*span))continue;
  const mean=(at(x-24*span,y)+at(x+24*span,y)+at(x,y-24*span)+at(x,y+24*span))/4;
  if(h<Math.max(.16,max*.33))continue;
  candidates.push({x,y,h,score:h/max*.76+Math.max(0,h-mean)/max*.24+r()*.045});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const focus=[];
 for(const a of candidates){if(focus.length===2)break;if(focus.some(b=>Math.hypot((a.x-b.x)/W,(a.y-b.y)/H)<.38))continue;focus.push(a);}
 const angle=r()*Math.PI*2,phase=r()*Math.PI*2;
 const strength=(x,y)=>{
  const u=x/W,v=y/H,h=at(x,y)/max,wave=.5+.5*Math.sin((u*Math.cos(angle)+v*Math.sin(angle))*Math.PI*3.2+phase);
  const local=focus.reduce((best,a,i)=>Math.max(best,(i?.70:1)*Math.exp(-(((x-a.x)/W)**2/.045+((y-a.y)/H)**2/.075))),0);
  const edge=Math.min(1,Math.max(0,Math.min(u,1-u,v,1-v)/.13));
  const label=nodes.reduce((best,n)=>Math.max(best,Math.exp(-((x-n.x)**2+(y-n.y)**2)/(2*(42*span)**2))),0);
  return clamp((.30+.26*wave+.38*local+.20*clamp(h))*(.70+.30*edge)*(1-.36*label));
 };
 const fmt=v=>Math.round(v*10)/10;
 const wash=()=>{if(!focus.length)return '';let defs='',marks='';
  for(const [i,a] of focus.entries()){
   const id='pm-comp-'+(hash(seed+'/composition/'+i)>>>0).toString(16),kind=biomeAt(data.climate,W,H,a.x,a.y);
   const color=({snow:'#b5c7c4',desert:'#cfb185',steppe:'#b9bf91',tropical:'#91ac85',wetland:'#a0bca7'})[kind]||'#aabda0';
   const rx=W*(i?.18:.24),ry=H*(i?.19:.25),opacity=i?.11:.17;
   defs+='<radialGradient id="'+id+'"><stop offset="0" stop-color="'+color+'" stop-opacity="'+opacity+'"/><stop offset=".60" stop-color="'+color+'" stop-opacity="'+opacity*.55+'"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
   marks+='<ellipse cx="'+fmt(a.x)+'" cy="'+fmt(a.y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="url(#'+id+')"/>';
  }
  return '<g class="pm-composition-wash" pointer-events="none"><defs>'+defs+'</defs>'+marks+'</g>';
 };
 return {at:strength,focus,wash};
}
/* Regional visual vocabulary, constrained to the existing climate, terrain
   and freshwater network. Motifs are art only, never new geographic features. */
function ecologicalGround(m,p,data,composition){
 const c=data.climate;if(!c)return '';
 const {W,H,nodes}=p,{cols,rows,values,scale}=data.heightfield,span=Math.min(W/800,H/600),seed=m.seed||m.name,r=rng(seed+'/regional-ground-v2'),quality=getQuality(),cap=quality==='light'?32:quality==='fine'?86:58;
 const fmt=v=>Math.round(v*100)/100,used=[],groups=new Map(),candidates=[];
 const at=(x,y)=>values[Math.max(0,Math.min(rows-1,Math.round(y/H*(rows-1))))*cols+Math.max(0,Math.min(cols-1,Math.round(x/W*(cols-1))))]/scale;
 const sea=(x,y)=>{const a=data.coast;return biomeAt(c,W,H,x,y)==='sea'||(a&&a.mask[Math.max(0,Math.min(a.rows-1,Math.round(y/H*(a.rows-1))))][Math.max(0,Math.min(a.cols-1,Math.round(x/W*(a.cols-1))))]==='1');};
 const seg=[],lakes=(data.lakes||[]).map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 for(const river of waterGeometry(data,W,H))for(let i=1;i<river.points.length;i++)seg.push({a:river.points[i-1],b:river.points[i],w:Math.max(river.widths[i-1],river.widths[i])+2*span});
 for(const poly of lakes)for(let i=0;i<poly.length;i++)seg.push({a:poly[i],b:poly[(i+1)%poly.length],w:2*span});
 const dist=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
 const inLake=(x,y)=>lakes.some(a=>{let inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])inside=!inside;}return inside;});
 const bank=(x,y)=>seg.reduce((a,b)=>Math.min(a,dist(x,y,b.a,b.b)-b.w),Infinity);
 const dry=k=>k==='desert'||k==='steppe';
 const motifs={
  dune:[`M-24 4Q-15 -13 -4 -7Q6 -2 22 5Q8 1 -3 4Q-13 8 -24 4Z`,`M-24 9Q-10 2 0 7T23 10M-15 14Q0 8 15 14`,'#d6b883','#ad9066'],
  gravel:[`M-18 3l4 -5 5 4 -2 3zM-3 7l3 -6 6 1 2 5zM12 -2l3 -4 5 3 -1 3z`,`M-20 9l6 -1m5 -9l4 1m11 12l5 -1`,'#b8a283','#998467'],
  oasis:[`M-20 5Q-11 -8 0 -5T20 4Q6 13 -20 5Z`,`M-13 3q0 -7 3 -9m-3 9q-4 -5 -7 -5M0 5V-9m0 5q-5 -6 -9 -4m9 4q6 -7 11 -5M12 5q2 -7 7 -9`,'#b8c59a','#698e68'],
  meadow:[`M-24 3Q-12 -7 0 -2T24 3Q9 9 -24 3Z`,`M-18 2q3 -6 7 -8m0 10q2 -8 5 -11M0 5q2 -5 4 -8m4 6q1 -7 7 -10m3 9q1 -5 5 -7`,'#d1d4a4','#95a16c'],
  snowfield:[`M-23 5Q-18 -8 -10 -5T4 -8Q13 -8 22 0Q16 8 6 5T-8 7Q-15 11 -23 5Z`,`M-17 2Q-10 6 -3 1M3 0q8 -4 13 0`,'#e5e8dd','#a1b7b5'],
  tundra:[`M-18 5l4 -6 5 1 3 5zM3 5l4 -9 5 2 5 7z`,`M-20 9Q-10 6 -2 9T20 8M-1 -3v-5`,'#aab9ac','#80988c'],
  reedbed:[`M-22 5Q-10 -3 0 1T22 5Q6 13 -22 5Z`,`M-15 5V-8m0 5q-5 -5 -7 -4M-6 5q-3 -6 -2 -12M4 5V-9m0 7q5 -6 9 -6M16 5q1 -7 6 -10`,'#b8c9a5','#759779'],
  fern:[`M0 8V-7M0 1Q-17 -15 -19 -5Q-10 4 0 4Q12 -10 18 -5Q18 3 0 6Z`,`M0 7V-8M-12 -5L0 3 12 -5M-9 -7l3 6m13 -5l-3 6`,'#87aa78','#537d5e'],
  terrace:[`M-22 6Q-13 -2 -3 0T22 -6L22 1Q8 7 -3 6T-22 11Z`,`M-22 11Q-13 3 -3 5T22 1M-18 2Q-10 -6 0 -4T17 -9`,'#c4cba0','#8f9c72'],
  paddy:[`M-19 -8L17 -10 21 7 -16 10Z`,`M-17 -2L19 -4M-16 4L20 2M-7 -9l3 18M5 -9l3 17`,'#c0cba0','#8c9e77']
 };
 for(let j=3;j<rows-3;j+=3)for(let i=3;i<cols-3;i+=3){
  const x=i*W/(cols-1),y=j*H/(rows-1),k=c.types[j*cols+i],h=at(x,y),slope=Math.hypot(at(x+12*span,y)-at(x-12*span,y),at(x,y+12*span)-at(x,y-12*span)),weight=composition.at(x,y),water=bank(x,y);
  if(sea(x,y)||inLake(x,y)||h>.43||water<14*span||nodes.some(n=>Math.hypot(n.x-x,n.y-y)<38*span)||r()>.50+.50*weight)continue;
  const town=nodes.some(n=>['settlement','hilltown','port'].includes(n.terrainRole)&&Math.hypot(n.x-x,n.y-y)<110*span);
  const nearDry=[[-24,0],[24,0],[0,-24],[0,24]].some(([u,v])=>dry(biomeAt(c,W,H,x+u*span,y+v*span)));
  let motif='';
  if(dry(k)&&water<45*span&&h<.18&&slope<.08&&nearDry)motif='oasis';
  else if(k==='desert')motif=slope>.055||r()<.33?'gravel':'dune';
  else if(k==='steppe')motif='meadow';
  else if(k==='snow')motif=slope>.055?'tundra':'snowfield';
  else if(k==='wetland'&&water<65*span&&h<.18&&slope<.08)motif=town&&r()<.36?'paddy':'reedbed';
  else if(k==='tropical')motif=town&&h>.12&&slope>.035&&slope<.11?'terrace':'fern';
  else if(k==='temperate'&&town&&h<.17&&slope<.055&&water<65*span)motif='paddy';
  if(!motif)continue;
  candidates.push({x,y,k,motif,weight,score:r()-.36*weight});
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const a of candidates){
  if(used.length>=cap)break;const {x,y,k,motif,weight}=a,local=rng(seed+'/regional/'+x+'/'+y),z=(.62+local()*.43)*span*(.82+.18*weight),radius=26*z;
  if(x-radius<0||x+radius>W||y-radius<0||y+radius>H||bank(x,y)<radius||nodes.some(n=>Math.hypot(n.x-x,n.y-y)<30*span+radius)||used.some(b=>Math.hypot(b.x-x,b.y-y)<b.radius+radius+3*span))continue;
  // Entire motif remains on compatible terrain. No water body is invented.
  if([[0,0],[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]].some(([u,v])=>{const px=x+u*radius,py=y+v*radius,b=biomeAt(c,W,H,px,py);return sea(px,py)||inLake(px,py)||Math.abs(at(px,py)-at(x,y))>.12||(motif==='oasis'?!dry(b):b!==k);}))continue;
  const [shape,lines,fill,ink]=motifs[motif],angle=motif==='dune'?Math.round(local()*26-13):motif==='meadow'?Math.round(local()*18-9):0;
  const xml='<g class="pm-regional-'+motif+'" data-biome="'+k+'" transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+angle+') scale('+fmt(z)+')" opacity="'+fmt(.72+.28*weight)+'"><path d="'+shape+'" fill="'+fill+'" stroke="'+ink+'" stroke-width=".6"/><path d="'+lines+'" fill="none" stroke="'+ink+'" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round"/></g>';
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(xml);used.push({x,y,radius});
 }
 return '<g class="pm-regional-landscape">'+[...groups].map(([k,v])=>'<g class="pm-eco-ground-'+k+'">'+v.join('')+'</g>').join('')+'</g>';
}

function terrainPainter(field,W,H,quality,seed,nodes=[],rivers=[],lakes=[],climate=null,atmosphere='soft',composition=null){
 const {cols,rows,values,scale}=field,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const at=(x,y)=>values[clamp(y,0,rows-1)*cols+clamp(x,0,cols-1)]/scale;
 const sample=(x,y)=>{x=clamp(x,0,1)*(cols-1);y=clamp(y,0,1)*(rows-1);const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v;};
 const r=rng(seed+'/ridge-ink-v2'),fmt=v=>Math.round(v*10)/10,pt=(x,y)=>fmt(x)+' '+fmt(y);
 const span=Math.min(W/800,H/600),maxH=Math.max(...values)/scale,threshold=Math.max(.17,Math.min(.29,maxH*.29));
 // Ridge-enhancing, deterministic noise on the art surface only: the drainage
 // network, candidate scores and source elevations remain untouched.
 const phases=Array.from({length:5},()=>r()*Math.PI*2);
 const rough=(x,y)=>{let v=0;for(let i=0;i<5;i++){const f=11*Math.pow(1.83,i),a=phases[i];v+=(1-Math.abs(Math.sin((x*Math.cos(a)+y*Math.sin(a))*f+a)))*(.065/Math.pow(1.72,i));}return sample(x,y)+v*Math.min(1,sample(x,y)/.30);};
 const water=[];
 for(const e of rivers)for(let i=0;i<e.points.length;i+=4)water.push([e.points[i]*W/1000,e.points[i+1]*H/1000]);
 const polys=lakes.map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 const inLake=(x,y)=>polys.some(p=>{let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;});
 const protectedNodes=nodes.filter(n=>!['mountain','hilltown'].includes(n.terrainRole)&&!/山地/.test(n.t));
 const clear=(x,y)=>!protectedNodes.some(n=>Math.hypot(n.x-x,n.y-y)<34*span)&&!water.some(p=>Math.hypot(p[0]-x,p[1]-y)<11*span)&&!inLake(x,y);
 // Conservative complete drawing bounds, including peaks, curves and foothills.
 const safeBox=(x0,y0,x1,y1)=>!protectedNodes.some(n=>n.x+29*span>x0&&n.x-29*span<x1&&n.y+34*span>y0&&n.y-30*span<y1)&&!water.some(p=>p[0]+7*span>x0&&p[0]-7*span<x1&&p[1]+7*span>y0&&p[1]-7*span<y1)&&!polys.some(p=>p.some(q=>q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1))&&!inLake((x0+x1)/2,(y0+y1)/2);
 const bounds=a=>[a.x-a.w*1.35,a.topY-Math.max(4*span,a.hh*.15),a.x+a.w*1.35,a.footY+14*span];
 const safeFace=a=>safeBox(...bounds(a));
 const candidates=[];
 // Directional curvature highlights crests (not all high points equally).
 for(let j=3;j<rows-3;j+=2)for(let i=3;i<cols-3;i+=2){
  const x=i/(cols-1),y=j/(rows-1),h=sample(x,y);if(h<threshold)continue;
  const a=rough(x,y),dx=2/(cols-1),dy=2/(rows-1),ridge=Math.max(0,a-(rough(x-dx,y)+rough(x+dx,y))/2,a-(rough(x,y-dy)+rough(x,y+dy))/2,a-(rough(x-dx,y-dy)+rough(x+dx,y+dy))/2);
  const px=x*W,py=y*H;if(!clear(px,py)||biomeAt(climate,W,H,px,py)==='sea')continue;
  const around=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].map(([u,v])=>sample((px+u*34*span)/W,(py+v*34*span)/H));
  const relief=Math.max(0,h-around.reduce((a,b)=>a+b,0)/around.length),slope=Math.max(...around,h)-Math.min(...around,h);
  candidates.push({x:px,y:py,h,relief,slope,score:h*.40+ridge*2.8+r()*.12+(composition?.at(px,py)||0)*.07});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const max=quality==='light'?32:quality==='fine'?72:52,spacing=(quality==='light'?32:quality==='fine'?24:28)*span,peaks=[];
 for(const a of candidates){if(peaks.length>=max)break;if(peaks.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=spacing))peaks.push(a);}
 // A small graph of real neighboring crest samples. Edges cross elevated
 // terrain and never jump an unrelated lowland; paths are bounded and acyclic.
 const edges=[];for(let i=0;i<peaks.length;i++)for(let j=i+1;j<peaks.length;j++){
  const a=peaks[i],b=peaks[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d>spacing*2.65||Math.abs(a.x-b.x)<spacing*.38)continue;
  let low=Infinity,ok=true;for(const t of [.25,.5,.75]){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;low=Math.min(low,sample(x/W,y/H));if(!clear(x,y))ok=false;}
  if(ok&&low>=threshold*.78)edges.push({i,j,d,weight:d/(.6+low)});
 }
 edges.sort((a,b)=>a.weight-b.weight);
 const parent=peaks.map((_,i)=>i),root=i=>{while(parent[i]!==i)i=parent[i];return i;},adj=peaks.map(()=>[]);
 for(const e of edges){const {i,j}=e;if(adj[i].length>=2||adj[j].length>=2||root(i)===root(j))continue;
  // Keep each chain horizontally monotone to make a simple, non-crossing silhouette.
  const side=(a,b)=>Math.sign(peaks[b].x-peaks[a].x);
  if(adj[i].some(k=>side(i,k)===side(i,j))||adj[j].some(k=>side(j,k)===side(j,i)))continue;
  parent[root(i)]=root(j);adj[i].push(j);adj[j].push(i);
 }
 const chains=[],seen=new Set();
 for(let i=0;i<peaks.length;i++){if(seen.has(i)||adj[i].length>1)continue;let path=[],k=i,prev=-1;
  while(k!==undefined&&!seen.has(k)){seen.add(k);path.push(peaks[k]);const next=adj[k].find(v=>v!==prev);prev=k;k=next;}
  if(path.length)chains.push(path.sort((a,b)=>a.x-b.x));
 }
 // Splitting very long chains preserves irregular depth ordering.
 const ranges=chains; // Preserve original connected crest chains.
 ranges.sort((a,b)=>a.reduce((s,p)=>s+p.y,0)/a.length-b.reduce((s,p)=>s+p.y,0)/b.length);
 const airy=atmosphere==='soft'||atmosphere==='rich',rich=atmosphere==='rich',mistId='pm-mist-'+(hash(seed+'/mist')>>>0).toString(16);
 const mistCap=quality==='light'?5:quality==='fine'?16:10;let mistCount=0;
 let out=airy?'<defs><linearGradient id="'+mistId+'" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#eee9d4" stop-opacity="0"/><stop offset=".42" stop-color="#f2eddc" stop-opacity="'+(rich?.83:.57)+'"/><stop offset=".58" stop-color="#f2eddc" stop-opacity="'+(rich?.73:.48)+'"/><stop offset="1" stop-color="#eee9d4" stop-opacity="0"/></linearGradient></defs>':'';
 const curve=(points)=>{let d='M'+pt(...points[0]);for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];d+='Q'+pt(...a)+' '+pt((a[0]+b[0])/2,(a[1]+b[1])/2);}return d+'L'+pt(...points.at(-1));};
 for(const chain of ranges){
  const local=rng(seed+'/range/'+chain.map(p=>Math.round(p.x)+':'+Math.round(p.y)).join('/'));
  const mean=chain.reduce((s,p)=>s+p.y,0)/chain.length,far=mean/H<.45;
  const main=chain.reduce((a,b)=>a.h>b.h?a:b),family=Math.floor(local()*4);
  const rawFaces=chain.map((a,i)=>{
   const principal=a===main,biome=biomeAt(climate,W,H,a.x,a.y),snow=alpineCover(climate,W,H,a.x,a.y);
   const shapeR=rng(seed+'/form/'+Math.round(a.x)+'/'+Math.round(a.y)),v=shapeR();
   // Explicit nearby text is needed for karst-inspired morphology; climate alone cannot establish rock type.
   const karst=nodes.some(n=>/喀斯特|峰林|峰丛|峰叢|石灰岩|岩溶/.test(String(n.n||'')+' '+String(n.d||''))&&Math.hypot(n.x-a.x,n.y-a.y)<120*span);
   let kind;
   if(karst&&a.slope>.055&&a.h>=.20&&snow<.12)kind='tower';
   else if(snow>=.12&&a.h>=Math.max(.34,maxH*.49))kind='alpine';
   else if(biome==='desert')kind=a.relief<.035&&a.slope<.12?'mesa':a.slope>.23?'crag':'badland';
   else if(a.h<maxH*.40||a.slope<.045)kind='hill';
   else if(['tropical','wetland'].includes(biome))kind=a.slope>.13&&a.relief>.035?'escarpment':v<.55?'hill':'ridge';
   else if(biome==='steppe')kind=a.slope<.105?'hill':v<.65?'ridge':'crag';
   else if(biome==='snow')kind=a.slope>.12?'crag':'ridge';
   else kind=a.slope>.15&&a.relief>.045?'spire':v<.42?'ridge':v<.73?'hill':'crag';
   const proportions={hill:[.43,1.34],ridge:[.68,1.24],crag:[.67,.82],spire:[1,.78],mesa:[.57,1.14],badland:[.55,1.05],tower:[1.02,.48],alpine:[1.08,.98],escarpment:[.87,1.04]}[kind];
   const h=(22+Math.min(1.3,a.h)*43+local()*12)*span*proportions[0]*(principal?1.08:.76+local()*.24),w=(20+Math.min(1.3,a.h)*12+local()*10)*span*proportions[1];
   return {...a,kind,w,hh:h,topX:a.x+(local()-.5)*w*.38,topY:a.y-h,footY:a.y+(5+local()*7)*span};
  });
  const faces=rawFaces.filter(safeFace);
  if(!faces.length)continue;
  // Back slope: a single connected outline with distinct sharp summits.
  const conventional=faces.every(a=>['ridge','spire','alpine','crag'].includes(a.kind));
  const first=faces[0],last=faces.at(-1),outline=[[first.x-first.w,first.footY]];
  for(let i=0;i<faces.length;i++){const a=faces[i],b=faces[i+1];outline.push([a.topX-a.w*.67,a.topY+a.hh*.62],[a.topX-a.w*.36,a.topY+a.hh*.30],[a.topX-a.w*.15,a.topY+a.hh*.12],[a.topX,a.topY],[a.topX+a.w*.17,a.topY+a.hh*.26],[a.topX+a.w*.42,a.topY+a.hh*.50]);
   if(b){const gap=b.topX-a.topX; // clamp intermediate vertices to monotone x
    outline.push([a.topX+gap*.52,Math.min(a.footY,b.footY)-(Math.min(a.hh,b.hh)*(.19+local()*.18))]);}
  }
  outline.push([last.x+last.w,last.footY]);
  // Enforce monotone x (individual steep peaks retain corners).
  for(let i=1;i<outline.length;i++)outline[i][0]=Math.max(outline[i][0],outline[i-1][0]+.15);
  // Draw as individually overlapping faces, joined by a shared ridge silhouette.
  // The silhouette closes with a rolling foothill instead of a flat triangle base.
  const base=faces.slice().reverse().map(a=>[a.x,a.footY+6*span]);
  const silhouette='M'+outline.map(a=>pt(...a)).join('L')+'Q'+pt(last.x+last.w*.45,last.footY+12*span)+' '+pt(...base[0])+base.slice(1).map(a=>'L'+pt(...a)).join('')+'Q'+pt(first.x-first.w*.55,first.footY+12*span)+' '+pt(...outline[0])+'Z';
  const all=faces.map(bounds),whole=[Math.min(...all.map(b=>b[0])),Math.min(...all.map(b=>b[1])),Math.max(...all.map(b=>b[2])),Math.max(...all.map(b=>b[3]))];
  const depth=mean/H,emphasis=faces.reduce((sum,a)=>sum+(composition?.at(a.x,a.y)??1),0)/faces.length,opacity=Math.round((airy?(depth<.32?.70:depth<.55?.87:1):1)*(.83+.17*emphasis)*100)/100;
  out+='<g class="pm-ink-range" opacity="'+opacity+'">';
  // A secondary silhouette extends the existing ridge, rather than inventing
  // unrelated mountains. Keep it within the same conservative protection test.
  if(airy&&conventional&&faces.length===rawFaces.length&&depth<.55&&safeBox(whole[0]-4*span,whole[1]-14*span,whole[2]+4*span,whole[3])){
   const shadow=faces.map(a=>[a.topX,a.topY-(6+Math.min(8,a.hh*.12))*span]),rim=[[first.x-first.w,first.footY-5*span]];
   for(let k=0;k<shadow.length;k++){const a=shadow[k],b=faces[k];rim.push([a[0]-b.w*.46,a[1]+b.hh*.46],a,[a[0]+b.w*.4,a[1]+b.hh*.38]);}
   rim.push([last.x+last.w,last.footY-5*span]);
   for(let k=1;k<rim.length;k++)rim[k][0]=Math.max(rim[k][0],rim[k-1][0]+.1);
   const distant=curve(rim)+'L'+pt(last.x,last.footY)+'L'+pt(first.x,first.footY)+'Z';
   out+='<path class="pm-distant-ridge" d="'+distant+'" fill="#9eafa6" stroke="#a6b4aa" stroke-width="'+fmt(.65*span)+'" opacity="'+(rich?.42:.29)+'"/>';
  }
  const votes=new Map();for(const a of faces){const b=biomeAt(climate,W,H,a.x,a.y);if(b!=='sea')votes.set(b,(votes.get(b)||0)+1);}
  const rangeBiome=[...votes].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]||'temperate',rangePalette=biomePalette[rangeBiome];
  if(conventional&&faces.length===rawFaces.length&&safeBox(...whole))out+='<path d="'+silhouette+'" fill="'+(rangePalette?.base||(far?'#bdcbb0':'#9db995'))+'" stroke="'+(far?'#8a9e85':'#5d7961')+'" stroke-width="'+fmt(.8*span)+'" stroke-linejoin="round"/>';
  // Independently protected saddles reconnect consecutive safe peaks.
  for(let i=1;i<rawFaces.length;i++){
   const a=rawFaces[i-1],b=rawFaces[i];
   if(!faces.includes(a)||!faces.includes(b)||a.kind==='tower'||b.kind==='tower')continue;
   const x0=a.x,x1=b.x,mid=(x0+x1)/2,y0=a.footY,y1=b.footY,baseY=(y0+y1)/2,crest=baseY-Math.min(a.hh,b.hh)*.30;
   if(x1<=x0||!safeBox(x0,Math.min(crest-3*span,y0-a.hh*.32,y1-b.hh*.32),x1,Math.max(y0,y1)+5*span))continue;
   if([.2,.4,.6,.8].some(t=>sample((a.x+(b.x-a.x)*t)/W,(a.y+(b.y-a.y)*t)/H)<threshold*.78))continue;
   const kind=biomeAt(climate,W,H,mid,(a.y+b.y)/2),fill=biomePalette[kind]?.base||'#a8b99a';
   out+='<path class="pm-ridge-saddle" d="M'+pt(x0,y0-a.hh*.32)+'Q'+pt(mid,crest-3*span)+' '+pt(x1,y1-b.hh*.32)+'L'+pt(x1,y1)+'Q'+pt(mid,baseY+5*span)+' '+pt(x0,y0)+'Z" fill="'+fill+'" opacity=".85"/>';
  }
  // Each face has a sharply outlined crest, a mineral-colored sunlit slope,
  // a shaded ravine and curved rock folds, all varied by its own seed.
  for(const a of [...faces].sort((a,b)=>a.y-b.y)){
   const {topX:x,topY:y,w,hh:h,footY:fy}=a,fx=a.x,rr=local(),left=[fx-w*.80,fy],right=[fx+w*.78,fy],mid=[x+w*(.10+rr*.14),y+h*.47],toe=[fx+w*.08,fy+3*span];
   const leftEdge=[[x-w*.18,y+h*.19],[x-w*.38,y+h*.37],[x-w*.45,y+h*.52]];
   const rightEdge=[[x+w*.15,y+h*.25],[x+w*.39,y+h*.44],[x+w*.45,y+h*.64]];
   const type=a.kind;
   const profile=type==='mesa'?'M'+pt(...left)+'L'+pt(x-w*.56,y+h*.57)+'L'+pt(x-w*.46,y+h*.46)+'L'+pt(x-w*.36,y+h*.12)+'L'+pt(x-w*.25,y+h*.04)+'L'+pt(x+w*.28,y)+'L'+pt(x+w*.43,y+h*.12)+'L'+pt(x+w*.46,y+h*.43)+'L'+pt(x+w*.64,y+h*.66)+'L'+pt(...right)+'Q'+pt(fx,fy+5*span)+' '+pt(...left)+'Z':
    type==='badland'?'M'+pt(...left)+'L'+pt(x-w*.54,y+h*.55)+'L'+pt(x-w*.34,y+h*.25)+'L'+pt(x-w*.20,y+h*.45)+'L'+pt(x,y)+'L'+pt(x+w*.19,y+h*.42)+'L'+pt(x+w*.36,y+h*.23)+'L'+pt(x+w*.59,y+h*.65)+'L'+pt(...right)+'Q'+pt(fx,fy+5*span)+' '+pt(...left)+'Z':
    type==='tower'?'M'+pt(...left)+'Q'+pt(x-w*.50,y+h*.84)+' '+pt(x-w*.36,y+h*.62)+'L'+pt(x-w*.31,y+h*.22)+'Q'+pt(x-w*.29,y+h*.02)+' '+pt(x,y)+'Q'+pt(x+w*.29,y-h*.03)+' '+pt(x+w*.34,y+h*.24)+'L'+pt(x+w*.40,y+h*.70)+'Q'+pt(x+w*.56,fy-4*span)+' '+pt(...right)+'Q'+pt(fx,fy+5*span)+' '+pt(...left)+'Z':
    type==='alpine'?'M'+pt(...left)+'L'+pt(x-w*.54,y+h*.42)+'L'+pt(x-w*.33,y+h*.20)+'L'+pt(x-w*.17,y+h*.33)+'L'+pt(x,y)+'L'+pt(x+w*.18,y+h*.15)+'L'+pt(x+w*.28,y+h*.08)+'L'+pt(x+w*.42,y+h*.40)+'L'+pt(x+w*.59,y+h*.57)+'L'+pt(...right)+'Q'+pt(fx,fy+6*span)+' '+pt(...left)+'Z':
    type==='escarpment'?'M'+pt(...left)+'Q'+pt(x-w*.60,y+h*.62)+' '+pt(x-w*.38,y+h*.23)+'L'+pt(x-w*.15,y)+'L'+pt(x+w*.24,y+h*.08)+'L'+pt(x+w*.29,y+h*.53)+'L'+pt(x+w*.48,y+h*.72)+'L'+pt(...right)+'Q'+pt(fx,fy+6*span)+' '+pt(...left)+'Z':
    type==='hill'?'M'+pt(...left)+'Q'+pt(x-w*.70,y+h*.35)+' '+pt(x-w*.23,y+h*.13)+'Q'+pt(x+w*.14,y-h*.12)+' '+pt(x+w*.43,y+h*.32)+'Q'+pt(x+w*.62,y+h*.65)+' '+pt(...right)+'Q'+pt(fx,fy+8*span)+' '+pt(...left)+'Z':
    type==='ridge'?'M'+pt(...left)+'L'+pt(x-w*.55,y+h*.49)+'L'+pt(x-w*.26,y+h*.28)+'L'+pt(x-w*.12,y+h*.32)+'L'+pt(x,y)+'L'+pt(x+w*.22,y+h*.18)+'L'+pt(x+w*.39,y+h*.11)+'L'+pt(x+w*.59,y+h*.47)+'L'+pt(...right)+'Q'+pt(fx,fy+8*span)+' '+pt(...left)+'Z':
    type==='crag'?'M'+pt(...left)+'L'+pt(x-w*.32,y+h*.46)+'L'+pt(x-w*.25,y+h*.12)+'L'+pt(x-w*.05,y)+'L'+pt(x+w*.25,y+h*.06)+'L'+pt(x+w*.30,y+h*.54)+'L'+pt(...right)+'Q'+pt(fx,fy+5*span)+' '+pt(...left)+'Z':
    'M'+pt(x,y)+leftEdge.map(a=>'L'+pt(...a)).join('')+'Q'+pt(fx-w*.64,y+h*.84)+' '+pt(...left)+'Q'+pt(fx,fy+10*span)+' '+pt(...right)+rightEdge.slice().reverse().map(a=>'L'+pt(...a)).join('')+'Z';
   const biome=biomeAt(climate,W,H,a.x,a.y),pal=biomePalette[biome],snow=alpineCover(climate,W,H,a.x,a.y);
   const colors=pal?[pal.light,pal.dark]:type==='hill'?['#d1d4ac','#bcc79a']:type==='crag'?['#a4b1a1','#899e8a']:type==='ridge'?['#bac9ac','#94b39a']:['#bdcda8','#a7be93'];
   out+='<path class="pm-landform-'+type+'" data-biome="'+biome+'" d="'+profile+'" fill="'+colors[far?0:1]+'" stroke="'+(pal?.ink||'#607c63')+'" stroke-opacity="'+(far?.60:.95)+'" stroke-width="'+fmt(.9*span)+'" stroke-linejoin="round"/>';
   const clip='pm-ridge-'+hash(seed+'/'+a.x+'/'+a.y).toString(16);out+='<defs><clipPath id="'+clip+'"><path d="'+profile+'"/></clipPath></defs><g clip-path="url(#'+clip+')">';
   const shade='M'+pt(x,y)+'L'+pt(...rightEdge[0])+'L'+pt(...rightEdge[1])+'L'+pt(...rightEdge[2])+'L'+pt(...right)+'Q'+pt(fx+w*.45,fy+5*span)+' '+pt(...toe)+'Q'+pt(x+w*.24,y+h*.76)+' '+pt(...mid)+'L'+pt(x+w*.07,y+h*.22)+'Z';
   out+='<path d="'+shade+'" fill="'+(pal?.shade||(far?'#819f88':'#547e6a'))+'" fill-opacity="'+(far?.78:.91)+'"/>';
   out+='<path d="'+curve([[x,y],[x-w*.12,y+h*.24],[x+w*.04,y+h*.37],mid,[fx+w*.15,y+h*.72],toe])+'" stroke="'+(pal?.ridge||'#e0ddae')+'" stroke-width="'+fmt(1.45*span)+'" fill="none" stroke-linecap="round"/>';
   if(snow>=.12&&type!=='hill'){
    const capY=y+h*(.14+snow*.24);out+='<path class="pm-snowcap" data-snow="'+fmt(snow*100)+'" data-y="'+fmt(a.y/H)+'" d="M'+pt(x-w*.7,y-h*.12)+'H'+fmt(x+w*.8)+'V'+fmt(capY)+'L'+pt(x+w*.34,capY-h*.09)+'L'+pt(x+w*.19,capY+h*.12)+'L'+pt(x,capY-h*.08)+'L'+pt(x-w*.24,capY+h*.10)+'L'+pt(x-w*.52,capY-h*.06)+'Z" fill="#f0eee3" opacity=".94"/>';
   }
   // Shape-specific brushwork, clipped to the existing face.
   if(type==='mesa'||type==='badland'||type==='hill'||type==='escarpment'||type==='tower'){
    let texture='';
    for(let j=0;j<3;j++){
     const k=(j+1)/4;
     if(type==='mesa'||type==='badland')texture+='M'+pt(x-w*.85,y+h*k)+'Q'+pt(x,y+h*(k-.04))+' '+pt(x+w*.85,y+h*(k+.025));
     else if(type==='hill')texture+='M'+pt(x-w*.68,y+h*(.48+k*.38))+'Q'+pt(x-w*.10,y+h*(.08+k*.66))+' '+pt(x+w*.65,y+h*(.51+k*.37));
     else texture+='M'+pt(x+w*(k-.5)*.55,y+h*.16)+'Q'+pt(x+w*(k-.5)*.60,y+h*.57)+' '+pt(fx+w*(k-.5)*.85,fy);
    }
    out+='<path class="pm-lod-fold" d="'+texture+'" stroke="'+(pal?.ink||'#60785b')+'" stroke-width="'+fmt(.85*span)+'" stroke-opacity=".62" fill="none" stroke-linecap="round"/>';
   }
   const ink=[],highlight=[],folds=quality==='light'?2:Math.max(2,Math.round((quality==='fine'?6:4)*(.63+.37*(composition?.at(a.x,a.y)??1))));
   for(let i=0;i<folds;i++){const t=(i+1)/(folds+1),a1=[x-w*.15-w*.24*t,y+h*(.25+.30*t)],a2=[fx-w*(.17+.39*t),y+h*(.63+.12*t)],a3=[fx-w*(.35+.35*t),fy-2*span-local()*6*span];ink.push(curve([a1,[a1[0]+w*.035,a1[1]+h*.13],a2,a3]));
    const b1=[x+w*(.08+.27*t),y+h*(.30+.23*t)],b2=[fx+w*(.23+.36*t),y+h*(.68+.1*t)],b3=[fx+w*(.36+.33*t),fy-2*span];highlight.push(curve([b1,[b1[0]-w*.035,b1[1]+h*.15],b2,b3]));}
   out+='<path class="pm-lod-fold" d="'+ink.join('')+'" stroke="'+(pal?.ink||'#60785b')+'" stroke-width="'+fmt(.9*span)+'" stroke-opacity="'+(['mesa','badland','hill','tower','escarpment'].includes(type)?'.25':'.75')+'" fill="none" stroke-linecap="round"/><path class="pm-lod-highlight" d="'+highlight.join('')+'" stroke="'+(pal?.light||'#b2c3a0')+'" stroke-width="'+fmt(.75*span)+'" stroke-opacity=".74" fill="none" stroke-linecap="round"/></g>';
  }
  out+='</g>';
  // Mist follows low portions of these very same mountain faces. Skip dry
  // and marine climates, and keep its full bounds away from named places.
  if(airy&&mistCount<mistCap){
   const mr=rng(seed+'/mist/'+chain.map(a=>a.x+':'+a.y).join('/'));
   const pick=faces[Math.floor(mr()*faces.length)],biome=biomeAt(climate,W,H,pick.x,pick.y);
   if(!['desert','steppe','sea'].includes(biome)&&mr()<(rich?.94:.68)){
    const x=pick.x+(mr()-.5)*pick.w*.4,y=pick.footY-pick.hh*(.16+mr()*.14),w=pick.w*(1.0+mr()*.55),h=(6+mr()*7)*span;
    const protect=nodes.every(n=>n.x+34*span<x-w||n.x-34*span>x+w||n.y+32*span<y-h*1.7||n.y-35*span>y+h*1.7);
    if(protect&&safeBox(x-w,y-h*1.7,x+w,y+h*1.7)&&x-w>=0&&x+w<=W&&y-h*1.7>=0&&y+h*1.7<=H){
     const d='M'+pt(x-w,y)+'C'+pt(x-w*.72,y-h*.65)+' '+pt(x-w*.44,y-h*1.4)+' '+pt(x-w*.12,y-h*.65)+'S'+pt(x+w*.58,y-h*.20)+' '+pt(x+w,y-h*.40)+'C'+pt(x+w*.74,y+h*.66)+' '+pt(x+w*.40,y+h*.83)+' '+pt(x+w*.08,y+h*.48)+'S'+pt(x-w*.64,y+h*1.15)+' '+pt(x-w,y)+'Z';
     out+='<path class="pm-valley-mist" d="'+d+'" fill="url(#'+mistId+')" pointer-events="none"/>';mistCount++;
    }
   }
  }
 }
 return out;
}


function landscapeDetails(m,p,data,composition){
 if(!data.heightfield)return '';
 const {W,H,nodes}=p,{cols,rows,values,scale}=data.heightfield,seed=m.seed||m.name,r=rng(seed+'/landscape-details'),q=getQuality(),span=Math.min(W/800,H/600);
 const at=(i,j)=>values[Math.max(0,Math.min(rows-1,j))*cols+Math.max(0,Math.min(cols-1,i))]/scale;
 const fmt=v=>Math.round(v*10)/10,xy=(x,y)=>fmt(x)+' '+fmt(y),near=(x,y,d)=>nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d*span);
 const water=[];for(const river of data.rivers)for(let i=0;i<river.points.length;i+=2)water.push([river.points[i]*W/1000,river.points[i+1]*H/1000]);
 const lakes=data.lakes.map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 const wet=(x,y,d)=>water.some(a=>Math.hypot(x-a[0],y-a[1])<d*span)||lakes.some(a=>{let inPoly=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if(Math.hypot(x-u[0],y-u[1])<d*span)return true;if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])inPoly=!inPoly;}return inPoly;});
 const groups={grass:[],sand:[],rock:[],field:[]},chosen=[],cap=q==='light'?42:q==='fine'?125:80;
 const samples=[];for(let j=3;j<rows-3;j+=3)for(let i=3;i<cols-3;i+=3){const x=(i+(r()-.5)*2)/(cols-1)*W,y=(j+(r()-.5)*2)/(rows-1)*H,h=at(i,j),slope=Math.hypot(at(i+1,j)-at(i-1,j),at(i,j+1)-at(i,j-1));const weight=composition.at(x,y);if(r()<.40+.60*weight)samples.push({x,y,h,slope,key:r()-.40*weight});}
 samples.sort((a,b)=>a.key-b.key);
 for(const {x,y,h,slope} of samples){if(chosen.length>=cap)break;if(x<24*span||x>W-24*span||y<24*span||y>H-24*span||near(x,y,35)||wet(x,y,15)||chosen.some(a=>Math.hypot(x-a.x,y-a.y)<26*span))continue;
  if(h>.38||biomeAt(data.climate,W,H,x,y)==='sea')continue;const town=nodes.some(n=>['settlement','hilltown'].includes(n.terrainRole)&&Math.hypot(x-n.x,y-n.y)<100*span);
  const local=rng(seed+'/detail/'+Math.round(x)+'/'+Math.round(y)),biome=biomeAt(data.climate,W,H,x,y);if(['desert','snow','steppe','wetland','tropical'].includes(biome))continue;const type=biome==='desert'?'sand':biome==='snow'?'rock':town&&h<.15&&slope<.06&&local()<.48?'field':h>.17&&slope>.045?'rock':biome==='steppe'&&local()<.22?'sand':'grass';
  chosen.push({x,y});const z=span*(.7+local()*.7)*(.80+.20*composition.at(x,y)),g=groups[type];
  if(type==='field'){const w=10*z,h=7*z;g.push('<g transform="translate('+xy(x,y)+') rotate('+Math.round(local()*38-19)+')"><path d="M'+xy(-w,-h)+'H'+fmt(w)+'V'+fmt(h)+'H'+fmt(-w)+'Z" fill="#d0d1a3" stroke="#a9aa80" stroke-width=".6"/><path d="'+[1,2,3].map(i=>'M'+xy(-w+i*w/2,-h)+'V'+fmt(h)).join('')+'" stroke="#a9aa80" fill="none" stroke-width=".65"/></g>');}
  else if(type==='rock'){g.push('<g transform="translate('+xy(x,y)+') scale('+z+')"><path d="M-9 3L-5 -4 0 -6 4 1 8 -2 11 4Z" fill="#b8b9a1" stroke="#8c957c" stroke-width=".7"/><path d="M0 -6L-1 2M4 1L8 4" stroke="#7d8b77" fill="none" stroke-width=".65"/></g>');}
  else if(type==='sand'){g.push('<path d="M'+xy(x-10*z,y)+'q'+xy(5*z,-2*z)+' '+xy(10*z,0)+'t'+xy(10*z,0)+'M'+xy(x-5*z,y+4*z)+'q'+xy(4*z,-1*z)+' '+xy(9*z,0)+'" stroke="#b7a581" opacity=".55" fill="none" stroke-width="'+fmt(.8*span)+'"/>');}
  else{g.push('<path d="M'+xy(x-3*z,y+3*z)+'q'+xy(1*z,-5*z)+' '+xy(-2*z,-8*z)+'M'+xy(x,y+3*z)+'q'+xy(0,-5*z)+' '+xy(2*z,-9*z)+'M'+xy(x+3*z,y+3*z)+'q'+xy(2*z,-4*z)+' '+xy(6*z,-6*z)+'" stroke="#8e9c72" fill="none" opacity=".68" stroke-width="'+fmt(.85*span)+'" stroke-linecap="round"/>');}
 }
 return Object.entries(groups).map(([k,v])=>'<g class="pm-landscape-'+k+'">'+v.join('')+'</g>').join('');
}


/* Lowland vegetation and alluvial texture patches, not political boundaries.
   The patch extent is constrained by the source elevation and sampled water. */
function landscapeRegions(m,p,data,composition){
 if(!data.heightfield)return '';
 const {W,H,nodes}=p,{cols,rows,values,scale}=data.heightfield,span=Math.min(W/800,H/600),r=rng((m.seed||m.name)+'/land-regions-v1'),quality=getQuality(),cap=quality==='light'?9:quality==='fine'?24:16;
 const max=Math.max(...values)/scale||1,at=(x,y)=>values[Math.max(0,Math.min(rows-1,Math.round(y/H*(rows-1))))*cols+Math.max(0,Math.min(cols-1,Math.round(x/W*(cols-1))))]/scale;
 const shore=[];for(const v of data.rivers)for(let i=0;i<v.points.length;i+=2)shore.push([v.points[i]*W/1000,v.points[i+1]*H/1000]);
 const lakes=data.lakes.map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 const inLake=(x,y)=>lakes.some(a=>{let inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])inside=!inside;}return inside;});
 const nearWater=(x,y,d)=>shore.some(a=>(a[0]-x)**2+(a[1]-y)**2<d*d)||lakes.some(a=>a.some(v=>(v[0]-x)**2+(v[1]-y)**2<d*d));
 const nearTown=(x,y)=>nodes.some(n=>['settlement','hilltown','port'].includes(n.terrainRole)&&Math.hypot(n.x-x,n.y-y)<120*span);
 const low=(x,y)=>at(x,y)<max*.21,fmt=v=>Math.round(v*10)/10,pt=(x,y)=>fmt(x)+' '+fmt(y);
 const candidates=[];for(let j=4;j<rows-4;j+=4)for(let i=4;i<cols-4;i+=4){const x=i/(cols-1)*W,y=j/(rows-1)*H,v=at(x,y);
  if(v>max*.42||biomeAt(data.climate,W,H,x,y)==='sea'||inLake(x,y)||nodes.some(n=>Math.hypot(x-n.x,y-n.y)<47*span))continue;
  const biome=biomeAt(data.climate,W,H,x,y);
  const kind=biome==='desert'||biome==='snow'?'foothill':low(x,y)&&nearWater(x,y,48*span)?'alluvial':low(x,y)&&nearTown(x,y)?'cultivated':v>max*.17?'foothill':'meadow';
  const weight=composition.at(x,y);if(r()<.55+.45*weight)candidates.push({x,y,kind,biome,score:r()+.34*weight+(kind==='alluvial'?.19:kind==='cultivated'?.12:0)});
 }
 candidates.sort((a,b)=>b.score-a.score);const chosen=[],out=[];
 for(const a of candidates){if(chosen.length>=cap)break;if(chosen.some(b=>Math.hypot(a.x-b.x,a.y-b.y)<82*span))continue;
  const x=a.x,y=a.y,weight=composition.at(x,y),rx=(25+r()*28)*span*(.84+.16*weight),ry=(13+r()*19)*span*(.84+.16*weight),points=[];
  for(let i=0;i<12;i++){const t=i*Math.PI/6,f=.75+r()*.23;points.push([x+Math.cos(t)*rx*f,y+Math.sin(t)*ry*f]);}
  if(points.some(([u,v])=>u<12||v<12||u>W-12||v>H-12||at(u,v)>max*.48||biomeAt(data.climate,W,H,u,v)==='sea'||inLake(u,v)||nodes.some(n=>Math.hypot(n.x-u,n.y-v)<30*span)))continue;
  if(a.kind==='cultivated'&&points.some(([u,v])=>!low(u,v)||nearWater(u,v,10*span)))continue;
  chosen.push(a);
  const mid=(u,v)=>pt((u[0]+v[0])/2,(u[1]+v[1])/2),d='M'+mid(points.at(-1),points[0])+points.map((p,i)=>'Q'+pt(...p)+' '+mid(p,points[(i+1)%points.length])).join('')+'Z';
  const palette={snow:'#d8e0d9',desert:'#dac198',steppe:'#c9c99e',tropical:'#a3bf96',wetland:'#b3cdb7'},fallback={alluvial:'#c1cfb5',cultivated:'#d4d3a8',foothill:'#b8c3a3',meadow:'#c8d1aa'}[a.kind];
  const tones=[a.biome,a.biome,...points.map(([u,v])=>biomeAt(data.climate,W,H,u,v))].filter(k=>k!=='sea').map(k=>palette[k]||fallback);
  const fill='#'+[1,3,5].map(i=>Math.round(tones.reduce((sum,c)=>sum+parseInt(c.slice(i,i+2),16),0)/(tones.length||1)).toString(16).padStart(2,'0')).join('');
  let brush='';
  for(let i=0;i<Math.round((quality==='light'?4:8)*(.45+.55*weight));i++){
   const u=x+(r()-.5)*rx*1.15,v=y+(r()-.5)*ry*.85;
   if(a.kind==='cultivated'){const len=(8+r()*12)*span;brush+='M'+pt(u-len/2,v)+'q'+pt(len*.5,-2*span)+' '+pt(len,0);}
   else if(a.kind==='alluvial'){brush+='M'+pt(u-6*span,v)+'q'+pt(6*span,-2*span)+' '+pt(12*span,0);}
   else{brush+='M'+pt(u-2*span,v+2*span)+'l'+pt(-1*span,-4*span)+'m'+pt(4*span,4*span)+'l'+pt(2*span,-5*span);}
  }
  out.push('<g class="pm-region-'+a.kind+'"><path d="'+d+'" fill="'+fill+'" opacity="'+fmt((a.kind==='cultivated'?.42:.31)*(.70+.30*weight))+'"/><path d="'+brush+'" stroke="'+(a.kind==='alluvial'?'#829f8a':'#9aa67d')+'" stroke-width="'+fmt(.8*span)+'" opacity=".48" fill="none" stroke-linecap="round"/></g>');
 }
 return '<g class="pm-landscape-regions">'+out.join('')+'</g>';
}



/* Shared river art geometry: keep all network endpoints and shared vertices,
   round only intermediate corners, never alter drainage or named waters. */
const waterGeometryCache=new WeakMap();
function waterGeometry(data,W,H){
 const list=data.rivers||[],old=waterGeometryCache.get(list);if(old?.W===W&&old.H===H)return old.geometry;
 const span=Math.min(W/800,H/600),key=(x,y)=>x+','+y,ends=new Map(),counts=new Map();
 for(const r of list){const a=r.points;for(let i=0;i<a.length;i+=2){const k=key(a[i],a[i+1]);counts.set(k,(counts.get(k)||0)+1);}const k=key(a.at(-2),a.at(-1));if(!ends.has(k))ends.set(k,[]);ends.get(k).push(r.width);}
 const sea=(x,y)=>{const c=data.coast;if(!c)return false;const i=Math.max(0,Math.min(c.cols-1,Math.round(x/W*(c.cols-1)))),j=Math.max(0,Math.min(c.rows-1,Math.round(y/H*(c.rows-1))));return c.mask[j][i]==='1';};
 const point=(a,i)=>[a[i]*W/1000,a[i+1]*H/1000],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const geometry=list.map(r=>{
  const a=r.points,raw=Array.from({length:a.length/2},(_,i)=>point(a,i*2)),points=[raw[0]];
  const add=p=>{if(dist(points.at(-1),p)>.005)points.push(p);};
  for(let i=1;i<raw.length-1;i++){
   const u=raw[i-1],v=raw[i],w=raw[i+1],l=dist(u,v),h=dist(v,w),k=key(a[i*2],a[i*2+1]);
   if(l<.01||h<.01||counts.get(k)>1||sea(...u)||sea(...v)||sea(...w)){add(v);continue;}
   const dot=((v[0]-u[0])*(w[0]-v[0])+(v[1]-u[1])*(w[1]-v[1]))/(l*h);
   if(dot>.995){continue;}
   const cut=Math.min(l,h)*.43,A=mix(v,u,cut/l),B=mix(v,w,cut/h),curve=[];
   for(let j=0;j<=4;j++){const t=j/4;curve.push(mix(mix(A,v,t),mix(v,B,t),t));}
   if(curve.some(p=>sea(...p))){add(v);continue;}
   for(const p of curve)add(p);
  }
  add(raw.at(-1));
  // Straight runs on the drainage lattice may still look like canals.
  // A tiny bounded lowland bend, only within the original grid corridor.
  const smooth=[points[0]],hf=data.heightfield;
  const elev=(p)=>hf?hf.values[Math.max(0,Math.min(hf.rows-1,Math.round(p[1]/H*(hf.rows-1))))*hf.cols+Math.max(0,Math.min(hf.cols-1,Math.round(p[0]/W*(hf.cols-1))))]/hf.scale:1;
  for(let i=1;i<points.length;i++){
   const u=points[i-1],v=points[i],l=dist(u,v),mid=mix(u,v,.5);
   if(l>24*span&&Math.max(elev(u),elev(v),elev(mid))<.28&&!sea(...u)&&!sea(...v)){
    const sign=(hash(u.join(',')+'/'+v.join(','))>>>0)%2?1:-1,offset=Math.min(4*span,l*.065)*sign;
    const normal=[-(v[1]-u[1])/l,(v[0]-u[0])/l],bend=[];
    for(let j=1;j<5;j++){const t=j/5,p=mix(u,v,t),d=Math.sin(Math.PI*t)*offset;bend.push([p[0]+normal[0]*d,p[1]+normal[1]*d]);}
    if(bend.every(p=>p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H&&!sea(...p)&&elev(p)<.32))smooth.push(...bend);
   }smooth.push(v);
  }
  points.splice(0,points.length,...smooth);
  const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens.at(-1)+dist(points[i-1],points[i]));
  const incoming=ends.get(key(a[0],a[1]))||[],endWidth=Math.max(1.25,Math.min(7.2,r.width*.76))*span;
  const startWidth=incoming.length?Math.min(endWidth,Math.max(1.05*span,Math.sqrt(incoming.reduce((v,w)=>v+(w*.76*span)**2,0))*.88)):Math.max(.65*span,endWidth*.32);
  const widths=lens.map(d=>{const t=d/(lens.at(-1)||1);return startWidth+(endWidth-startWidth)*(t*t*(3-2*t));});
  return {points,widths,width:r.width,start:raw[0],end:raw.at(-1)};
 });
 waterGeometryCache.set(list,{W,H,geometry});return geometry;
}
function paintWaterways(m,p,data){
 const {W,H}=p,span=Math.min(W/800,H/600),fmt=v=>Math.round(v*10)/10,pt=a=>a.map(fmt).join(' '),geom=waterGeometry(data,W,H),q=getQuality();
 const outline=(g,extra)=>{
  const a=g.points;if(a.length<2)return '';
  const left=[],right=[];
  for(let i=0;i<a.length;i++){
   const u=a[Math.max(0,i-1)],v=a[Math.min(a.length-1,i+1)],dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1,r=g.widths[i]/2+extra;
   left.push([a[i][0]-dy/l*r,a[i][1]+dx/l*r]);right.push([a[i][0]+dy/l*r,a[i][1]-dx/l*r]);
  }
  const end=g.widths.at(-1)/2+extra,start=g.widths[0]/2+extra;
  return 'M'+left.map(pt).join('L')+'A'+fmt(end)+' '+fmt(end)+' 0 0 0 '+pt(right.at(-1))+'L'+right.slice(0,-1).reverse().map(pt).join('L')+'A'+fmt(start)+' '+fmt(start)+' 0 0 0 '+pt(left[0])+'Z';
 };
 // Entire catchment in three passes so tributary banks do not cross the
 // receiving river. Use nonzero winding: shared ribbons stay filled.
 const lakePaths=(data.lakes||[]).map(a=>{
  const raw=Array.from({length:a.length/2-1},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]);
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const corners=raw.map((v,i)=>[lerp(v,raw[(i+raw.length-1)%raw.length],.36),v,lerp(v,raw[(i+1)%raw.length],.36)]);
  return 'M'+pt(corners[0][0])+corners.map((a,i)=>(i?'L'+pt(a[0]):'')+'Q'+pt(a[1])+' '+pt(a[2])).join('')+'Z';
 });
 const layer=(extra,fill,cls)=>'<g class="'+cls+'" fill="'+fill+'">'+lakePaths.map(d=>'<path d="'+d+'" stroke="'+fill+'" stroke-width="'+fmt(2*extra)+'" stroke-linejoin="round"/>').join('')+geom.map(g=>'<path d="'+outline(g,extra)+'"/>').join('')+'</g>';
 let s=layer(1.35*span,'#d1d1ab','pm-river-bank')+layer(.40*span,'#739b92','pm-river-edge')+layer(0,'#a6c7bf','pm-river-water');
 if(q!=='light'){
  if(lakePaths.length)s+='<g class="pm-lake-ripples" opacity=".65">'+lakePaths.map(d=>'<path d="'+d+'" fill="url(#pm-hatch-water)"/>').join('')+'</g>';
  let ripples='',n=0;const limit=q==='fine'?100:50;
  for(const g of geom){if(g.width<5)continue;for(let i=3;i<g.points.length-3&&n<limit;i+=8){const a=g.points[i],b=g.points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.4||g.widths[i]<3*span)continue;
   const length=Math.min(5*span,l*.8);ripples+='M'+pt(a)+'l'+pt([dx/l*length,dy/l*length]);n++;
  }}
  if(ripples)s+='<path class="pm-river-ripples" d="'+ripples+'" stroke="#d8e4ce" stroke-width="'+fmt(.6*span)+'" stroke-linecap="round" fill="none" opacity=".75"/>';
 }
 return '<g class="pm-natural-rivers">'+s+'</g>';
}

function transportVignettes(m,p,data,routes){
 if(!data?.heightfield||!routes)return '';
 const {W,H}=p,{cols,rows,values,scale}=data.heightfield,q=getQuality(),span=Math.min(W/800,H/600),max=q==='light'?4:q==='fine'?12:8,seed=m.seed||m.name;
 const segments=[];for(const river of waterGeometry(data,W,H))for(let i=1;i<river.points.length;i++)segments.push({a:river.points[i-1],b:river.points[i],width:river.width});
 const lakes=(data.lakes||[]).map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 const inLake=(x,y)=>lakes.some(a=>{let b=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])b=!b;}return b;});
 const at=(x,y)=>values[Math.max(0,Math.min(rows-1,Math.round(y/H*(rows-1))))*cols+Math.max(0,Math.min(cols-1,Math.round(x/W*(cols-1))))]/scale;
 const cross=(a,b,c,d)=>{const ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-c[0],vy=d[1]-c[1],den=ux*vy-uy*vx;if(Math.abs(den)<1e-8)return null;const x=c[0]-a[0],y=c[1]-a[1],t=(x*vy-y*vx)/den,u=(x*uy-y*ux)/den;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+t*ux,a[1]+t*uy]:null;};
 const pointSeg=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
 const used=[],out=[],fmt=v=>Math.round(v*10)/10;
 const clear=(x,y)=>x>30*span&&y>34*span&&x<W-30*span&&y<H-22*span&&biomeAt(data.climate,W,H,x,y)!=='sea'&&!inLake(x,y)&&!p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<44*span)&&!used.some(n=>Math.hypot(n[0]-x,n[1]-y)<65*span);
 function add(kind,x,y,angle=0){used.push([x,y]);const size=kind==='bridge'?.53:.46,style=regionalArchitecture({x,y,t:kind==='post'?'城镇':'其他',n:kind==='post'?'驿站':'桥'},p,data);out.push('<g class="pm-transport-'+kind+'" transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(angle)+') scale('+fmt(size*span*100)/100+')">'+miniature(kind,seed+'/'+kind+'/'+fmt(x)+'/'+fmt(y),style)+'</g>');}
 // Only recorded connections, not the optional inferred routes, are eligible.
 const lines=routes.recorded.filter(v=>v.route?.points?.length>1).slice(0,32);
 for(const {route} of lines){if(used.length>=max)break;const pts=route.points;
  for(let i=1;i<pts.length&&used.length<max;i++)for(const seg of segments){const z=cross(pts[i-1],pts[i],seg.a,seg.b);if(!z||!clear(...z))continue;
   const angle=Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])*180/Math.PI;
   add('bridge',...z,angle);if(used.length>=max)break;
  }
 }
 for(const {route} of lines){if(used.length>=max)break;const pts=route.points,lens=[0];for(let i=1;i<pts.length;i++)lens.push(lens.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  if(lens.at(-1)<150*span)continue;
  for(const frac of [.48,.68,.31]){const d=lens.at(-1)*frac,i=lens.findIndex(v=>v>=d);if(i<1)continue;const a=pts[i-1],b=pts[i],t=(d-lens[i-1])/(lens[i]-lens[i-1]||1),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   const h=at(x,y),slope=Math.hypot(at(x+10*span,y)-at(x-10*span,y),at(x,y+10*span)-at(x,y-10*span));
   if(!clear(x,y)||h>.22||slope>.09||segments.some(s=>pointSeg(x,y,s.a,s.b)<18*span))continue;
   add('post',x,y);break;
  }
 }
 return out.join('');
}


/* Marine art uses the same binary land/water mask as placement and navigation.
   Trace cell boundaries, round corners, and clip terrestrial decoration. */
function marineLandscape(m,p,data,landArt){
 const c=data.coast;if(!c)return landArt;
 const {W,H}=p,{cols:C,rows:R,mask}=c,seed=m.seed||m.name,r=rng(seed+'/marine-art'),q=getQuality();
 const land=(x,y)=>x>=0&&x<C&&y>=0&&y<R&&mask[y][x]==='0',edges=new Map(),all=[];
 function add(x,y,u,v){const e={x,y,u,v,dir:u>x?0:v>y?1:u<x?2:3,used:false},k=x+','+y;if(!edges.has(k))edges.set(k,[]);edges.get(k).push(e);all.push(e);}
 for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(land(x,y)){
  if(!land(x,y-1))add(x,y,x+1,y);if(!land(x+1,y))add(x+1,y,x+1,y+1);
  if(!land(x,y+1))add(x+1,y+1,x,y+1);if(!land(x-1,y))add(x,y+1,x,y);
 }
 const fmt=v=>Math.round(v*10)/10,xy=(x,y)=>[Math.max(0,Math.min(W,(x-.5)*W/(C-1))),Math.max(0,Math.min(H,(y-.5)*H/(R-1)))],pt=a=>a.map(fmt).join(' '),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],loops=[];
 for(const first of all){if(first.used)continue;let e=first,points=[xy(e.x,e.y)],closed=false;
  for(let k=0;k<=all.length;k++){e.used=true;points.push(xy(e.u,e.v));if(e.u===first.x&&e.v===first.y){closed=true;break;}
   const opts=(edges.get(e.u+','+e.v)||[]).filter(v=>!v.used),rank=d=>[1,0,3,2].indexOf((d-e.dir+4)%4);opts.sort((a,b)=>rank(a.dir)-rank(b.dir));if(!opts.length)break;e=opts[0];
  }
  if(closed&&points.length>=5){points.pop();loops.push(points);}
 }
 const path=loops.map(a=>'M'+pt(mid(a.at(-1),a[0]))+a.map((b,i)=>'Q'+pt(b)+' '+pt(mid(b,a[(i+1)%a.length]))).join('')+'Z').join('');
 const id='pm-coast-'+(hash(seed+'/marine')>>>0).toString(16),span=Math.min(W/800,H/600);
 // Sparse hand-drawn wavelets in open water, with quieter coastal shallows.
 let waves='',shoals='',count=0,limit=q==='light'?75:q==='fine'?210:130;
 const mouths=[],marsh=[];
 for(let y=2;y<R-2&&count<limit;y+=3)for(let x=2;x<C-2&&count<limit;x+=3){
  if(land(x,y)||r()<.32)continue;const px=x*W/(C-1),py=y*H/(R-1);
  if(p.nodes.some(n=>Math.hypot(n.x-px,n.y-py)<32*span))continue;
  const close=[[-2,0],[2,0],[0,-2],[0,2]].some(([u,v])=>land(x+u,y+v)),z=(4+r()*8)*span;
  const d='M'+fmt(px-z)+' '+fmt(py)+'q'+fmt(z*.5)+' '+fmt(-z*.25)+' '+fmt(z)+' 0t'+fmt(z)+' 0';
  if(close)shoals+=d;else waves+=d;count++;
 }
 // Mark actual river outlets only, where the downstream endpoint meets sea.
 const isSea=(x,y)=>!land(Math.round(x/W*(C-1)),Math.round(y/H*(R-1)));
 const used=[];
 for(const river of data.rivers||[]){
  if(mouths.length>=(q==='light'?5:10))break;
  const a=river.points;if(a.length<4)continue;
  const x=a.at(-2)*W/1000,y=a.at(-1)*H/1000,px=a.at(-4)*W/1000,py=a.at(-3)*H/1000;
  if(!isSea(x,y)||isSea(px,py)||used.some(v=>Math.hypot(v[0]-x,v[1]-y)<35*span))continue;
  const angle=Math.atan2(y-py,x-px)*180/Math.PI,w=(8+river.width*.55)*span;
  used.push([x,y]);
  mouths.push('<g class="pm-river-mouth" transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(angle)+')"><path d="M0 0Q'+fmt(w)+' '+fmt(-w*.9)+' '+fmt(w*2)+' '+fmt(-w*.6)+'Q'+fmt(w*2.7)+' 0 '+fmt(w*2)+' '+fmt(w*.6)+'Q'+fmt(w)+' '+fmt(w*.9)+' 0 0Z" fill="#d2d9b9" opacity=".70"/><path d="M'+fmt(w*.4)+' 0Q'+fmt(w)+' '+fmt(-w*.25)+' '+fmt(w*1.5)+' '+fmt(-w*.2)+'M'+fmt(w*.4)+' 0Q'+fmt(w)+' '+fmt(w*.25)+' '+fmt(w*1.5)+' '+fmt(w*.2)+'" stroke="#91b0a0" stroke-width=".85" fill="none" opacity=".8"/></g>');
 }
 // Reeds are placed on coastal low ground near fresh-water mouths, not every shore.
 const hf=data.heightfield,cap=q==='light'?12:q==='fine'?44:26;
 if(hf)for(let j=2;j<R-2&&marsh.length<cap;j+=2)for(let i=2;i<C-2&&marsh.length<cap;i+=2){
  if(!land(i,j)||hf.values[j*C+i]/hf.scale>.11||r()<.34||![[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([u,v])=>!land(i+u,j+v)))continue;
  const x=i*W/(C-1),y=j*H/(R-1);if(!used.some(v=>Math.hypot(v[0]-x,v[1]-y)<75*span)||p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<34*span))continue;
  const z=(.7+r()*.55)*span;marsh.push('<g class="pm-coastal-marsh" transform="translate('+fmt(x)+' '+fmt(y)+') scale('+fmt(z)+')"><path d="M-4 3Q-5 -3 -7 -5M0 3Q-2 -3 1 -9M3 3Q4 -2 7 -6M6 3Q8 0 9 -2" fill="none" stroke="#839b76" stroke-width="1.05" stroke-linecap="round"/><path d="M1 -9v-3M7 -6l1 -3" stroke="#aa9e72" stroke-width="1.3" stroke-linecap="round"/></g>');
 }
 return '<g class="pm-marine"><defs><clipPath id="'+id+'"><path d="'+path+'" clip-rule="evenodd" fill-rule="evenodd"/></clipPath></defs><rect width="'+W+'" height="'+H+'" fill="#b8cfc5"/><path d="'+waves+'" fill="none" stroke="#7eaa9e" opacity=".60" stroke-width="'+fmt(.85*span)+'" stroke-linecap="round"/><path d="'+shoals+'" fill="none" stroke="#e1e4cb" opacity=".8" stroke-width="'+fmt(1.1*span)+'"/>'+mouths.join('')+'<path d="'+path+'" fill="none" stroke="#d6d7b3" stroke-width="'+fmt(11*span)+'" stroke-linejoin="round"/><g clip-path="url(#'+id+')">'+landArt+marsh.join('')+'</g><path d="'+path+'" fill="none" stroke="#78998b" stroke-width="'+fmt(1.15*span)+'" stroke-linejoin="round"/></g>';
}

/* Seeded forest communities on existing anchors, using shared river geometry. */
function forestCommunities(m,p,data,composition){
 const {W,H,nodes}=p,span=Math.min(W/800,H/600),q=getQuality(),seed=m.seed||m.name,fmt=v=>Math.round(v*10)/10;
 const hf=data.heightfield,at=(x,y)=>hf?hf.values[Math.max(0,Math.min(hf.rows-1,Math.round(y/H*(hf.rows-1))))*hf.cols+Math.max(0,Math.min(hf.cols-1,Math.round(x/W*(hf.cols-1))))]/hf.scale:0;
 const coast=data.coast,sea=(x,y)=>coast&&coast.mask[Math.max(0,Math.min(coast.rows-1,Math.round(y/H*(coast.rows-1))))][Math.max(0,Math.min(coast.cols-1,Math.round(x/W*(coast.cols-1))))]==='1';
 const segs=[];for(const river of waterGeometry(data,W,H))for(let i=1;i<river.points.length;i++)segs.push({a:river.points[i-1],b:river.points[i],margin:Math.max(river.widths[i-1],river.widths[i])+4*span});
 const lakes=(data.lakes||[]).map(a=>Array.from({length:a.length/2},(_,i)=>[a[i*2]*W/1000,a[i*2+1]*H/1000]));
 const distance=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
 const wet=(x,y,r)=>segs.some(({a,b,margin})=>distance(x,y,a,b)<r+margin)||lakes.some(a=>{let inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if(distance(x,y,u,v)<r+3*span)return true;if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])inside=!inside;}return inside;});
 const clear=(x,y,r)=>x-r>5*span&&y-r>8*span&&x+r<W-5*span&&y+r<H-5*span&&!nodes.some(n=>Math.hypot(x-n.x,y-n.y)<27*span+r)&&!wet(x,y,r)&&[[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.7,-r*.7],[r*.7,-r*.7],[-r*.7,r*.7],[r*.7,r*.7]].every(([u,v])=>!sea(x+u,y+v)&&biomeAt(data.climate,W,H,x+u,y+v)!=='sea');
 const chosen=[],groves=[],cap=q==='light'?100:q==='fine'?300:190;
 const anchors=(data.forest||[]).map((a,i)=>({a,i,weight:composition.at(a[0]*W/1000,a[1]*H/1000),rank:rng(seed+'/forest-rank/'+a[0]+'/'+a[1])()}));
 if(hf)anchors.sort((a,b)=>(b.weight*.65+b.rank*.35)-(a.weight*.65+a.rank*.35)||a.i-b.i);
 for(const {i,a:[u,v,scale],weight} of anchors){
  if(chosen.length>=cap)break;
  const x=u*W/1000,y=v*H/1000,local=rng(seed+'/community/'+u+'/'+v),kind=biomeAt(data.climate,W,H,x,y),h=at(x,y);
  if(kind==='sea'||alpineCover(data.climate,W,H,x,y)>.72||h>.54||!clear(x,y,10*span))continue;
  const slope=Math.hypot(at(x+10*span,y)-at(x-10*span,y),at(x,y+10*span)-at(x,y-10*span));if(slope>.17)continue;
  const dry=kind==='desert'||kind==='steppe',cold=kind==='snow',dense=kind==='tropical'||kind==='wetland';
  if(local()<(kind==='desert'?.82:kind==='steppe'?.47:cold?.45:0))continue;
  if(hf&&local()>.58+.42*weight)continue;
  const baseQty=dry?1+(local()<.20?1:0):cold?1+Math.floor(local()*2):q==='light'?2:dense?4+Math.floor(local()*3):2+Math.floor(local()*4),qty=Math.max(1,Math.round(baseQty*(.55+.45*weight))),angle=local()*Math.PI*2,aspect=.55+local()*.4,group=[];
  for(let j=0;j<qty&&chosen.length<cap;j++){
   const a=angle+j*2.399+(local()-.5)*.8,d=j?(7+Math.sqrt(j)*6+local()*6)*span:0,tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d*aspect;
   const k=biomeAt(data.climate,W,H,tx,ty),e=at(tx,ty),z=Math.max(.17,Math.min(.66,(.23+scale*.004)*(j?.65+local()*.35:1)))*span;
   if(k==='sea'||alpineCover(data.climate,W,H,tx,ty)>.72||e>.54||Math.abs(e-h)>.13||!clear(tx,ty,24*z)||chosen.some(b=>Math.hypot(b.x-tx,b.y-ty)<Math.max(4*span,(b.z+z)*8)))continue;
   const variant=j?Math.floor(local()*3):data.art?.forest?.[i],entry={x:tx,y:ty,z,kind:k,weight:composition.at(tx,ty),variant:Number.isInteger(variant)?((variant%3)+3)%3:Math.floor(local()*3)};
   entry.secondary=group.length>0;group.push(entry);chosen.push(entry);
  }
  if(group.length)groves.push(group);
 }
 let ground='',trees='';
 for(const group of groves){if(group.length<2)continue;for(const a of group){const fill=a.kind==='desert'?'#c9b58b':a.kind==='steppe'?'#bac195':a.kind==='snow'?'#c3d0c4':a.kind==='tropical'?'#91ad82':'#aebd94';ground+='<ellipse cx="'+fmt(a.x)+'" cy="'+fmt(a.y+2*span)+'" rx="'+fmt(10*a.z)+'" ry="'+fmt(5*a.z)+'" fill="'+fill+'" opacity=".42"/>';}}
 for(const a of chosen.sort((a,b)=>a.y-b.y))trees+='<g class="pm-community-tree'+(a.secondary?' pm-lod-secondary-tree':'')+'" data-biome="'+a.kind+'" opacity="'+fmt(.76+.24*a.weight)+'">'+ecologicalTree(a.kind,fmt(a.x),fmt(a.y),a.z,a.variant)+'</g>';
 return '<g class="pm-forest-communities"><g class="pm-grove-ground">'+ground+'</g><g class="pm-grove-canopy">'+trees+'</g></g>';
}
function paintTerrain(m,p,data){
 const {W,H}=p,seed=m.seed||m.name,r=rng(seed+'/terrain-v2-art');
 const composition=landscapeComposition(m,p,data);
 const near=(x,y,d)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d);
 const xy=(a,i)=>[Math.round(a[i]*W/1000*10)/10,Math.round(a[i+1]*H/1000*10)/10];
 const path=a=>'M'+Array.from({length:a.length/2},(_,i)=>xy(a,i*2).join(' ')).join('L');
 // Closed contour bands use the same field as slope strokes, mountains and waterways.
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/>';
 if(data.heightfield){
  s+=composition.wash()+landscapeRegions(m,p,data,composition)+landscapeDetails(m,p,data,composition)+ecologicalGround(m,p,data,composition);
  s+='<g class="pm-illustrated-relief">'+terrainPainter(data.heightfield,W,H,getQuality(),seed,p.nodes,data.rivers,data.lakes,data.climate,data.atmosphere||'soft',composition)+'</g>';
 }else{
 const land=atlasBlob(W/2,H/2,W*.48,H*.46,r,36);
 s+=atlasPolygon(land,'#e6e1c6','#b0a78a',.8);
 const palette=['#d9dcbf','#cbd4b4','#b9c7a5','#a5b699','#91a589','#819477'];
 for(let i=0;i<data.contours.length;i++){
  const bands=data.contours[i].filter(a=>a[0]===a.at(-2)&&a[1]===a.at(-1));
  if(bands.length)s+='<path d="'+bands.map(a=>path(a)+'Z').join(' ')+'" fill="'+palette[i]+'" fill-rule="evenodd" opacity=".72"/>';
 }
 for(let i=0;i<data.contours.length;i++)s+='<path d="'+data.contours[i].map(path).join(' ')+'" fill="none" stroke="#718367" stroke-width="'+(i%3===0?1:.6)+'" opacity="'+(.16+i*.026)+'" stroke-linejoin="round"/>';
 s+='<path d="'+data.hatches.filter((_,i)=>getQuality()!=='light'||i%3===0).map(path).join(' ')+'" fill="none" stroke="#66765d" stroke-width=".85" opacity=".30" stroke-linecap="round"/>';
 for(const {a:[x,y,scale],i} of data.mountains.map((a,i)=>({a,i})).sort((a,b)=>a.a[1]-b.a[1])){const px=x*W/1000,py=y*H/1000;if(!near(px,py,33))s+=mountainMark(px,py,.38+scale*.009,r,data.art?.mountains[i]);}
 }
 s+=forestCommunities(m,p,data,composition);
 // Paths are derived from the catchment network; no independently drawn random river.
 s+=paintWaterways(m,p,data);
 // Keep a geographic boundary treatment for named districts, not an asserted border.
 for(const n of p.nodes.filter(n=>/地区|地區|州城/.test(n.t)).slice(0,16)){const q=atlasBlob(n.x,n.y,42+r()*22,32+r()*18,r,12);s+='<polygon points="'+q.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#a39876" stroke-width="1" stroke-dasharray="4 5"/>';}
 return data.coast?marineLandscape(m,p,data,s):s;
}


return Object.freeze({artTone,paintedMountain,paintedTree,paintedRoof,mapSymbol,roomStyle,houseDetails,paintCityBase,paintWorldBase,paintNaturalCity,paintTerrain,transportVignettes,waterGeometry,regionalArchitecture,cityProfile,shapeRegionalCity,cityFunction,cityZonePlan,cityFortification,fortifyCity,cityBoundaryRoute,imperialPrecinct,cityBuildingKind,cityBuildingSymbol,cityStreetFabric,housePalette,houseDoor,houseStructure,furnitureObject,houseFloor,gardenPath,gardenObject});
}});
root.PurrMapBundledPacks=Object.freeze({...root.PurrMapBundledPacks,danqing:pack});
})(globalThis);
