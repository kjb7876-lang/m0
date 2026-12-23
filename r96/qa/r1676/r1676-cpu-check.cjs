/* R1676 싸움 읽힘 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  ① 겹겹이 쌓인 이펙트의 합이 적 몸을 덮는 비율에 상한이 있다(맞은 첫 순간 → 평소 → 공격 준비 순으로 낮다)
 *  ③ 종이·흰옷처럼 옅은 몸은 맞는 순간 새하얗게 타지 않는다(어두운 몸의 번쩍임은 그대로)
 *  ② 한 장짜리 이펙트, 위험 예고, 바닥에 깔린 그림, 몸 뒤 그림, 영웅 비침(R350)은 그대로다
 */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),has=f=>fs.existsSync(path.join(R,'client-source',f));
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const F='body-read-r1676.js';
ok('원본이 있다',has(F));if(!has(F)){console.log('R1676 0/'+rows.length);process.exit(1);}

// ── 등록 ──
const RT=f=>fs.readFileSync(path.join(R,'runtime-text',f)),man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),inp=JSON.stringify(JSON.parse(fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8')));
for(const f of [F,'fx-alpha-rules-r1369.js']){const b=RT(f);ok(f+' 배포 사본·목록 해시가 원본과 같다',b.toString('utf8')===C(f)&&man.get(f)===crypto.createHash('sha256').update(b).digest('hex')&&!b.includes(13));}
ok('빌드 입력 목록에 있다',inp.includes(F));
const html=RT('index.html').toString('utf8');ok('index.html 에 태그가 하나, 알파 규칙보다 앞에 있다',html.split(`src="./${F}"`).length===2&&html.indexOf(`src="./${F}"`)<html.indexOf('src="./fx-alpha-rules-r1369.js"'));
ok('공개판 대조 목록에 있다',fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes(F));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1676/r1676-cpu-check.cjs'));

// ── 가짜 화면: 그림마다 고른 알파(px)를 가진다 ──
function world(o={}){const store=new Map(Object.entries(o.store||{}));let img=null;
 const g={clearRect(){img=null;},drawImage(i){img=i;},getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);for(let n=0;n<w*h;n++)d[n*4+3]=255*(typeof img?.px==='function'?img.px((n%w+.5)/w,(Math.floor(n/w)+.5)/h):img?.px??1);return{data:d};}};
 const w={console,Math,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{createElement:()=>({width:0,height:0,getContext:()=>g})},time:0,player:{x:0,y:0,hp:100},room:{enemies:o.enemies||[]},performance:{now:()=>0}};w.window=w;vm.createContext(w);vm.runInContext(C(F),w);return w;}
const sq=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];let serial=0;
const body=(e,x=100,y=100,o={})=>({kind:'image',owner:{kind:'enemy',id:'enemy:'+(++serial),x:e.x,y:e.y},points:sq(x,y,100,120),sourceRect:[0,0,64,64],image:{px:1},style:{globalAlpha:1},order:10,...o});
const fx=(a=.33,o={})=>({kind:'image',owner:{kind:'effect',id:'hit:'+(++serial),x:0,y:0},points:sq(90,90,120,140),sourceRect:[0,0,64,64],image:{px:1},style:{globalAlpha:a},order:20+serial*1e-3,cat:'hit',...o});
const mob=(o={})=>({x:3,y:0,hp:100,maxHp:100,...o});
const A=c=>c.style.globalAlpha,sum=l=>1-l.reduce((p,c)=>p*(1-A(c)*(typeof c.image.px==='number'?c.image.px:1)),1);
const run=(w,l,t=5)=>{w.time=t;w.__STORYWORLD_BODY_READ_R1676__.limit(l,{classify:c=>c.cat??null,ageOf:c=>c.age,t});return l;};
const near=(a,b,e=.02)=>Math.abs(a-b)<=e;

