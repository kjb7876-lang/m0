// R4180 전투 화면 정보·창·글씨: 화면 없이 확인하는 규칙(배율·상태 줄·숫자 자리·지도 그림·개발 글·연결)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let good=0,bad=0;const ok=(n,v,x)=>{v?good++:bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':' :: '+JSON.stringify(x).slice(0,500)));};
const S=rd('client-source/combat-view-r4180.js'),pure=S.slice(S.indexOf('/*pure*/'),S.indexOf('/*end*/'));
const P=vm.runInNewContext(pure+';({scaleOf,rowsOf,artOf,saidBig})',{});
// ① 배율
const s=(w,h)=>P.scaleOf(w,h);
ok('1280×720 은 그대로 1배',s(1280,720).hud===1&&s(1280,720).foot===1&&s(1280,720).win===1,s(1280,720));
ok('1920×1080 은 1.5배, 창은 1.4배 안팎(12픽셀 글이 17픽셀)',s(1920,1080).hud===1.5&&12*s(1920,1080).win>=16.95&&s(1920,1080).win<1.5,s(1920,1080));
ok('작은 창에서 더 줄지 않고, 아주 큰 화면도 3배에서 멈춘다',s(1000,600).hud===1&&s(9000,5000).hud===3&&s(1e9,1e9).win<3,[s(1000,600),s(9000,5000)]);
ok('가로로만 긴 창은 높이를 따른다',s(3440,1080).hud===1.5,s(3440,1080));
ok('창 배율은 예전(1500×900 부터 1.22)보다 작아지지 않는다',s(1500,900).win>=1.22&&s(1600,900).win>=1.22,s(1500,900));
// ② 상태 한 줄
const L=[{key:'ego',label:'EGO',remaining:6.2,kind:'buff'},{key:'native-slow',label:'이동↓',remaining:7.4,kind:'debuff'},{key:'native-slow',label:'이동↓',remaining:3,kind:'debuff'},{key:'x',label:'출혈',remaining:0,kind:'debuff'},{key:'y',label:'화상',remaining:NaN,kind:'debuff'},null],A=P.rowsOf(L,'손전투 +154% · EGO×2');
ok('나쁜 것이 앞, 손전투가 맨 뒤',A.map(r=>r.key).join()==='native-slow,ego,hand',A.map(r=>r.key));
ok('남은 초는 올림한 숫자만',A[0].num==='8'&&A[1].num==='7'&&A[0].name==='느린 걸음',A);
ok('손전투 글의 뜻이 그대로 이름에 남는다',A[2].name==='손전투 +154% · EGO×2'&&A[2].num==='154%',A);
ok('끝났거나 셀 수 없는 상태, 겹친 상태는 넣지 않는다',!A.some(r=>['x','y'].includes(r.key))&&A.length===3);
ok('아무것도 없으면 빈 줄',P.rowsOf([],'').length===0&&P.rowsOf(null,null).length===0);
ok('손전투가 회피만 있을 때도 칸은 남는다',P.rowsOf([],'회피×2')[0].name==='회피×2');
ok('상태마다 그림이 정해지고 모르는 상태도 그림이 있다',P.artOf('화상').n===0&&P.artOf('중독').n===1&&P.artOf('빙결').n===3&&P.artOf('EGO').src==='egoBtn'&&Number.isInteger(P.artOf('처음 보는 상태').n));
// R4181 재해 이름은 한 번만
ok('큰 글자가 말한 재해만 아래 안내에서 뺀다',P.saidBig('재해 · 생화학 독안개 — 뿌리의 문지기','재해 · 생화학 독안개')&&P.saidBig('병동 재해 · 오물 역류 — 원장','병동 재해 · 오물 역류'));
ok('다른 재해·보통 안내·큰 글자가 없을 때는 그대로',!P.saidBig('재해 · 유성우 — 발록','재해 · 화산 폭발')&&!P.saidBig('기억의 조각이 가까이에 있습니다.','재해 · 유성우')&&!P.saidBig('재해 · 유성우 — 발록','')&&!P.saidBig('재해 · 유성우 — 발록',null));
// 우두머리 이름표
{const plate=rd('client-source/mob-squads-r373.js').match(/const PLATES[^\n]*\n(function plate\(e\)\{[\s\S]*?ctx\.restore\(\);[^\n]*\})/);const run=(frames,L,pl={x:0,y:0})=>{const out=[],g={project:(x,y)=>({x,y}),W:900,H:600,zoom:1,time:0,actorHeight:()=>66,SIZE:1.15,player:pl,ctx:new Proxy({},{get:(o,k)=>k==='fillText'?t=>g.now.push(t):k==='measureText'?t=>({width:t.length*11}):()=>{},set:()=>true}),window:{}};vm.createContext(g);vm.runInContext(plate[0],g);for(let i=0;i<frames;i++){g.time=i*.03;g.now=[];for(const l of L(i)){g.L=l;vm.runInContext('plate(L)',g);}out.push(g.now);}return out;};
 const m=(id,x,y)=>({id,x,y,name:id,hp:5,maxHp:9});
 ok('포개진 우두머리 셋은 가장 가까운 하나만',run(5,()=>[m('가 우두머리',430,300),m('나 우두머리',400,300),m('다 우두머리',415,300)]).slice(2).every(o=>o.join()==='나 우두머리'));
 ok('거리가 똑같아도 하나는 꼭 남는다',run(6,()=>[m('가 우두머리',400,300),m('나 우두머리',400,300)]).slice(2).every(o=>o.length===1));
 ok('떨어져 서면 모두 보인다',run(3,()=>[m('가 우두머리',200,300),m('나 우두머리',500,300)]).every(o=>o.length===2));
 ok('가까워졌다 멀어졌다 해도 이름이 깜빡이며 바뀌지 않는다',new Set(run(40,i=>[m('가 우두머리',400+(i%2)*.3,300),m('나 우두머리',400.15,300)]).slice(2).map(o=>o.join())).size===1);
 ok('가까운 우두머리가 쓰러지면 다음 이름이 나온다',run(12,i=>[{...m('가 우두머리',400,300),hp:i<4?5:0},m('나 우두머리',420,300)]).at(-1).join()==='나 우두머리');}
