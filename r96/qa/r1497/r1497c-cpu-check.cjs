// R1497c 헌터 E Dots 시트 CPU 검사(vm, 브라우저 없음) — CI 용. 실제 게임 검사는 r1497c-browser.mjs.
//  ① 시트 2장 파일 sha = Dots SW-R1497 원본(3072×384 webp), 오버레이 표와 같음. R292 표(index.json)에는 hunter 가 없다(손대지 않음).
//  ② 헌터 E warning → 한 번 재생, 같은 시전 warning·flight 원천 그림은 그리기에서 빠짐(효과 객체는 남음).
//  ③ 그리기: burst·trail 두 시트, 8칸을 0.5초에 차례로, 궤적 회전 = 가장 가까운 적 반대쪽(화면각), 왼쪽이면 위아래 거울, source-over, ctx.filter 안 씀.
//  ④ 서하 E·헌터 다른 슬롯(W)·다른 영웅이 헌터 이름을 단 시전은 무시. 그림이 아직 안 읽혔으면 원천 그림을 빼지 않는다.
//  ⑨ 2차 심사(12-29): 방향 = 엔진 dash 차례(누른 방향 → 7칸 안 적 반대 → 겨눈 쪽), flight 끝점이 오면 그쪽.
//  ⑥ 자리(12-29 심사 반영): 그리기 상자 = crop, 둘 다 바닥(몸 뒤) 그림, 궤적 시작은 발밑 .4칸 안·크기 예전(6.0)의 70% 쯤, 깃털은 바닥에 눕힘(세로<가로)·출발 자리 .5칸 안,
//     깃털 그림 이름에 R1369 적중 낱말(burst·hit·slash·impact…)이 없어 시전 상한을 받음.
//  ⑤ 끄기(오버레이 키 또는 R292 끄기)면 재생·빼기 없음. 같은 castId 두 번 → 재생 한 번. 0.5초 뒤 목록 비고 표지(sentinel) 빠짐.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),RT=p=>path.join(ROOT,'r96/runtime-text',p);
let n=0,f=0;const ok=(c,m)=>{n++;if(c)console.log('ok  ',m);else{f++;console.log('FAIL',m);}};
const SHA={burst:'c02e2692cafa58e5eca4a1ec068f2b96395152918861d2d29f4ae0190c891c18',trail:'a674082770e34968e69106037840d569fe021c5d8c86811c2142f9b67d3c7c56'};
const src=fs.readFileSync(path.join(ROOT,'r96/client-source/hunter-e-fx-r1497c.js'),'utf8');
ok(fs.readFileSync(RT('hunter-e-fx-r1497c.js'),'utf8')===src,'runtime-text 사본 = client-source');
for(const k of ['burst','trail']){const b=fs.readFileSync(RT('assets/r1497c/hunter-e-'+(k==='burst'?'plume':k)+'.webp'));/* 깃털 파일 = Dots 납품 hunter-e-burst.webp 바이트 그대로, 이름만 plume */ok(crypto.createHash('sha256').update(b).digest('hex')===SHA[k],'① '+k+' 파일 sha = Dots 원본');
 ok(b.slice(0,4).toString()==='RIFF'&&b.slice(8,12).toString()==='WEBP','① '+k+' webp');}
