// R3453: 모든 몹은 3D 로 나온다(사용자 2026-12-30 "모든몹은 고품질 3d화해서 나와야해"). 게임 전체를 띄워 방을 실제로 짓고, 몹마다 3D 표가 있는지 본다.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');const {createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
(async()=>{const h=createHarness({timeoutMs:120000});await h.boot();const run=s=>JSON.parse(h.run(`JSON.stringify((()=>{${s}})())`));
 // ── 1. 이름 앞말은 한 번만: 같은 방에 개명이 두 번 지나가도(브라우저에서 방을 넘겨받을 때) '기계화 기계화 …' 가 되지 않는다
 const A=run(`const A=window.__STORYWORLD_APPROVED_MOBS_R380__,o={};for(const z of ['u204','u206','ep1b03','ep1b09','u201','dist02'])o[z]=(()=>{const r=makeRoom(z,'STORY'),a=r.enemies.map(e=>e.name);
  for(const e of r.enemies){delete e.r381Renamed;}A.relocate(r,z,'STORY');return [a,r.enemies.map(e=>e.name),r.enemies.map(e=>e.r373Name||'')];})();return o;`);
 for(const [z,[a,b,s]] of Object.entries(A)){ok(a.length>10,z+' 방');ok(JSON.stringify(a)===JSON.stringify(b),`${z} 두 번 지나가도 이름 그대로: ${b.find((x,i)=>x!==a[i])}`);ok(![...a,...b,...s].some(x=>/기계화 기계화/.test(x)),z+' 겹친 앞말 없음');}
 // 경계: 아직 바뀌지 않은 이름은 그대로 한 번 바뀐다(우두머리·번호 꼬리 유지)
 const B=run(`const A=window.__STORYWORLD_APPROVED_MOBS_R380__,r=makeRoom('u204','STORY'),e=r.enemies[0];const f=n=>{e.name=n;delete e.r381Renamed;A.relocate(r,'u204','STORY');return e.name;};return ['첫 기억 청람잔영 우두머리','기억 공백 망령 3','중간보스 · 문턱 관측거미','기계화 문턱 관측거미 증원'].map(f);`);
 ok(JSON.stringify(B)===JSON.stringify(['기계화 첫 기억 청람잔영 우두머리','기계화 기억 공백 망령 3','중간보스 · 기계화 문턱 관측거미','기계화 문턱 관측거미 증원']),'첫 개명 '+B);
 // ── 2. 한 화면의 3D 상한: 이야기·사몽도 무한생존만큼(60). 넘치는 몹이 2D 로 섞이지 않는다
 const src=fs.readFileSync(path.join(R,'client-source/mob-3d-hf-r1410.js'),'utf8'),m=/MAX_LIVE=(\d+)/.exec(src);ok(m&&+m[1]>=60,'이야기 3D 상한 '+(m&&m[1]));
 /* 휴대폰은 느린 기기 값을 재기 전까지 예전 상한(16) 그대로. 무한생존은 예전부터 liveCap 이 60 으로 올린다 */{const g=src.match(/const liveMax=.*;/);ok(g,'기기별 상한');if(g){const f=coarse=>new Function('window','MAX_LIVE',g[0]+'return liveMax();')({matchMedia:q=>({matches:coarse&&/coarse/.test(q)})},60);ok(f(false)===60,'PC 60');ok(f(true)===16,'휴대폰 16');ok(new Function('window','MAX_LIVE',g[0]+'return liveMax();')({},60)===60,'matchMedia 가 없으면 PC 로 봄');ok(/liveCap\?\.\(liveMax\(\)\)\?\?liveMax\(\)/.test(src),'상한을 쓰는 자리');}}
 // ── 3. 무한생존의 '보물을 진 …' 우두머리(survival-wings-r1430)도 제 몹의 3D: 이름으로 모델을 고르는 파일마다 앞말을 뗀다
 const D=path.join(R,'client-source');let F=0;
 for(const f of fs.readdirSync(D).filter(f=>/^mob-3d-.*\.js$/.test(f))){const t=fs.readFileSync(path.join(D,f),'utf8');
  for(const k of ['baseName','exactName','fullName']){const q=new RegExp('\\b'+k+'=(n=>.+?\\.trim\\(\\))').exec(t);if(!q)continue;F++;
   const full=(/\bfullName=(n=>.+?\.trim\(\))/.exec(t)||[])[1],g=new Function((full&&k!=='fullName'?'const fullName='+full+';':'')+'return '+q[1])();
   for(const n of ['진흙등 거미','뿌리 추적자 우두머리','시체경호체 증원'])ok(g('보물을 진 '+n)===g(n),`${f} ${k} '보물을 진 ${n}' → ${g('보물을 진 '+n)}`);
   ok(g('출현 둥지 · 보물을 진 진흙등 거미')===g('진흙등 거미'),`${f} ${k} 둥지 앞말과 함께`);
   ok(g('보물을 지키는 자')==='보물을 지키는 자'&&g('보물을 진')==='보물을 진',`${f} ${k} 비슷한 이름은 그대로`);}}
 ok(F>=12,'이름 고르는 자리 '+F);
 // ── 4. 몸 그림 이름에 shadow 가 든 둥지(은빛 없는 그림자)도 몸으로 본다. 진짜 바닥 그림자·이펙트는 그대로 거른다
 {const q=/const NOT_BODY=.*;/.exec(src)[0],d=/const MOB_DIR=.*;/.exec(src)[0],b=/const isBody=.*;/.exec(src)[0],f=new Function(q+d+b+'return isBody;')(),im=x=>f({kind:'image',sourcePath:x});
  ok(im('assets/generated-v3123/silverless_shadow.webp:38,25,340,368'),'둥지 몸 그림');ok(im('assets/r1395/063-ep1b03-long-snake-shadow/walk_side6.webp'),'폴더 이름의 shadow');
  for(const x of ['assets/fx/shadow.webp','assets/r1/ground_shadow.webp','assets/r163/pixelfx/hit-flash.webp','assets/a/mob_blood.webp'])ok(!im(x),'몸이 아님 '+x);}
 console.log(bad?`R3453 FAIL ${bad}/${n}`:`R3453 PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
