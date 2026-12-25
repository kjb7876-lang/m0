// R2063 EGO 점멸 연기: 떠난 자리에 피는 연기(R108)가 영웅 틀(환도)의 은빛이라 EGO 가 써도 하얗게 타올랐다. EGO 고유색은 언주·먹·흰이다.
//  → EGO 형상일 때만 언주로 물들인다. 환도와 다른 영웅은 예전 색 그대로다.
//  진짜 파일(R108 자료·R108·R102 색표·R1095 먹빛 필터)을 이어 돌려, 화면에 닿는 화소 색까지 잰다. R2061_SRC=고치기 전 파일 폴더를 주면 그 파일로 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,300)));};
// R102 의 진짜 영웅 색표
const PAL=(()=>{const s=src('hero-fx-r102.js'),a=s.indexOf('const SILVER='),b=s.indexOf('const palOf=',a);return a>0&&b>a?vm.runInNewContext(s.slice(a,b)+';PALETTE',{Object}):null;})();
ok(!!PAL&&PAL.hwando&&PAL.hwando.a.join()==='214,222,234','(재는 틀) R102 색표를 진짜 파일에서 읽음',PAL&&Object.keys(PAL).length);
// R1095 필터(EGO: 연지·주홍 + 먹 + 백)
const ink=(()=>{const g={console,Math,JSON,Number,String,Array,Object,RegExp,Map,WeakMap,WeakSet,Set,Date,Promise,localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},performance:{now:()=>0}};g.window=g;vm.createContext(g);vm.runInContext(src('fx-ink-r1095.js'),g);return g.__STORYWORLD_INK_FX_R1095__;})();
const hsv=v=>{const [r,g,b]=v.map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return{hue:h,chroma:d,lum:.3*r+.59*g+.11*b};};
function filtered(rgb,f){let v=rgb.map(x=>x/255);const c=x=>Math.min(1,Math.max(0,x));for(const m of String(f).matchAll(/(saturate|brightness|hue-rotate)\(([-\d.]+)/g)){const s=+m[2];
  if(m[1]==='saturate')v=[(.213+.787*s)*v[0]+(.715-.715*s)*v[1]+(.072-.072*s)*v[2],(.213-.213*s)*v[0]+(.715+.285*s)*v[1]+(.072-.072*s)*v[2],(.213-.213*s)*v[0]+(.715-.715*s)*v[1]+(.072+.928*s)*v[2]].map(c);
  else if(m[1]==='brightness')v=v.map(x=>c(x*s));else{const t=s*Math.PI/180,C=Math.cos(t),S=Math.sin(t);v=[(.213+.787*C-.213*S)*v[0]+(.715-.715*C-.715*S)*v[1]+(.072-.072*C+.928*S)*v[2],(.213-.213*C+.143*S)*v[0]+(.715+.285*C+.140*S)*v[1]+(.072-.072*C-.283*S)*v[2],(.213-.213*C-.787*S)*v[0]+(.715-.715*C+.715*S)*v[1]+(.072+.928*C+.072*S)*v[2]].map(c);}}return v.map(x=>x*255);}
function world({hero='hwando',ego=false,rc151=false,s1046=true,low=false}={}){
 const box={console,Math,Number,String,Array,Object,JSON,RegExp,Date,Map,WeakMap,WeakSet,Set,Uint8ClampedArray,Infinity,NaN,Symbol,isNaN,time:10,started:true,effects:[],settings:{lowFx:low},room:{id:'dist00',enemies:[]},player:{hero,id:2,hp:100,x:60,y:66,blinkCD:0,direction:'right'},modal:false,
  localStorage:{getItem:()=>null,setItem(){}},actorHeight:()=>64,project:(x,y)=>({x:480+(x-y)*48,y:270+(x+y-126)*24}),imageCache:new Map(),setInterval(){},setTimeout(){}};
 box.performance={now:()=>box.time*1000};box.window=box;
 // 흉내 캔버스: 가로 256칸이 진하기 0~255 인 회색 띠. 물들이기(R108 lut)가 그 진하기를 색으로 바꾼다
 box.document={hidden:false,createElement:()=>{const cv={width:0,height:0};cv.getContext=()=>({drawImage(){},getImageData:(x,y,w,h)=>{const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++)d[i*4+3]=i%256;return{data:d,width:w,height:h};},putImageData:d=>{cv.px=d.data;}});return cv;}};
 box.addImage=p=>{box.imageCache.set(p,{ready:true,image:{naturalWidth:1024,naturalHeight:1024,src:p}});};
 const st=[];let cur={a:1,op:'source-over',owner:null};box.shots=[];
 box.ctx={save(){st.push({...cur});},restore(){cur=st.pop();},translate(x,y){cur.at=[x,y];},scale(){},rotate(){},scope(o,run){const k=cur.owner;cur.owner=o;try{run();}finally{cur.owner=k;}},set globalAlpha(v){cur.a=v;},get globalAlpha(){return cur.a;},set globalCompositeOperation(v){cur.op=v;},get globalCompositeOperation(){return cur.op;},
  drawImage(im){box.shots.push({im,key:im.__storyworldStaticTint?.path||im.src||'',a:cur.a,op:cur.op,at:cur.at,owner:cur.owner});}};
 box.drawEffect=()=>{};box.tick=dt=>{box.time+=dt;const p=box.player;p.blinkCD=Math.max(0,p.blinkCD-dt);for(const e of box.effects)e.age+=dt;};
 box.blink=()=>{const p=box.player;if(p.blinkCD>0)return;p.x+=2.7;p.y-=2.7;p.blinkCD=3.68;};
 box.__STORYWORLD_HERO_FX_R102__={PALETTE:PAL,skillOf:()=>null};box.__STORYWORLD_FX_SPRITES_R106__={on:()=>true,veilBox:()=>1,draw(){},along(){},pal:()=>null};
 box.form=ego;if(s1046)box.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>box.form,inspect:()=>({rc151})};
 vm.createContext(box);vm.runInContext(src('fx-eden-data-r108.js'),box);vm.runInContext(src('fx-eden-r108.js'),box);
 box.frame=(dt=1/60)=>{box.tick(dt);box.shots=[];for(const e of box.effects.slice())box.drawEffect(e);return box.shots.filter(s=>/smoke/.test(s.key)||/smoke/.test(s.im.src||''));};
 for(let i=0;i<4;i++)box.frame();return box;}
