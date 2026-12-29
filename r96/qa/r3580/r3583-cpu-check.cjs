'use strict';
// R3583 첫 싸움은 조용하게: 배우는 동안 급하지 않은 알림을 미루고, 끝나면 돌려준다. 목표 줄은 나침반이 가리키는 맵 장치를 함께 말한다.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='first-calm-r3583.js',src=rd(path.join(R,'client-source',N));
ok(src.length>0,'파일이 있다');ok(rd(path.join(R,'runtime-text',N))===src&&src.length>0,'runtime-text 사본 = client-source');
const html=rd(path.join(R,'runtime-text/index.html')),t=x=>html.indexOf('<script src="./'+x+'"></script>');ok(t('first-duel-r2071.js')>0&&t(N)>t('first-duel-r2071.js'),'index.html: 첫 상대 모듈 다음');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3580/r3583-cpu-check.cjs'),'pages.yml 줄');
function world(o={}){const cls=new Set(),said=[],iv=[],st=o.store||{};const X={document:{body:{classList:{toggle:(c,v)=>{v?cls.add(c):cls.delete(c);},contains:c=>cls.has(c)}},head:{appendChild(){}},createElement:()=>({})},localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=v;},removeItem(k){delete st[k];}},setInterval:f=>iv.push(f),console,
  duel:{active:true,mem:{walk:1,gate:1}},room:{id:'dist00',enemies:[{hp:5,x:3,y:0}]},player:{x:0,y:0,hp:10},time:0,said};X.window=X;X.__STORYWORLD_FIRST_DUEL_R2071__={inspect:()=>X.duel};vm.createContext(X);
 vm.runInContext('function toast(m,s){said.push([m,s]);}',X);if(src)vm.runInContext(src,X);return{X,cls,said,st,go(dt=.25){X.time+=dt;iv.forEach(f=>f());},run(s){for(let i=0;i<s*4;i++)this.go();}};}