const idx=JSON.parse(fs.readFileSync(RT('assets/r292/fx/index.json'),'utf8'));ok(!idx.effects.hunter,'① R292 표에 hunter 없음(그대로)');
const html=fs.readFileSync(RT('index.html'),'utf8');ok(html.includes('<script src="./hunter-e-fx-r1497c.js"></script>'),'index.html 스크립트 태그');
function boot(opt={}){
 const ls=new Map(Object.entries(opt.ls||{}));const draws=[];let rot=null,sc=null,comp=null,filterSet=false;
 let tr=null;const ctx={save(){},restore(){rot=null;sc=null;tr=null;},translate(x,y){tr=[x,y];},rotate(a){rot=a;},scale(x,y){sc=[x,y];},
  set globalCompositeOperation(v){comp=v;},get globalCompositeOperation(){return comp;},set filter(v){filterSet=true;},
  scope(o,run){const own=o;const n0=draws.length;run();for(let i=n0;i<draws.length;i++)draws[i].owner=own;},drawImage(im,sx,sy,sw,sh,dx,dy){draws.push({img:im.path,frame:Math.floor(sx/384),src:[sx%384,sy,sw,sh],dst:[dx,dy],tr:tr&&tr.slice(),rot,sc:sc&&sc.slice(),comp});}};
 const S={console,Math,JSON,Date,Promise,Map,Set,WeakSet,Number,String,Object,Array,
  localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))},
  time:0,TILE:32,zoom:1,ctx,effects:[],player:{hero:opt.hero||'hunter',x:0,y:0},enemies:[{x:-3,y:0}],
  project:(x,y)=>({x:x*32,y:y*32*.6}),actorHeight:()=>60,
  readyImage:p=>opt.noImg?null:{image:{path:p}},ensureImages:()=>Promise.resolve()};
 S.nearestEnemy=()=>S.enemies[0]||null;
 S.fx=function(type,x,y,o){S.effects.push(Object.assign({type,x,y},o||{}));};
 S.drawEffect=function(e){S.drawn=(S.drawn||[]);S.drawn.push(e);};
 S.tick=function(){};S.window=S;vm.createContext(S);vm.runInContext(src,S);
 return {S,draws,API:S.__STORYWORLD_HUNTER_E_R1497C__,filter:()=>filterSet};}
