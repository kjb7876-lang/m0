// R2181 맘몬 지역(ep1b06 맘몬의 금고·ep1b06b 눈보라 속의 소년)에 남아 있던 '손대지 않음'을 전투·연출 여섯 파일에서 풀었는지.
//  사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게". 화면(GPU) 검증은 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
const Z2=['ep1b06','ep1b06b'];
/* ① 싸움 박자: 두 지역의 보스와 중간보스가 정본 문장을 띄운다 */
{const nodes=[],g={localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),performance:{now:()=>0},console,document:{createElement:()=>{const n={style:{},setAttribute(){},isConnected:true,textContent:''};nodes.push(n);return n;},body:{appendChild(){}}}};
 g.window=g;vm.createContext(g);vm.runInContext(C('story-canon-r106-data.js'),g);vm.runInContext('var time=0,started=true,loading=false,modal=null,storyScene=null,layer="STORY",player={x:6,y:5,hp:10},room=null;function tick(){}',g);vm.runInContext(C('battle-beats-r450.js'),g);
 const B=g.__STORYWORLD_BATTLE_BEATS_R450__,rows=B.resolveAll().filter(r=>Z2.includes(r.zone)),canon=g.__STORYWORLD_STORY_CANON_R106__.zones;
 const has=(z,id)=>B.BEATS.filter(b=>b[0]===z&&b[1]===id).map(b=>b[2]);
 ok('금고의 맘몬: 마주침·광폭화·쓰러짐(절반은 R2182 몫)',['engage','enrage','dead'].every(k=>has('ep1b06','b06-boss').includes(k)),has('ep1b06','b06-boss'));
 ok('눈보라의 맘몬: 절반(마주침·광폭화·쓰러짐은 R2182 몫)',['half'].every(k=>has('ep1b06b','b06b-boss').includes(k)),has('ep1b06b','b06b-boss'));
 ok('두 중간보스도 마주치는 문장이 있다',has('ep1b06','mb-ep1b06').includes('engage')&&has('ep1b06b','mb-ep1b06b').includes('engage'));
 ok('모두 그 지역 정본에 글자 그대로 있는 문장이다',rows.length>=6&&rows.every(r=>r.text&&canon[r.zone].blocks.some(b=>b.paras.some(p=>p.replace(/\s*\n\s*/g,' ').includes(r.text)))),rows);
 ok('적 하나의 순간 하나에 문장이 한 줄만 있다(둘이면 뒤의 줄이 조용히 사라진다)',(()=>{const k=B.BEATS.filter(b=>Z2.includes(b[0])).map(b=>b.slice(0,3).join('|'));return new Set(k).size===k.length;})());
 {const src=C('boss-gimmick-data-r1640.js'),line=Z2.map(z=>new RegExp(`\\n ${z}:row\\(.*`).exec(src)?.[0]||''),used=line.flatMap(l=>[...l.matchAll(/'([^']{6,})'/g)].map(m=>m[1])).filter(t=>canon.ep1b06.blocks.concat(canon.ep1b06b.blocks).some(b=>b.paras.some(p=>p.replace(/\s*\n\s*/g,' ').includes(t))));ok('보스 기믹(R1640)이 같은 싸움에서 띄우는 문장과 겹치지 않는다',used.length>=6&&!rows.some(r=>used.some(t=>r.text.includes(t))),[used.length,rows.filter(r=>used.some(t=>r.text.includes(t)))]);}
 ok('같은 문장을 두 번 쓰지 않는다',new Set(rows.map(r=>r.text)).size===rows.length);
 ok('화면 한 줄로 읽을 만한 길이다(120자 이하)',rows.every(r=>r.text.length<=120),rows.map(r=>r.text.length));
 const fight=(z,id,boss)=>{nodes.length=0;vm.runInContext(`room={id:'${z}',engaged:true,enemies:[{nativeId:'${id}',boss:${boss},midboss:${!boss},hp:100,maxHp:100,x:5,y:5,spawnState:'active'}]};for(let i=0;i<4;i++){time+=.1;tick();}`,g);const el=g.document;return B.inspect().stats.shown;};
 const n0=B.inspect().stats.shown;const a=fight('ep1b06','b06-boss',true);vm.runInContext('time+=30;for(let i=0;i<4;i++){time+=.1;tick();}',g);const b=fight('ep1b06b','mb-ep1b06b',false);ok('싸움이 시작되면 실제로 한 줄이 뜬다',a===n0+1&&b===a+1,[n0,a,b]);}
/* ② 집결 물결 */
{const g={localStorage:{getItem:()=>null,setItem(){}},console,performance:{now:()=>0}};g.window=g;vm.createContext(g);vm.runInContext('var time=0,room=null,player={x:16,y:33,hp:10};function tick(){}',g);vm.runInContext(C('rally-waves-r905.js'),g);const M=g.__STORYWORLD_RALLY_WAVES_R905__;
 const mobs=(z,n,c)=>Array.from({length:n},(_,i)=>({id:z+':'+i,nativeId:'k'+i%3,x:6+(i%8)*2.6,y:28+Math.floor(i/8)*1.8,hp:100,maxHp:100,spawnState:'active',wardRouteR81:i%2+1,wardChampionR81:i>=n-c}));
 const P=(z,n=44,c=3)=>M.plan(z,mobs(z,n,c),{player:{x:16,y:33},anchor:{x:16,y:33},route:1}),p=P('ep1b06'),s=p.waves.map(w=>w.length);
 ok('금고의 집결도 나뉘어 깨어난다',s.length>=2&&s.length<=6,s);ok('적 수는 그대로다',s.reduce((a,b)=>a+b,0)===44&&new Set(p.waves.flat()).size===44,s);
 ok('이자가 붙듯 갈수록 많아진다',s.every((v,i)=>!i||v>=s[i-1])&&s[s.length-1]>s[0],s);ok('장부감시자(표식 중간보스)는 마지막에 온다',p.waves[p.waves.length-1].filter(e=>e.wardChampionR81).length===3);
 ok('손으로 정한 표에 있다(기본값이 아니다)',p.style.table===true);const key=z=>{const t=P(z).style;return[t.n,t.shape,t.order,t.champ,t.gap].join();};ok('앞뒤 지역과 물결이 다르다',new Set(['ep1b05','ep1b06','ep1b06b','ep1b07'].map(key)).size===4);
 ok('경계: 셋 이하는 나누지 않고 넷부터 나눈다',P('ep1b06',3,0).waves.length===1&&P('ep1b06',4,0).waves.length===2);}
/* ③ 등급 표시·바닥 결·맞은 적 밀림·몸 크기: 지역 이름으로 막는 줄이 없다 */
const code=f=>C(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
for(const f of ['readability-r434.js','surface-r435.js','hit-impact-r1553.js','combat-flow-r425.js','rally-waves-r905.js'])ok(`${f}: 맘몬을 건너뛰는 조건이 없다`,!/mammon|SKIP(_REGION)?=new Set\(\['ep1b06/i.test(code(f)));
ok('맞은 적은 금고에서도 밀리고, 보스·구조물·페르소나는 여전히 밀리지 않는다',(()=>{const m=/const movable=e=>([^;]*);/.exec(C('hit-impact-r1553.js'));if(!m)return false;const mv=new Function('e','major','structure','return '+m[1].replace(/&&!mammon\(\)/,'&&false'));const t=e=>!!mv(e,e=>!!e.boss,e=>!!e.prop);return t({})&&!t({boss:true})&&!t({prop:true})&&!t({persona:true});})());
const bad=checks.filter(v=>!v).length;console.log(`R2181 CPU ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