const go=(w,k=44)=>{const from=[w.player.x,w.player.y];w.blink();const r=[];for(let i=0;i<k;i++)r.push(w.frame());return{r,all:r.flat(),from:w.project(...from),to:w.project(w.player.x,w.player.y)};};
const HW='r108eden:smoke#214,222,234|255,198,72',keys=a=>[...new Set(a.map(s=>s.key))];
// 화면에 닿는 색: 물들인 화소 → R1095 필터 → 회색 바닥(80,86,84) 위에 더하기(.666)
function seen(s){const m=/#(\d+),(\d+),(\d+)\|/.exec(s.key),f=ink.filterFor({...hsv([+m[1],+m[2],+m[3]]),blend:s.op}),at=l=>{const j=Math.round(l*255)*4;return filtered([s.im.px[j],s.im.px[j+1],s.im.px[j+2]],f);};return{f,at,on:(l,a=.666)=>at(l).map((v,i)=>Math.min(255,[80,86,84][i]+v*l*a))};}
{const w=world({ego:true}),g=go(w),d=g.all.filter(s=>Math.abs(s.at[0]-g.from.x)<1),a=g.all.filter(s=>Math.abs(s.at[0]-g.to.x)<1);
 ok(d.length>=30&&a.length>=20&&d.length+a.length===g.all.length,'EGO 점멸: 떠난 자리와 닿은 자리에 연기가 핌',{떠난:d.length,닿은:a.length});
 ok(!keys(g.all).includes(HW)&&keys(g.all).length===1,'EGO 의 연기는 환도 은빛 그림을 쓰지 않음(두 자리 모두 한 가지 색)',keys(g.all));
 const s=seen(d[8]),mid=[.35,.5,.65,.8].map(l=>hsv(s.at(l)));
 ok(mid.every(c=>c.hue<=20&&c.chroma>=.35),'화면에 닿는 색이 언주: 먹빛 필터를 지난 뒤에도 색상 0~20도(분홍으로 기울지 않음), 채도 .35 이상',mid.map(c=>[Math.round(c.hue),+c.chroma.toFixed(2)]));
 const hot=[.6,.7,.8,.9].map(l=>s.on(l).map(Math.round));ok(hot.every(c=>c[1]<=215&&c[2]<=215&&c[0]-Math.min(c[1],c[2])>=50),'회색 바닥에 더해져도 하얗게 타지 않음(초록·파랑 215 아래, 붉은 기 50 이상)',hot);
 ok(d.every(x=>x.op==='lighter'&&x.owner?.kind==='effect'&&/^r108eden:/.test(x.owner.id)),'그리는 방식·주인 표시는 예전 그대로',[d[0].op,d[0].owner?.id]);}
{const w=world({ego:false}),g=go(w);ok(keys(g.all).join()===HW&&g.all.length>50,'회귀: 환도의 점멸 연기는 은빛 그대로',keys(g.all));}
{const badH=[];for(const h of Object.keys(PAL)){if(h==='hwando')continue;const w=world({hero:h}),g=go(w),want='r108eden:smoke#'+PAL[h].a.join()+'|'+PAL[h].b.join();if(keys(g.all).join()!==want)badH.push([h,keys(g.all)]);}ok(!badH.length,'회귀: 다른 영웅의 점멸 연기도 제 색 그대로',badH.length?badH:Object.keys(PAL).length-1);}
{const w=world({ego:true}),g=[];w.blink();for(let i=0;i<8;i++)g.push(...w.frame());w.form=false;const h=[];for(let i=0;i<12;i++)h.push(...w.frame());ok(keys([...g,...h]).length===1&&!keys(h).includes(HW),'경계: 연기가 피는 도중 형상이 꺼져도 색이 바뀌며 깜빡이지 않음',keys([...g,...h]));
 for(let i=0;i<60;i++)w.frame();w.player.blinkCD=0;const k=go(w);ok(keys(k.all).join()===HW,'경계: 형상을 끄고 다시 점멸하면 환도 은빛',keys(k.all));
 w.form=true;for(let i=0;i<60;i++)w.frame();w.player.blinkCD=0;const e=go(w);ok(!keys(e.all).includes(HW)&&e.all.length>50,'경계: 다시 켜고 점멸하면 언주',keys(e.all));}
{const w=world({ego:true,rc151:true}),g=go(w);ok(keys(g.all).join()===HW,'회귀: 다른 변신(RC151) 중에는 예전 그대로(R1139 와 같은 조건)',keys(g.all));}
{const w=world({ego:true,s1046:false}),g=go(w);ok(keys(g.all).join()===HW&&w.__STORYWORLD_EDEN_R108__.inspect().errors===0,'경계: 형상 파일이 없어도 멈추지 않음',w.__STORYWORLD_EDEN_R108__.inspect().errors);}
{const w=world({ego:true,low:true}),g=go(w);ok(!g.all.length,'회귀: 저사양에서는 예전처럼 연기를 그리지 않음',g.all.length);}
{const w=world({ego:true});w.player.blinkCD=2;const x=w.player.x;w.blink();const r=[];for(let i=0;i<20;i++)r.push(...w.frame());ok(!r.length&&w.player.x===x,'경계: 재사용 시간 중에 눌러 점멸하지 못하면 연기도 없음',r.length);}
{const w=world({ego:true}),k={...w.player};w.blink();ok(w.player.blinkCD===3.68&&w.player.hp===k.hp&&Math.abs(w.player.x-k.x-2.7)<1e-9,'회귀: 점멸 거리·재사용 시간·체력은 건드리지 않음',[w.player.blinkCD,w.player.x-k.x]);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