{const w=world(),I=w.__STORYWORLD_BODY_READ_R1676__;ok('창구가 있다',I&&typeof I.limit==='function'&&typeof I.inspect==='function'&&typeof I.set==='function');
 const e=mob();w.room.enemies=[e];
 {const f=[fx(.3)];run(w,[body(e),...f]);ok('① 한 장은 그대로',A(f[0])===.3,A(f[0]));}
 {const f=[1,2,3,4,5].map(i=>fx(.33,{age:.5-i*.05}));ok('  (준비) 다섯 장이 쌓이면 원래는 86%를 덮는다',sum(f)>.85);run(w,[body(e),...f],6);const s=sum(f);ok('① 다섯 장이 쌓여도 평소 상한 1/3 안',s<=.345&&s>.25,s);ok('① 가장 새 이펙트가 가장 진하게 남는다(고르게 뿌연 안개가 아니다)',A(f[4])>=.3&&f.slice(0,4).every(c=>A(c)<A(f[4])*.5),f.map(A));}
 {const q=mob({attack:{started:5.9,impactAt:6.6}}),f=[1,2,3].map(()=>fx(.33));w.room.enemies=[q];run(w,[body(q),...f],6);ok('① 공격을 준비하는 적은 1/4 안',sum(f)<=.26,sum(f));}
 {const q=mob({rangedWindup:.4}),f=[1,2,3].map(()=>fx(.33));w.room.enemies=[q];run(w,[body(q),...f],6);ok('① 멀리서 쏘려는 적도 1/4 안',sum(f)<=.26,sum(f));}
 {const q=mob({attack:{storyWorldPose5:true}}),f=[1,2,3].map(()=>fx(.33));w.room.enemies=[q];run(w,[body(q),...f],6);ok('① 자세만 빌린 가짜 공격(R1547)은 준비로 보지 않는다',near(sum(f),.333),sum(f));}
}
// 맞은 첫 순간
{const w=world(),e=mob();w.room.enemies=[e];const at=(t,n=5)=>{const f=Array.from({length:n},()=>fx(.6));run(w,[body(e),...f],t);return sum(f);};
 at(1);e.hp=90;const a=at(1.02),b=at(1.1),c=at(1.3);ok('① 맞은 첫 .1초는 .6 까지 번쩍인다',a<=.61&&a>.5,a);ok('① .3초 뒤에는 1/3 로 돌아온다',c<=.345,c);ok('① 그 사이는 단조롭게 내려간다',b<=a+1e-9&&c<=b+1e-9,[a,b,c]);
 e.hp=80;const d=at(1.32);ok('① 맞은 지 .35초 안에 또 맞아도 번쩍임을 다시 열지 않는다(연타 안개 막기)',d<=.345,d);at(1.5);e.hp=70;const f=at(1.52);ok('① 쉬었다 맞으면 다시 번쩍인다',f>.5&&f<=.61,f);
 e.attack={started:2};e.hp=60;const g=at(2.2);ok('① 공격 준비 중에 맞으면 번쩍임도 .45 를 넘지 않는다',g<=.46&&g>.3,g);
 e.attack=null;at(9);w.time=0;const h=at(.5);ok('경계: 시각이 거꾸로 가도(새 게임) 멈추지 않는다',h<=.61&&w.__STORYWORLD_BODY_READ_R1676__.inspect().stats.errors===0,h);}
// ② 그대로 두는 것
{const w=world(),e=mob();w.room.enemies=[e];const keep=(name,mk)=>{const f=[0,1,2,3].map(mk);const before=f.map(A);run(w,[body(e),...f],6);ok('② '+name+'은 그대로',f.every((c,i)=>A(c)===before[i]),f.map(A));};
 keep('위험 예고',()=>fx(.7,{cat:'danger'}));keep('이펙트가 아닌 그림',()=>fx(.9,{cat:null}));keep('몸 뒤에 깔린 그림',()=>fx(.6,{order:3}));keep('바닥에 붙은 그림',()=>fx(.6,{owner:{kind:'effect',id:'f',groundAligned:true}}));
 keep('영웅 비침(R350)',()=>fx(.6,{owner:{kind:'effect',id:'r350:ghost:hero',r350:true}}));keep('몸과 떨어진 이펙트',()=>fx(.6,{points:sq(600,600,120,120)}));keep('거의 투명한 그림',()=>fx(.6,{image:{px:.02}}));keep('귀퉁이만 스친 이펙트',()=>fx(.6,{points:sq(180,200,60,60)}));
 {const f=[1,2,3,4].map(()=>fx(.33));run(w,f,6);ok('② 몸이 없으면 손대지 않는다',f.every(c=>A(c)===.33));}
 {const d=mob({hp:0});w.room.enemies=[d];const f=[1,2,3,4].map(()=>fx(.33));run(w,[body(d),...f],6);ok('② 쓰러진 적은 대상이 아니다(사라지는 연출 그대로)',f.every(c=>A(c)===.33));}}
{const w=world(),h={kind:'image',owner:{kind:'hero',id:'hero',x:0,y:0},points:sq(100,100,100,120),sourceRect:[0,0,64,64],image:{px:1},style:{globalAlpha:1},order:10};
 const one=[fx(.33)];run(w,[h,...one],6);ok('② 영웅 자기 기술 한 장은 그대로',A(one[0])===.33);const f=[1,2,3,4,5].map(()=>fx(.4));run(w,[h,...f],6);ok('① 영웅 몸 위에 쌓인 합은 절반 안',sum(f)<=.51&&sum(f)>.4,sum(f));}