/* 엔진과 같은 꼴: warning·flight 모두 시전 자리(origin)에서, flight 는 실제 끝점(tx,ty)을 준다. end 를 안 주면 끝점 없음(제자리) — 시전 순간 방향 규칙만 본다 */
const cast=(S,hero,slot,id,x=0,y=0,end=null)=>{for(const stage of ['warning','flight']){const o={storyWER:true,sourceHero:hero,sourceSlot:slot,stage,castId:id,visualWorldAngle35:Math.PI};if(stage==='flight'){o.tx=end?end[0]:x;o.ty=end?end[1]:y;}S.fx('storySourceSkill',x,y,o);}};
const drawFrame=(S)=>{S.drawn=[];for(const e of S.effects.slice())S.drawEffect(e);};
{const {S,draws,API,filter}=boot();ok(!!API&&API.revision.startsWith('R1497c'),'API 있음');
 ok(API.sheets.burst.sha256===SHA.burst&&API.sheets.trail.sha256===SHA.trail,'① 오버레이 표 sha = 파일 sha');
 cast(S,'hunter','e','wer:1');const ins=API.inspect();ok(ins.stats.plays===1,'② 한 번 재생');
 const src2=S.effects.filter(e=>e.type==='storySourceSkill');ok(src2.length===2&&src2.every(e=>e.r1497cHidden),'② warning·flight 효과 객체는 남고 빼기 표시');
 drawFrame(S);ok(!S.drawn.some(e=>e.type==='storySourceSkill'),'② 원천 그림은 그리기에서 빠짐');
 const want=Math.atan2(0*.6,3*32);// 적(-3,0) 반대쪽 = +x 화면각 0
 ok(draws.filter(d=>/hunter-e-plume/.test(d.img)).length===1&&draws.filter(d=>/hunter-e-trail/.test(d.img)).length===Math.max(1,API.sheets.trail.slices|0),'③ 두 시트 그림 '+draws.map(d=>d.img.split('/').pop()).join(','));
 const tr=draws.find(d=>/trail/.test(d.img));ok(tr&&Math.abs((tr.rot||0)-want)<1e-6&&tr.sc[1]>0,'③ 궤적 = 적 반대쪽, 오른쪽이라 거울 없음 rot='+(tr&&tr.rot));
 ok(draws.every(d=>d.comp==='source-over')&&!filter(),'③ source-over, ctx.filter 안 씀');
 const frames=[];for(let t=0;t<.5;t+=.0625){S.time=t;draws.length=0;drawFrame(S);frames.push(draws.find(d=>/hunter-e-plume/.test(d.img))?.frame);}
 ok(JSON.stringify(frames)==='[0,1,2,3,4,5,6,7]','③ 8칸 0.5초 차례 '+JSON.stringify(frames));
 cast(S,'hunter','e','wer:1');ok(API.inspect().stats.plays===1,'⑤ 같은 castId 두 번 → 재생 한 번');
 S.time=.6;S.tick();ok(API.inspect().list.length===0&&!S.effects.some(e=>e.type==='r1497c-hunter-e'),'⑤ 0.5초 뒤 목록 비고 표지 빠짐');}
{const {S,draws,API}=boot();S.enemies[0]={x:3,y:0};cast(S,'hunter','e','wer:2');drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));
 ok(tr&&Math.abs(Math.abs(tr.rot)-Math.PI)<1e-6&&tr.sc[1]<0,'③ 적이 오른쪽이면 왼쪽으로, 위아래 거울 rot='+(tr&&tr.rot));}
{const {S,draws,API}=boot();S.enemies.length=0;cast(S,'hunter','e','wer:3');drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));
 ok(tr&&Math.abs(Math.abs(tr.rot)-Math.PI)<1e-6,'③ 적 없으면 엔진 dash 처럼 겨눈 쪽(π) rot='+(tr&&tr.rot));}
{const {S,draws}=boot();S.keys=new Set(['ArrowLeft']);cast(S,'hunter','e','wer:8');drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));const w=Math.atan2(1,-1),want=Math.atan2(Math.sin(w)*.6,Math.cos(w));
 ok(tr&&Math.abs(tr.rot-want)<1e-6,'⑨ 방향키 ← 누름 → 엔진 dash 와 같은 화면 → 세계 방향(적 반대보다 먼저) rot='+(tr&&tr.rot)+' 기대 '+want.toFixed(3));}
{const {S,draws}=boot();S.enemies.length=0;S.nearestEnemy=r=>null;S.joystickVector={x:0,y:1};cast(S,'hunter','e','wer:9');drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));const w=Math.atan2(2,2),want=Math.atan2(Math.sin(w)*.6,Math.cos(w));
 ok(tr&&Math.abs(tr.rot-want)<1e-6,'⑨ 조이스틱 아래 → 엔진 dash 방향 rot='+(tr&&tr.rot));}
{const {S,draws}=boot();S.enemies[0]={x:-3,y:0};cast(S,'hunter','e','wer:10',0,0,[0,4]);drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));
 ok(tr&&Math.abs(tr.rot-Math.PI/2)<1e-6,'⑨ flight 의 실제 끝점(0,4)이 오면 그쪽으로 바로잡음 rot='+(tr&&tr.rot));}
{const {S,draws}=boot();S.enemies[0]={x:5,y:0};S.nearestEnemy=r=>(r==null||r>=5)?S.enemies[0]:null;cast(S,'hunter','e','wer:11');drawFrame(S);const tr=draws.find(d=>/trail/.test(d.img));
 ok(tr&&Math.abs(Math.abs(tr.rot)-Math.PI)<1e-6,'⑨ 적이 7칸 밖이면(엔진 nearestEnemy(7) 없음) 겨눈 쪽 rot='+(tr&&tr.rot));}
{const {S,API}=boot({hero:'seoha'});cast(S,'seoha','e','wer:4');ok(API.inspect().stats.plays===0&&!S.effects.some(e=>e.r1497cHidden),'④ 서하 E 무시');}
{const {S,API}=boot();cast(S,'hunter','w','wer:5');ok(API.inspect().stats.plays===0&&!S.effects.some(e=>e.r1497cHidden),'④ 헌터 W 무시');}
{const {S,API}=boot({hero:'gunner'});cast(S,'hunter','e','wer:6');ok(API.inspect().stats.plays===0,'④ 지금 영웅이 헌터가 아니면 무시');}
{const {S,API}=boot({noImg:true});cast(S,'hunter','e','wer:7');drawFrame(S);ok(API.inspect().stats.plays===0&&S.drawn.filter(e=>e.type==='storySourceSkill').length===2,'④ 그림 안 읽혔으면 원천 그림 그대로');}
{const {S,API}=boot({ls:{'storyworld.r1497c.hunterE':'0'}});cast(S,'hunter','e','wer:8');ok(API.inspect().stats.plays===0&&!S.effects.some(e=>e.r1497cHidden),'⑤ 오버레이 끄기');}
{const {S,API}=boot({ls:{'storyworld.r292.fx':'{"on":false}'}});cast(S,'hunter','e','wer:9');ok(API.inspect().stats.plays===0&&!S.effects.some(e=>e.r1497cHidden),'⑤ R292 끄기도 따름');}
{const {S,draws,API}=boot();cast(S,'hunter','e','wer:10');S.time=.2;drawFrame(S);
 const b=draws.find(d=>/hunter-e-plume/.test(d.img)),t=draws.find(d=>/trail/.test(d.img)),B=API.sheets.burst,T=API.sheets.trail;
 ok(b&&!!B.crop&&b.src[0]===B.crop[0]&&b.src[1]===B.crop[1]&&b.src[2]===B.crop[2]-B.crop[0]&&b.src[3]===B.crop[3]-B.crop[1],'⑥ 깃털 그리기 상자 = crop '+JSON.stringify(b&&b.src));
 {const ts=draws.filter(d=>/trail/.test(d.img)).sort((p,q)=>p.src[0]-q.src[0]);let cont=ts.length>0&&ts[0].src[0]===T.crop[0]&&ts[0].dst[0]===T.crop[0]-T.origin[0];
  for(let i=0;i<ts.length;i++){const d=ts[i];cont=cont&&d.src[3]===T.crop[3]-T.crop[1]&&d.src[1]===T.crop[1]&&d.dst[0]===d.src[0]-T.origin[0]&&d.rot===ts[0].rot&&d.tr[0]===ts[0].tr[0]&&d.tr[1]===ts[0].tr[1]&&(i===0||ts[i-1].src[0]+ts[i-1].src[2]===d.src[0]);}
  cont=cont&&ts.length&&ts[ts.length-1].src[0]+ts[ts.length-1].src[2]===T.crop[2];ok(cont,'⑥ 궤적 조각들이 빈틈·겹침 없이 crop 전체를 같은 변환으로 덮음('+ts.length+'조각)');}
 // 적(-3,0) → 회피 = +x. 깃털은 -x(.55칸=-17.6px), 궤적은 +x(.4칸=12.8px)
 ok(b&&Math.abs(b.tr[0])<=.5*32&&b.tr[0]<=0,'⑥ 깃털 = 출발 자리(회피 반대쪽 .5칸 안) x='+(b&&b.tr[0]));
 ok(b&&b.sc&&Math.abs(b.sc[1])<Math.abs(b.sc[0])*.8,'⑥ 깃털은 바닥에 눕힌 모양(세로/가로 '+(b&&b.sc?(Math.abs(b.sc[1]/b.sc[0])).toFixed(2):'?')+')');
 ok(!/burst|slash|impact|(?:^|[^a-z])hit|strike|spark|blast|explo/.test(B.path.split('/').pop()),'⑥ 깃털 그림 이름에 R1369 적중 낱말 없음 '+B.path);
 {const st=t?t.tr[0]+(T.crop[0]-T.origin[0])*t.sc[0]:NaN;ok(t&&Math.abs(st)<=.4*32,'⑥ 궤적 시작점 = 발밑 .4칸 안 x='+(Number.isFinite(st)?st.toFixed(1):st));}
 ok(t&&T.scale>=.6*6&&T.scale<=.8*6,'⑥ 궤적 크기 = 예전 6.0 의 60~80% ('+T.scale+')');
 ok(b&&b.owner&&b.owner.groundAligned===true&&t&&t.owner&&t.owner.groundAligned===true,'⑥ 깃털·궤적 모두 바닥(몸 뒤) 그림(groundAligned)');
 const bw=b.src[2]*b.sc[0],bh=b.src[3]*Math.abs(b.sc[1]);ok(bw<5.2*32&&bh<5.2*32*.9,'⑥ 깃털 화면 상자가 칸 전체보다 작음 '+bw.toFixed(1)+'×'+bh.toFixed(1));}
console.log(JSON.stringify({n,fail:f}));process.exit(f?1:0);
