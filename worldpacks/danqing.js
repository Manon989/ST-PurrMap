/* PurrMap world pack API 1: local, trusted, bundled procedural art. */
(function(root){
'use strict';
const freezeTypes=Object.freeze({world:Object.freeze(['都城','州城','城镇','地区','山地','港口','村落','水域','其他']),city:Object.freeze(['城区','街市','居所','楼馆','城门','街道','园林','其他']),house:Object.freeze(['室内','户外','通道','其他'])});
const pack=Object.freeze({id:'danqing',api:1,version:'1.1.0',title:'古风 · 丹青',defs:`<defs><pattern id="paper" width="36" height="31" patternUnits="userSpaceOnUse"><rect width="36" height="31" fill="#f0e7cf"/><path d="M2 6l9 1m8 16l7 -1m-5 -17l2 1m-18 17l4 1" stroke="#aa9a78" opacity=".14" stroke-width=".8"/></pattern><pattern id="wood" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#d8c3a0"/><path d="M0 0H18M0 12H18M8 0v12" stroke="#927e61" opacity=".4" stroke-width=".8"/><path d="M2 4h5m4 4h6" stroke="#9f8c6c" opacity=".23"/></pattern><pattern id="tile" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d9d4b9"/><path d="M0 0H16V16" fill="none" stroke="#a9a58b" stroke-width=".7"/></pattern><filter id="shade" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#514b3a" flood-opacity=".22"/></filter><pattern id="pm-hatch-land" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-3 3L3 -3M0 9L9 0M6 12L12 6" stroke="#718064" stroke-width=".55" opacity=".65"/></pattern><pattern id="pm-hatch-water" width="13" height="8" patternUnits="userSpaceOnUse"><path d="M1 3q3 -2 7 0" stroke="#668d85" stroke-width=".7" fill="none"/></pattern></defs>`,levels:Object.freeze({world:'天下',city:'城中',house:'宅院'}),types:freezeTypes,themes:Object.freeze([{id:'qinglv',label:'青绿山水'},{id:'shuimo',label:'素墨'},{id:'qianjiang',label:'浅绛'},{id:'gujin',label:'古金'}].map(Object.freeze)),aliases:Object.freeze({"城鎮":"城镇","地區":"地区","城區":"城区","樓館":"楼馆","城門":"城门","園林":"园林","室內":"室内","戶外":"户外"}),roomRole(n,source='backend'){const text=n.n+' '+n.t;if(source==='local'){if(!/庭|园|園|池|户外|戶外|通道|廊|入口|门|門/.test(text))return 'room';return /庭|园|園|池|户外|戶外/.test(text)?'court':/入口|门|門/.test(n.n)?'gate':'corridor';}return /庭|园|園|池|户外|戶外/.test(text)?'court':/入口|门|門/.test(n.n)?'gate':/通道|廊/.test(text)?'corridor':'room';},hasWater(n){return /水域|港口|海岸|海岛|海島|江河|河流|湖泊|河口|江畔|湖畔|码头|碼頭/.test(n.n+' '+n.t);},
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
 if(getQuality()!=='light'){let tiles='';const n=getQuality()==='fine'?5:3;for(let i=1;i<=n;i++){const q=-a+2*a*i/(n+1);tiles+='M'+q.toFixed(1)+' '+(-b*.82)+'V'+(b*.82);}s+='<path d="'+tiles+'" stroke="#e3d5b5" stroke-width=".45" opacity=".65" fill="none"/>';}
 return s+'</g>';
}


function mapSymbol(n){
 const t=n.t||'',roof=(x,y,w,h)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-2" width="${w}" height="${h}" fill="#d8c4a0" stroke="#827459" stroke-width="1"/><path d="M${-w/2-5} 0Q${-w/3} -4 0 ${-w*.45}Q${w/3} -4 ${w/2+5} 0L${w/2+2} 3H${-w/2-2}Z" fill="#74866b" stroke="#52654f" stroke-width="1"/><path d="M-3 ${h-2}v-${h-5}h6v${h-5}" fill="#958363"/></g>`;
 if(t==='都城')return `<rect x="-23" y="-9" width="46" height="24" rx="2" fill="#c5b99a" stroke="#746b53"/><path d="M-23 -7v-5h6v5h6v-5h6v5m10 0v-5h6v5h6v-5h6v5" stroke="#746b53" stroke-width="2" fill="none"/>`+roof(0,-10,20,22)+roof(-17,1,9,10)+roof(17,1,9,10);
 if(/州城|城镇|城鎮|城门|城門|楼馆|樓館|居所/.test(t))return roof(-9,0,15,12)+roof(8,-6,18,17);
 if(/村落|街市|街道/.test(t))return roof(-13,1,12,10)+roof(0,-6,15,13)+roof(13,2,11,9);
 if(/山地/.test(t))return `<path d="M-24 12L-11 -16L0 -3L9 -22L24 12Z" fill="#8a9d7b" stroke="#718369"/><path d="M-11 -16L-7 4L0 -3M9 -22L10 3L17 0" fill="none" stroke="#e7e2cb" stroke-width="1.5"/>`;
 if(/港口|水域/.test(t))return `<path d="M-24 9q8 -7 16 0t16 0t16 0M-19 14q8 -5 16 0t16 0" fill="none" stroke="#80a49c" stroke-width="2"/><path d="M-14 1H16L9 8H-6Z" fill="#9f8967" stroke="#79694e"/><path d="M0 0V-20L12 -2Z" fill="#e8dfc1" stroke="#8a8063"/>`;
 if(/园林|園林/.test(t))return tree(-9,1,.7)+tree(10,-3,.85);
 if(/地区|地區|城区|城區/.test(t))return `<path d="M-21 1Q-16 -14 1 -13Q17 -13 22 2Q17 13 1 12Q-14 13 -21 1Z" fill="#dce0c7" stroke="#87977b" stroke-dasharray="3 2"/><path d="M-11 4Q0 -9 13 4" fill="none" stroke="#87977b"/>`;
 return `<path d="M0 -9L9 0L0 9L-9 0Z" fill="#75846a" stroke="#eee5cb" stroke-width="2"/>`;
}

function roomStyle(n){const name=n.n||'',t=n.t||'';if(/庭|花园|花園|园林|園林|院落/.test(name)||/户外|戶外/.test(t))return 'garden';if(/廚|厨|膳|灶|食/.test(name))return 'kitchen';if(/寢|寝|臥|卧|客房|居$|苑$/.test(name))return 'bed';if(/書|书|学|學/.test(name))return 'study';if(/厅|廳|堂|殿|阁|閣/.test(name))return 'hall';if(/库|庫|杂物|雜物|仓|倉|锦衣|錦衣/.test(name))return 'store';if(/药|藥|百草/.test(name))return 'medicine';if(/廊|通道|门|門/.test(name)||t==='通道')return 'passage';return 'room'}

function houseDetails(b,k,seed){
 const r=rng(seed+'/'+b.key+'/furnish'),x=b.x,y=b.y,w=b.w,h=b.h;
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



function paintNaturalCity(m,p,data){
 const {W,H}=p,r=rng((m.seed||m.name)+'/city-v3-art'),sx=W/1000,sy=H/1000,scale=Math.min(sx,sy);
 const path=a=>'M'+Array.from({length:a.length/2},(_,i)=>Math.round(a[i*2]*sx*10)/10+' '+Math.round(a[i*2+1]*sy*10)/10).join('L');
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/><path d="'+path(data.rim)+'Z" fill="#ddd9bc" stroke="#9e9475" stroke-width="2"/>';
 const near=(x,y,d)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d);
 for(const b of data.blocks){const fill=b.kind===1?'#cbd5b2':b.kind===2?'#e5d6b5':['#dfd1ae','#e5d8b9','#d9d1b3'][Math.floor(r()*3)];s+='<path d="'+path(b.points)+'Z" fill="'+fill+'" stroke="#baaa89" stroke-width=".7"/>';}
 // Shared borders are lanes; keep road decoration behind labels and buildings.
 for(const e of data.roads){const d=path(e.points),w=e.width*scale;s+=line(d,'#a99a7a',w+2)+line(d,'#f3ead2',w);}
 for(const [i,b] of data.buildings.entries()){const [x,y,w,h,angle,style]=b,px=x*sx,py=y*sy;if(near(px,py,29))continue;
  const bw=w*scale,bh=h*scale,theta=Math.atan2(Math.sin(angle*Math.PI/180)*sy,Math.cos(angle*Math.PI/180)*sx)*180/Math.PI;
  s+=paintedRoof(px,py,bw,bh,theta,style,data.art?.roofs[i]);
 }
 for(const [x,y,kind] of data.parks){const px=x*sx,py=y*sy;if(near(px,py,25))continue;if(kind===1){for(let j=0;j<4;j++){const a=j*1.57+r()*.4;s+=tree(px+Math.cos(a)*11,py+Math.sin(a)*9,.4+r()*.17);}}else{s+='<circle cx="'+px+'" cy="'+py+'" r="8" fill="#e9dfc2" stroke="#aa9876" stroke-width="1"/><circle cx="'+px+'" cy="'+py+'" r="4" fill="none" stroke="#b3a17c" stroke-width=".7"/>';}}
 return s;
}




/* Continuous relief, painted from the same elevation surface as drainage. */
function terrainPainter(field,W,H,quality,seed){
 const {cols,rows,values,scale}=field,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const at=(x,y)=>values[clamp(y,0,rows-1)*cols+clamp(x,0,cols-1)]/scale;
 // Smooth interpolation of the original sampled surface; no new random peaks.
 const sample=(x,y)=>{
  x=clamp(x,0,1)*(cols-1);y=clamp(y,0,1)*(rows-1);
  const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
  return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v;
 };
 const grad=(x,y)=>{const dx=1/(cols-1),dy=1/(rows-1);return [(sample(x+dx,y)-sample(x-dx,y))/(2*dx),(sample(x,y+dy)-sample(x,y-dy))/(2*dy)];};
 const stops=[[235,225,200],[217,219,186],[174,190,153],[127,157,126],[91,127,107],[72,103,91]];
 const rgb=(h,l)=>{
  const t=clamp(h/1.05,0,1)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(t)),v=t-i;
  const c=stops[i].map((n,k)=>n*(1-v)+stops[i+1][k]*v);
  const strength=clamp(h/.23,0,1),shade=(l-.5)*strength;
  return '#'+c.map((v,k)=>Math.round(clamp(v+(shade>0?(255-v)*shade*.8:v*shade*.72),0,255)).toString(16).padStart(2,'0')).join('');
 };
 const nx=quality==='light'?60:quality==='fine'?120:90,ny=Math.round(nx*.75),groups=new Map(),dx=1000/nx,dy=1000/ny;
 const tone=(x,y)=>{
  const h=sample(x,y),[gx,gy]=grad(x,y),sx=gx*.18,sy=gy*.18;
  // Light from the northwest, with ambient fill to retain mineral pigments.
  const light=clamp((.78+sx*.48+sy*.40)/Math.hypot(sx,sy,1),-.30,1);
  const level=Math.round(clamp(h/1.05,0,1)*18)/18*1.05;
  return rgb(level,Math.round(clamp((light+.30)/1.30,0,1)*14)/14);
 };
 const n=v=>Math.round(v*10)/10;
 for(let j=0;j<ny;j++){
  let start=0,color=tone(.5/nx,(j+.5)/ny);
  for(let i=1;i<=nx;i++){const next=i<nx?tone((i+.5)/nx,(j+.5)/ny):null;if(next===color)continue;
   const x=n(start*dx),y=n(j*dy),w=n(i*dx)-x,h=n((j+1)*dy)-y;
   if(!groups.has(color))groups.set(color,[]);
   groups.get(color).push('M'+x+' '+y+'h'+n(w)+'v'+n(h)+'h'+n(-w)+'Z');start=i;color=next;
  }
 }
 const mesh=[...groups].map(([c,p])=>'<path d="'+p.join('')+'" fill="'+c+'" stroke="'+c+'" stroke-width=".45"/>').join('');
 // Local curved brush strokes track downhill gradients, rather than repeating mountain icons.
 const r=rng(seed+'/continuous-brush'),strokes=[[],[],[]],step=quality==='light'?3:quality==='fine'?2:3,limit=quality==='light'?110:quality==='fine'?400:240;
 let count=0;
 for(let j=2;j<rows-2&&count<limit;j+=step)for(let i=2;i<cols-2&&count<limit;i+=step){
  const x=(i+(r()-.5)*1.6)/(cols-1),y=(j+(r()-.5)*1.6)/(rows-1),h=sample(x,y),[gx,gy]=grad(x,y),mag=Math.hypot(gx,gy);
  if(h<.22||mag<.85||r()>.76)continue;
  const len=clamp(.012+mag*.004,.014,.037)*(quality==='light'?.8:1),ux=-gx/mag,uy=-gy/mag;
  const mx=clamp(x+ux*len*.5,0,1),my=clamp(y+uy*len*.5,0,1),[ax,ay]=grad(mx,my),am=Math.hypot(ax,ay)||1;
  const ex=clamp(mx-ax/am*len*.5,0,1),ey=clamp(my-ay/am*len*.5,0,1);
  const bend=(r()-.5)*.006;
  strokes[h>.65?2:mag>3?1:0].push('M'+n(x*1000)+' '+n(y*1000)+'Q'+n((mx+uy*bend)*1000)+' '+n((my-ux*bend)*1000)+' '+n(ex*1000)+' '+n(ey*1000));count++;
 }
 const brush=strokes.map((a,i)=>'<path d="'+a.join('')+'" fill="none" stroke="'+['#758b6c','#627e69','#4e7162'][i]+'" stroke-width="'+[.8,1,1.1][i]+'" stroke-opacity="'+[.20,.28,.34][i]+'" stroke-linecap="round"/>').join('');
 return '<g transform="scale('+W/1000+' '+H/1000+')">'+mesh+brush+'</g>';
}

function paintTerrain(m,p,data){
 const {W,H}=p,seed=m.seed||m.name,r=rng(seed+'/terrain-v2-art');
 const near=(x,y,d)=>p.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<d);
 const xy=(a,i)=>[Math.round(a[i]*W/1000*10)/10,Math.round(a[i+1]*H/1000*10)/10];
 const path=a=>'M'+Array.from({length:a.length/2},(_,i)=>xy(a,i*2).join(' ')).join('L');
 // Closed contour bands use the same field as slope strokes, mountains and waterways.
 let s='<rect width="'+W+'" height="'+H+'" fill="url(#paper)"/>';
 if(data.heightfield){
  s+=terrainPainter(data.heightfield,W,H,getQuality(),seed);
  // Subtle smooth contour lines give the shaded surface an engraved finish.
  const smooth=a=>{const pts=[];for(let i=0;i<a.length;i+=2)pts.push(xy(a,i));if(pts.length<3)return path(a);
   let d='M'+pts[0].join(' ');for(let i=1;i<pts.length-1;i++){const q=pts[i],r=pts[i+1];d+='Q'+q.join(' ')+' '+((q[0]+r[0])/2).toFixed(1)+' '+((q[1]+r[1])/2).toFixed(1);}return d+'L'+pts.at(-1).join(' ');};
  if(getQuality()!=='light')for(let i=0;i<data.contours.length;i++)s+='<path d="'+data.contours[i].map(smooth).join(' ')+'" fill="none" stroke="#617b65" stroke-width=".65" opacity="'+(.11+i*.012)+'" stroke-linecap="round"/>';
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
 for(const [i,[x,y,scale]] of data.forest.entries()){const px=x*W/1000,py=y*H/1000;if(!near(px,py,28))s+=tree(px,py,.35+scale*.006,data.art?.forest[i]);}
 // Paths are derived from the catchment network; no independently drawn random river.
 for(const a of data.lakes){s+='<path d="'+path(a)+'Z" fill="#a9c2b7" stroke="#799b8c" stroke-width="1.5" stroke-linejoin="round"/>';}
 for(const river of data.rivers){const d=path(river.points),w=river.width*.75;s+=line(d,'#78998b',w+1.2)+line(d,'#a8c6b7',w);}
 // Keep a geographic boundary treatment for named districts, not an asserted border.
 for(const n of p.nodes.filter(n=>/地区|地區|州城/.test(n.t)).slice(0,16)){const q=atlasBlob(n.x,n.y,42+r()*22,32+r()*18,r,12);s+='<polygon points="'+q.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#a39876" stroke-width="1" stroke-dasharray="4 5"/>';}
 return s;
}


return Object.freeze({artTone,paintedMountain,paintedTree,paintedRoof,mapSymbol,roomStyle,houseDetails,paintCityBase,paintWorldBase,paintNaturalCity,paintTerrain});
}});
root.PurrMapBundledPacks=Object.freeze({...root.PurrMapBundledPacks,danqing:pack});
})(globalThis);