// 여러 몸, 그림 결, 설정값
{const w=world(),a=mob(),b=mob({x:9,attack:{started:5}});w.room.enemies=[a,b];const f=[1,2,3].map(()=>fx(.33,{points:sq(80,80,400,160)}));run(w,[body(a,100,100),body(b,300,100),...f],6);ok('① 두 몸을 함께 덮으면 더 엄한 쪽(준비 중인 적)을 따른다',sum(f)<=.26,sum(f));}
{const w=world(),e=mob();w.room.enemies=[e];const ring={px:(u,v)=>Math.hypot(u-.5,v-.5)>.42?1:0},f=[1,2,3,4].map(()=>fx(.5,{image:ring,points:sq(40,40,220,240)}));run(w,[body(e),...f],6);ok('② 가운데가 빈 고리는 몸을 가리지 않으므로 그대로',f.every(c=>A(c)===.5),f.map(A));}
{const w=world(),e=mob();w.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>.333};w.room.enemies=[e];const f=[1,2,3,4,5].map(()=>fx(.33));run(w,[body(e),...f],6);ok('설정: 이펙트 불투명도를 낮추면(.333) 상한도 절반이 된다',sum(f)<=.18&&sum(f)>.1,sum(f));}
{const w=world({store:{'storyworld.r1676.bodyRead':'off'}}),e=mob();w.room.enemies=[e];const f=[1,2,3,4,5].map(()=>fx(.33));run(w,[body(e),...f],6);ok('끄면 예전 그대로',f.every(c=>A(c)===.33));w.__STORYWORLD_BODY_READ_R1676__.set(true);run(w,[body(e),...f],6);ok('다시 켜면 듣는다',sum(f)<.35);ok('끈 값이 저장된다',w.localStorage.getItem('storyworld.r1676.bodyRead')==='on');}
{const w=world(),e=mob();w.room.enemies=[e];const f=[1,2,3,4].map(()=>fx(.33)),st=f.map(c=>c.style);run(w,[body(e),...f],6);ok('명령의 style 을 새로 만들어 넣는다(같이 쓰는 style 을 고치지 않는다)',st.every(s=>s.globalAlpha===.33));
 const bad=[null,{},{kind:'image'},{kind:'image',owner:null,points:[[0,0]]},{...fx(),points:[[NaN,0],[1,0],[1,1],[0,1]]},{...fx(),style:null},{...fx(),image:null},{...body(e),sourceRect:null}];run(w,[body(e),...bad],6);w.__STORYWORLD_BODY_READ_R1676__.limit(null);w.__STORYWORLD_BODY_READ_R1676__.limit([body(e),fx()]);ok('경계: 깨진 명령에도 오류가 없다',w.__STORYWORLD_BODY_READ_R1676__.inspect().stats.errors===0,w.__STORYWORLD_BODY_READ_R1676__.inspect());}
{const w=world(),es=Array.from({length:40},(_,i)=>mob({x:i}));w.room.enemies=es;const bs=es.map((e,i)=>body(e,(i%10)*90,Math.floor(i/10)*110)),fs_=Array.from({length:120},(_,i)=>fx(.33,{points:sq((i%12)*80,Math.floor(i/12)*50,140,140)}));const go=()=>run(w,[...bs,...fs_.map(c=>({...c,style:{globalAlpha:.33}}))],6);let ms=1e9;for(let i=0;i<60;i++){const t=process.hrtime.bigint();go();ms=Math.min(ms,Number(process.hrtime.bigint()-t)/1e6);}/* 다른 일이 겹친 기계에서도 흔들리지 않게 가장 빠른 한 번으로 잰다 */console.log('   몸 40·이펙트 120 한 장면 '+ms.toFixed(2)+'ms');ok('성능: 몸 40·이펙트 120 도 한 장면 4ms 안',ms<4,ms);}