// ③ 피해 숫자
{const w={window:{},document:{},localStorage:{getItem:()=>null,setItem(){}},settings:{},matchMedia:()=>({matches:false})};w.window=w;vm.runInNewContext(rd('client-source/hit-number-r1693.js'),w);const H=w.__STORYWORLD_HIT_NUMBER_R1693__,at=(n,aside,text='치명 984')=>H.look({kind:'crit',n,heavy:false,text,aside},.2,1);
 for(const [hero,x,sign] of [[400,500,1],[600,500,-1],[500,500,1]])ok('보스 숫자는 영웅 반대편으로('+hero+')',Math.sign(H.asideFor(120,hero,x))===sign);
 ok('비키는 폭은 키에 비례하되 너무 가깝거나 멀지 않다',H.asideFor(10,0,5)===34&&H.asideFor(200,0,5)===84&&H.asideFor(9999,0,5)===150);
 for(const a of [50,-50]){const l=at(0,a),half=5*l.size*.3;ok('숫자 전체가 몸 가운데를 비킨다('+a+')',a>0?l.x-half>=34:l.x+half<=-34,l);}
 ok('번갈아 두 줄로 뜬다',Math.abs(at(1,50).y-at(2,50).y)>at(1,50).size,[at(1,50),at(2,50)]);
 ok('보통 적의 숫자 자리는 예전 그대로',Math.abs(at(0,0).x)<=16&&at(0,0).y>=-9.01&&at(0,0).size===33,at(0,0));}
// ④ 지도 그림
{const dir=path.join(R,'runtime-text/assets/r4180/map'),have=new Set(fs.readdirSync(dir).map(f=>f.replace('.webp',''))),I=JSON.parse(rd('runtime-text/assets/r4180/index.json'));const html=rd('runtime-text/index.html');
 ok('지도 그림마다 원본과 해시가 적혀 있다',I.files.length===have.size&&I.files.every(f=>f.sha256===crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f.path))).digest('hex')));
 const Z='hub,dist00,dist01,dist02,dist03,dist04,dist05,dist06,ep1a08,ep1a09,ep1a09b,ep1a10,ep1a11,dreamRest,ep1b01,ep1b02,ep1b03,ep1b04,ep1b05,ep1b06,ep1b06b,ep1b07,ep1b08,ep1b09,restEp1b,u201,u202,u204,u205,u206,u203,restU2,last304,last305,last301,last302,last303,restLast3,kair01,kair04,kair05,kair06,kair07,kair08,kair09,kair10,kair02,kair03,restKairo,hando01,hando02,hando03,restHando,murder01,murder02,murder04,murder03,cult01,cult02,cult05,cult06,cult03,cult04,village'.split(',');ok('이야기 지역 64곳(게임의 regionById 그대로) 모두 그림이 있다',Z.length===64&&have.size===64&&Z.every(z=>have.has(z)),Z.filter(z=>!have.has(z)));
 ok('지도 창은 작은 그림을 쓴다',html.includes(`<img src="./assets/r4180/map/'+r.id+'.webp"`));
 ok('발밑 숫자(R90 이 그림)와 상태 글 두 곳은 새 화면이 켜졌을 때만 쉰다',(html.match(/__STORYWORLD_COMBAT_VIEW_R4180__\?\.on\(\)/g)||[]).length===2&&/if\(window\.__STORYWORLD_COMBAT_VIEW_R4180__\?\.on\(\)\)observation=\{\.\.\.observation,numbers:false\}/.test(rd('client-source/visual-r90.js')));
 const a=html.indexOf('ui-one-shape-r3570.js"'),b=html.indexOf('combat-view-r4180.js"');ok('스크립트가 버튼 통일(R3570) 뒤에 실린다',a>0&&b>a);}
// ⑤ 글
{const g=rd('client-source/gear-r1032.js'),shown=g.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(l=>l.replace(/src:'[^']*'/g,'').replace(/\/\/.*$/,'')).join('\n')/* 주석과 src 칸은 창에 나오지 않는다 */;ok('장비 창 글에 개발용 표시·수식이 없다',!/from:'[^']*(정본|ep1a|last30|자료)/.test(shown)&&!/n²|n단계|× n/.test(shown),shown.match(/.{0,30}(n²|n단계|정본).{0,20}/g));
 ok('컷신 자막이 명조',!/Gowun Batang/.test(rd('client-source/lineart-cine-r880.js')));}
ok('몸통 전체를 훑는 :has 규칙을 쓰지 않는다',!/body[^`{},]*:has\(/.test(S));
for(const f of ['combat-view-r4180.js','hit-number-r1693.js','gear-r1032.js','lineart-cine-r880.js'])ok('배포본과 원본이 같다: '+f,rd('client-source/'+f)===rd('runtime-text/'+f));
console.log(`R4180 cpu: ${good}/${good+bad} 통과`);process.exit(bad?1:0);