if(src){const AUTO='자동 스킬레벨업 · 단단한 자아 1단계',SLOW='화면이 느려서 꾸밈 효과 일부(안개·불티·노이즈·먼지)를 껐습니다.';
 {const w=world();w.go();ok(w.cls.has('x3583'),'배우는 싸움: 조용함 켜짐');w.X.toast(AUTO,2.6);w.X.toast(SLOW,4);w.X.toast('문이 열렸습니다',2);ok(w.said.length===1&&w.said[0][0]==='문이 열렸습니다','급한 알림은 바로, 두 알림은 미룸',w.said);
  w.X.duel={active:false,mem:{done:1}};w.go();ok(!w.cls.has('x3583'),'다 배우면 풀림');ok(w.said.length===1,'적이 곁에 있으면 아직 안 알림');w.X.room.enemies=[];w.run(1);ok(w.said.length===2&&w.said[1][0]===AUTO&&w.said[1][1]===2.6,'싸움이 잦아들면 하나 알림',w.said);w.run(6);ok(w.said.length===3&&w.said[2][0]===SLOW,'다음 것은 앞의 것이 걷힌 뒤',w.said);w.run(20);ok(w.said.length===3,'되풀이하지 않음');}
 {const w=world();w.go();w.X.toast(AUTO,2);w.X.toast('자동 스킬레벨업 · 물러서지 않는 자아 1단계',2);w.X.duel.active=false;w.X.room.enemies=[];w.run(8);ok(w.said.length===1&&/물러서지/.test(w.said[0][0]),'같은 갈래는 마지막 것만',w.said);}
 {const w=world();w.go();w.X.toast(AUTO,2);w.X.duel.active=false;w.go();w.run(26);ok(w.said.length===1,'싸움이 끊이지 않아도 25초 뒤에는 알림',w.said);}
 {const w=world();w.run(89);ok(w.cls.has('x3583'),'89초: 아직 조용');w.run(2);ok(!w.cls.has('x3583'),'90초가 지나면 못 배워도 풀림');w.X.room={id:'dist01',enemies:[]};w.go();ok(w.cls.has('x3583'),'다음 지역에서 다시 잰다');}
 {const w=world();w.X.room.id='hub';w.go();ok(!w.cls.has('x3583'),'거점에서는 안 켜짐');w.X.room={id:'u203',enemies:[]};w.go();ok(!w.cls.has('x3583'),'뒤쪽 지역에서는 안 켜짐');}
 {const w=world();w.X.duel.mem={walk:1,gate:1,hit:1,guard:1,dodge:1};w.go();ok(!w.cls.has('x3583'),'싸움 셋을 다 배웠으면 안 켜짐');}
 {const w=world();w.X.duel.active=false;w.go();w.X.toast(AUTO,2);ok(!w.cls.has('x3583')&&w.said.length===1,'다시 하는 사람은 그대로');}
 {const w=world();w.X.room.enemies=[{hp:5,boss:true,x:2,y:0}];w.X.room.engaged=true;w.go();ok(!w.cls.has('x3583'),'보스와 싸우는 동안은 안 켜짐');}
 {const w=world({store:{'storyworld.r3583.calm':'off'}});w.go();w.X.toast(AUTO,2);ok(!w.cls.has('x3583')&&w.said.length===1,'끄기');}
 {const w=world();w.X.__STORYWORLD_FIRST_DUEL_R2071__=undefined;w.go();w.X.toast(AUTO,2);ok(w.said.length===1&&!w.cls.has('x3583'),'첫 상대 모듈이 없어도 오류 없음');}
 {const w=world();w.go();w.X.time=-5;w.X.toast(AUTO,2);w.X.duel.active=false;w.X.room.enemies=[];w.run(3);ok(w.said.length===1,'시간이 되돌아가도(불러오기) 알림이 갇히지 않음',w.said);}
 {const w=world(),el={textContent:AUTO};w.X.document.getElementById=i=>i==='toast'?el:null;vm.runInContext('var toastUntil=3;',w.X);w.go();ok(el.textContent===''&&w.X.toastUntil<=w.X.time&&w.X.__STORYWORLD_FIRST_CALM_R3583__.inspect().held[0]===AUTO,'지역에 들어서며 이미 떠 있던 것도 거두어 미룸',[el,w.X.toastUntil]);}
 {const w=world(),el={textContent:'문이 열렸습니다'};w.X.document.getElementById=i=>i==='toast'?el:null;vm.runInContext('var toastUntil=3;',w.X);w.go();ok(el.textContent==='문이 열렸습니다'&&w.X.toastUntil===3,'이미 떠 있던 급한 알림은 그대로');}
 {const w=world(),el={textContent:AUTO};w.X.document.getElementById=i=>i==='toast'?el:null;vm.runInContext('var toastUntil=.1;',w.X);w.go();ok(!w.X.__STORYWORLD_FIRST_CALM_R3583__.inspect().held.length,'이미 걷힌 글은 다시 꺼내지 않음');}
 {const w=world(),tip={classList:{contains:c=>c==='on'&&tip.up},up:false};w.X.document.getElementById=i=>i==='x2071'?tip:null;w.go();ok(!w.cls.has('x3583tip'),'배우는 글이 없으면 이름 카드는 그대로');tip.up=true;w.go();ok(w.cls.has('x3583tip'),'배우는 글이 뜨면 이름 카드가 비켜남');tip.up=false;w.go();ok(!w.cls.has('x3583tip'),'글이 걷히면 풀림');tip.up=true;w.go();w.X.duel.active=false;w.go();ok(!w.cls.has('x3583tip'),'배우기가 끝나면 풀림');}
 ok(/x3583tip #banner/.test(src),'이름 카드 규칙이 있음');
 ok(/visibility:hidden!important/.test(src),'손전투 줄은 다른 스타일의 짙기 규칙에 지지 않게 visibility 로 감춤');
 ok(/x3583 #manualBonusR274/.test(src)&&/x3583 #r1141Narr\.music/.test(src),'감추는 것: 손전투 보너스 줄·음악 쪽지');}
// 목표 줄
const hud=rd(path.join(R,'client-source/first-hud-r2069.js')),m=/function say\(ph,o\)\{[\s\S]*?\n\}/.exec(hud);ok(!!m,'say 를 찾음');
if(m){const say=vm.runInNewContext('('+m[0].replace('function say','function')+')'),b={left:0,quest:'',next:'',gate:false,key:'C'};
 ok(say('route',b)==='두 갈래 길 가운데 하나로 중앙 전투실까지','장치가 없으면 예전 글');ok(say('route',{...b,tool:'굵은 뿌리 베기'})==='두 갈래 길 가운데 하나로 중앙 전투실까지 · 가는 길에 굵은 뿌리 베기','나침반이 장치를 가리키면 함께 말함',say('route',{...b,tool:'굵은 뿌리 베기'}));
 ok(say('route',{...b,tool:'종 치기',quest:'편지 줍기'}).endsWith(' · 편지 줍기'),'부탁도 그대로');ok(say('boss',{...b,tool:'x'})==='보스 구역의 적 쓰러뜨리기','보스 구역 글은 그대로');}
ok(/o\.tool=/.test(hud),'목표 줄이 장치 이름을 읽음');
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);