// ── 연결 ──
{const s=C('fx-alpha-rules-r1369.js');const i=s.indexOf('__STORYWORLD_FX_WHITEOUT_R1556__?.limit'),j=s.indexOf('__STORYWORLD_BODY_READ_R1676__?.limit');ok('R1369·R1556 이 한 장씩 다듬은 뒤에 돈다',i>0&&j>i);}
// ── ③ 옅은 몸(종이·흰옷): 엔진의 1.8배 번쩍임이 걸리면 글씨와 먹선이 타서 사라진다 → 그리는 동안만 그 번쩍임을 뺀다 ──
{const {world:W1559}=require('../r1559/world.cjs'),files=['hit-sync-r1552.js','hit-impact-r1553.js','hit-juice-r1560.js','door-see-r1562.js',F];
 const go=(e2,o={})=>{const q=W1559({files:o.files||files,store:o.store||{}}),e=q.E.mk('m',2,0,e2);q.E.draw();e.flash=.12;q.E.draw();return{flash:q.E.drawn.find(d=>d.id==='m')?.flash,after:e.flash,q,e};};
 const API=world().__STORYWORLD_BODY_READ_R1676__,pale=n=>API.pale?.({name:n});
 ok('③ 이름표: 종이·흰옷 적과 그 우두머리·증원은 옅은 몸이다',['제출되지 못한 문장','제출되지 못한 문장 우두머리','제출되지 못한 문장 증원','백의 구속자','종이 형상','중립초원 슬라임'].every(n=>pale(n)===true));
 ok('③ 이름표: 어두운 적·이름 없는 적은 아니다',['기억사슬 집행자','','제출',undefined].every(n=>pale(n)===false)&&API.pale?.(null)===false);
 for(const [what,o] of [['맞은 기록이 없는 번쩍임(동료·지속 피해)',{}],['쓰러지는 순간',{hp:0}]]){const r=go({name:'제출되지 못한 문장 증원',...o});ok('③ '+what+'에도 옅은 몸은 엔진 번쩍임 없이 그린다',r.flash===0,r.flash);ok('③ '+what+' 뒤 값은 되돌린다',r.after===.12,r.after);
  const d=go({name:'기억사슬 집행자',...o});ok('③ '+what+'의 어두운 몸은 예전 그대로 번쩍인다',d.flash===.12,d.flash);}
 {const r=go({name:'제출되지 못한 문장'},{store:{'storyworld.r1676.bodyRead':'off'}});ok('③ 싸움 읽힘을 끄면 예전 그대로',r.flash===.12,r.flash);}
 {const r=go({name:'제출되지 못한 문장'},{files:files.slice(0,4)});ok('③ 싸움 읽힘 파일이 없어도 예전 그대로 그린다',r.flash===.12&&r.after===.12,[r.flash,r.after]);}
 {const q=W1559({files}),e=q.E.mk('m',2,0,{name:'종이 형상'});q.E.hit(e,5);q.E.draw();const f=q.E.drawn.find(d=>d.id==='m')?.flash;ok('③ 때린 순간에도 옅은 몸은 엔진 번쩍임이 없고, 맞은 기록(밀림·멈칫)은 남는다',f===0&&!!q.imp.state(e)&&e.flash>0,[f,!!q.imp.state(e),e.flash]);}
 /* 이름표는 실제 그림 밝기에서 뽑은 것: 표의 이름이 지금도 자료에 있어야 한다 */
 {const all=fs.readdirSync(path.join(R,'client-source')).filter(f=>/data/.test(f)).map(C).join('');const miss=(API.paleNames||[]).filter(n=>!all.includes('"'+n+'"'));ok('③ 이름표 '+(API.paleNames||[]).length+'개가 모두 몹 자료에 있는 이름이다',(API.paleNames||[]).length>=12&&!miss.length,miss);}}
const n=rows.filter(Boolean).length;console.log(`R1676 ${n}/${rows.length} 통과`);process.exit(n===rows.length?0:1);
