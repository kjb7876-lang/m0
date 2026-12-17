'use strict';
// R1484 CPU 검사(12-17, 죠죠 실제 플레이 의견 — 무한의 탑 첫 로딩 렉·귀환 길·보스 모션):
//  1) boss-life-r1484: 피격 굳음 막기(hit 클립 + .9초 안 재시작 안 함, 반동은 남김)·걷기 판정 .22초 늦추기·사망 연출 = 사망 클립 + .35초(최대 3)·
//     탑 보스방 안에서만 숨쉬기/기울기/반동(밖이거나 죽으면 기울기 0 으로 되돌림)·끄기 스위치(0 모두 끔, 2 몸짓만 끔).
//  2) 보스 3D 오버레이 12종에 같은 네 갈고리 + warm(종류) 가 들어가 있고 문법이 맞다.
//  3) tower-3d-r1431: 미리 받기(WARM·glbBytes, loadGlb 가 받은 바이트를 씀, probeAssets keep)·귀환 버튼(왼쪽 가운데 금빛 판, B 키, 탑 안이면 늘)·안내 문구.
//  4) 스크립트 순서·실행본 복사.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const read=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const src=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.equal(a,b,m);n++;};

// ── 1) boss-life
function load(o={}){
 const store=Object.assign({},o.store||{});
 const g={console,performance:{now:()=>g.__pt},__pt:0,room:o.room===undefined?{towerR1431:true}:o.room,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
 g.window=g;vm.createContext(g);vm.runInContext(read('boss-life-r1484.js'),g,{filename:'boss-life-r1484.js'});
 return {g,L:g.__STORYWORLD_BOSS_LIFE_R1484__,store};}
function inst(){return {g:{rotation:{x:0,y:1.2,z:0,order:'XYZ'},scale:{x:2,y:2,z:2,set(a,b,c){this.x=a;this.y=b;this.z=c;}}},actions:{hit:{clip:{duration:.4}},death:{clip:{duration:1.9}}},pose:'idle',poseT:0,hitAt:NaN};}
{
 const {g,L}=load();ok(L&&L.revision==='R1484-boss-life-1','전역 이름·판');
 const i=inst();
 // 피격: 첫 번째는 틀고, hit(.4)+.9 = 1.3초 안의 두 번째는 안 틀고, 그 뒤엔 다시 튼다
 eq(L.retrigger(i,10),true,'첫 피격 재생');i.hitAt=10;
 eq(L.retrigger(i,10.2),false,'hit 도중 다시 안 틂');eq(L.retrigger(i,11.25),false,'hit 끝난 뒤 .9초 안 다시 안 틂');
 eq(L.retrigger(i,11.35),true,'1.3초 뒤 다시 틂');
 ok(Math.abs(i.r1484.kick-11.35)<1e-9,'반동 시각은 매번 남김');
 // 연속 피격 60fps 3초: hit 자세로 보내는 시간 비율이 절반 아래(옛 코드는 100%)
 {const j=inst();let t=0,hitFrames=0,fl=0;for(let k=0;k<180;k++){t=k/60;fl+=1;/* 매 프레임 flash 가 오름 */if(L.retrigger(j,t))j.hitAt=t;if(Number.isFinite(j.hitAt)&&t-j.hitAt<.4)hitFrames++;}
  ok(hitFrames/180<.5,'연속 피격 hit 비율 '+(hitFrames/180).toFixed(2));}
 // 걷기 판정: .22초 넘게 바뀐 채여야 바뀐다
 const w=inst();eq(L.walk(w,false,0),false,'처음 값 그대로');
 eq(L.walk(w,true,.05),false,'.05초 깜빡임은 무시');eq(L.walk(w,false,.1),false,'다시 원래');
 eq(L.walk(w,true,.2),false,'바뀜 시작');eq(L.walk(w,true,.3),false,'.1초 지남 아직');eq(L.walk(w,true,.43),true,'.23초 지나면 걷기');
 eq(L.walk(w,true,.5),true,'유지');
 // 사망 연출
 const d=inst();ok(Math.abs(L.deathHold(d,1.7)-2.25)<1e-9,'사망 1.9 + .35');d.actions.death.clip.duration=4;eq(L.deathHold(d,1.7),3,'최대 3초');
 const nd=inst();delete nd.actions.death;eq(L.deathHold(nd,1.7),1.7,'사망 클립 없으면 그대로');
 // 몸짓: 탑 안에서 기울기·숨쉬기, 크기 배율만(쌓이지 않음)
 const a=inst();a.pose='walk';let maxLean=0;for(let k=0;k<120;k++){const t=k/60;a.g.scale.set(2,2,2);a.g.rotation.y=1.2;L.apply(a,{},false,t);maxLean=Math.max(maxLean,a.g.rotation.x);}
 eq(a.g.rotation.order,'YXZ','돌림 순서 YXZ(방향 뒤 기울기)');ok(maxLean>.05&&maxLean<.12,'걸을 때 앞으로 기울기 '+maxLean.toFixed(3));eq(a.g.rotation.y,1.2,'방향은 건드리지 않음');
 ok(Math.abs(a.g.scale.y/2-1)<=.0121&&Math.abs(a.g.scale.x/2-1)<=.0061,'숨쉬기 크기 ±1.2% 안');
 // 반동: 맞은 직후 뒤로 젖힘
 const b=inst();b.pose='idle';L.apply(b,{},false,20);L.retrigger(b,20);b.g.scale.set(2,2,2);L.apply(b,{},false,20.11);ok(b.g.rotation.x<-.06,'맞으면 뒤로 젖힘 '+b.g.rotation.x.toFixed(3));
 b.g.scale.set(2,2,2);L.apply(b,{},false,20.5);ok(b.g.rotation.x>-.03,'.22초 뒤 원래대로');
 // 죽으면·탑 밖이면 0 으로
 L.apply(b,{},true,21);eq(b.g.rotation.x,0,'죽으면 기울기 0');eq(b.g.rotation.z,0,'죽으면 흔들림 0');
 g.room={towerR1431:false};const c=inst();c.pose='walk';c.g.scale.set(2,2,2);L.apply(c,{},false,30);eq(c.g.rotation.x,0,'탑 밖은 몸짓 없음');eq(c.g.scale.y,2,'탑 밖은 크기 그대로');
 eq(L.retrigger(i,40),true,'고침(1~3)은 탑 밖에서도');
}
{
 const {g,L}=load({store:{'storyworld.r1484.bossLife':'0'}});const i=inst();i.hitAt=10;eq(L.retrigger(i,10.2),true,'끄기 0: 옛 피격');eq(L.walk(i,true,0),true,'끄기 0: 걷기 그대로');eq(L.walk(i,false,.01),false,'끄기 0: 늦추지 않음');eq(L.deathHold(i,1.7),1.7,'끄기 0: 사망 그대로');
 i.pose='walk';L.apply(i,{},false,1);eq(i.g.rotation.x,0,'끄기 0: 몸짓 없음');
 const {L:L2}=load({store:{'storyworld.r1484.bossLife':'2'}});const j=inst();j.hitAt=10;eq(L2.retrigger(j,10.2),false,'끄기 2: 고침은 켜짐');j.pose='walk';L2.apply(j,{},false,1);eq(j.g.rotation.x,0,'끄기 2: 몸짓 끔');
}

// ── 2) 오버레이 12종
const OV=['mob-3d-hf-r1410.js','mob-3d-r1312.js','mob-3d-r1315.js','mob-3d-r1316.js','mob-3d-r1317.js','mob-3d-r1322.js','mob-3d-r1322c.js','mob-3d-r1329.js','mob-3d-r1330.js','mob-3d-r1338.js','mob-3d-r1343.js','mob-3d-r1382.js'];
const K='window.__STORYWORLD_BOSS_LIFE_R1484__';
for(const f of OV){const s=read(f);eq(s,src(f),f+' 실행본 = 원본');new vm.Script(s,{filename:f});n++;
 ok(s.includes('if(fl>0&&fl>i.flash+1e-6&&('+K+'?.retrigger?.(i,t)??true))i.hitAt=t;'),f+' 피격 갈고리');
 const cp=s.indexOf('function choosePose');ok(cp>=0&&s.indexOf("return ("+K+"?.walk?.(i,mv,t)??mv)?'walk':'idle';",cp)>cp,f+' 걷기 갈고리(choosePose)');
 ok(s.includes('t-i.deadAt>=('+K+'?.deathHold?.(i,DEATH_HOLD)??DEATH_HOLD)')&&s.includes('t-i.deadAt<('+K+'?.deathHold?.(i,DEATH_HOLD)??DEATH_HOLD)'),f+' 사망 갈고리 2곳');
 ok(!/t-i\.deadAt[<>]=?DEATH_HOLD/.test(s),f+' 옛 사망 비교 남지 않음');
 ok(s.includes(K+'?.apply?.(i,e,dead,t);'),f+' 몸짓 갈고리');
 ok(/warm:id=>\{try\{if\(!T\)\{const r=currentHost\(\);if\(r\)T=r\.T;\}if\(!KINDS\[id\]\|\|!KINDS\[id\]\.glb\)return false;load\(id\);return true;\}/.test(s),f+' warm(종류)');
 // 몸짓은 자리(place) 뒤에서
 const ap=s.indexOf(K+'?.apply?.(i,e,dead,t);'),pl=s.lastIndexOf('place(i,r,',ap);ok(pl>=0&&ap-pl<400,f+' 몸짓은 place 뒤');}

// ── 3) 탑
const T=read('tower-3d-r1431.js');eq(T,src('tower-3d-r1431.js'),'탑 실행본 = 원본');new vm.Script(T,{filename:'tower-3d-r1431.js'});n++;
ok(/REV='R1431-tower-3d-(9|[1-9][0-9])'/.test(T),'탑 판 9+');
ok(/function probeAssets\(a,keep\)/.test(T)&&T.includes('if(!keep)assetState=st;'),'미리 받기는 현재 방 자산 상태를 바꾸지 않음');
ok(/function glbBytes\(url\)/.test(T)&&/import\('\.\/vendor\/three\/examples\/jsm\/loaders\/GLTFLoader\.js'\),import\('\.\/vendor\/three\/examples\/jsm\/libs\/meshopt_decoder\.module\.js'\),glbBytes\(url\)\]\)/.test(T),'loadGlb 는 미리 받은 바이트를 씀');
ok(T.includes('async function warmFloor(floor)')&&T.includes('setInterval(warmTick,2500)')&&T.includes('requestIdleCallback'),'쉬는 틈에 다음 층 미리 받기');
ok(/nc\.saveData/.test(T)&&T.includes("storyworld.r1484.warm"),'데이터 절약·끄기');
ok(T.includes('rm.survivalR600')&&T.includes("S.phase==='cleared'?S.floor+1:0"),'본진(포탈 열림)에서 다음 도전 층, 탑 안에서는 깬 뒤 다음 층');
ok(T.includes("typeof api.warm==='function')api.warm(kid)"),'보스는 오버레이 warm 으로');
ok(T.includes("const RETURN_LABEL='무한생존 본진으로 귀환'")&&T.includes("el.id='r1477Return'"),'귀환 버튼 id·글자 그대로(R1124 브라우저 검사가 누름)');
ok(/top:'38%'/.test(T)&&/border:'1px solid #d8b45a'/.test(T)&&!/bottom:'max\(72px/.test(T),'왼쪽 가운데 금빛 판(조이스틱 자리 아님)');
ok(T.includes("ev.key!=='b'&&ev.key!=='B'&&ev.code!=='KeyB'")&&T.includes("tn==='INPUT'||tn==='TEXTAREA'"),'B 키·입력 중 무시');
ok(T.includes("if(S&&S.active&&here())courseControls(true);else if(!S||!S.active)courseControls(false);"),'탑 안이면 늘 버튼');
ok(T.includes("돌아갈 땐 왼쪽 「본진으로 귀환」(B)")&&T.includes("쉬려면 왼쪽 「본진으로 귀환」(B)")&&T.includes("왼쪽 「본진으로 귀환」(B)으로 돌아가 레벨을 올리세요."),'들어갈 때·깰 때·레벨 부족 안내');

// warm 조건을 vm 에서 직접: 함수만 떼어 돌린다
{
 const pick=name=>{const i=T.indexOf('function '+name+'(');let d=0,j=T.indexOf('{',i);for(let k=j;k<T.length;k++){if(T[k]==='{')d++;else if(T[k]==='}'){d--;if(!d)return T.slice(i,k+1);}}};
 const code=['warmOk','warmWant'].map(pick).join('\n');
 const mk=(o)=>{const g=Object.assign({G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},installed:true,started:true,loading:false,S:null,room:{survivalR600:{}},navigator:{connection:null},localStorage:{getItem:()=>null},here:()=>false,northReady:()=>true,course:()=>({summary:()=>({next:4})})},o);vm.createContext(g);vm.runInContext(code,g);return g;};
 eq(mk({}).warmWant(),4,'본진·포탈 열림: 다음 도전 층');
 eq(mk({northReady:()=>false}).warmWant(),0,'포탈 닫힘: 안 받음');
 eq(mk({room:{survivalR600:{},duelR1430:true}}).warmWant(),0,'동쪽 결투 중: 안 받음');
 eq(mk({S:{active:true,phase:'cleared',floor:7},here:()=>true}).warmWant(),8,'탑 안 클리어: 다음 층');
 eq(mk({S:{active:true,phase:'fight',floor:7},here:()=>true}).warmWant(),0,'탑 안 싸우는 중: 안 받음');
 eq(mk({loading:true}).warmWant(),0,'로딩 중: 안 받음');
 eq(mk({navigator:{connection:{saveData:true}}}).warmOk(),false,'데이터 절약');
 eq(mk({navigator:{connection:{effectiveType:'2g'}}}).warmOk(),false,'2G');
 eq(mk({navigator:{connection:{effectiveType:'4g'}}}).warmOk(),true,'4G');
}

// ── 4) 순서·복사
const html=read('index.html');const a=html.indexOf('<script src="./survival-relic-r1482.js"></script>'),b=html.indexOf('<script src="./boss-life-r1484.js"></script>');
ok(a>0&&b>a,'boss-life 는 R1482 다음');eq(html.split('boss-life-r1484.js').length,2,'한 번만');
eq(read('boss-life-r1484.js'),src('boss-life-r1484.js'),'boss-life 실행본 = 원본');
const man=JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8'));const row=man.files.find(r=>r.path==='boss-life-r1484.js');
ok(row&&row.sha256===require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text','boss-life-r1484.js'))).digest('hex'),'매니페스트 해시');
console.log('R1484 CPU check OK '+n+' assertions');
