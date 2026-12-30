// R2440 완료 조건 — 빌드된 진짜 게임으로 몹·보스가 갈팡질팡하지 않고 머리를 쓰는지 잰다. 사용자 2026-12-25 "몹들 갈팡질팡하는거 개선해줘 몹과 보스들 ai강화".
//  쓰기: node r2440-play-check.cjs [mob|calm|boss|aim …]  이름을 안 주면 넷을 나란히(프로세스 넷) 돌린다. 그림·GPU·손맛 검증은 아니다.
//  기준 옆 '고치기 전' 값은 main a070f9af 에서 같은 자로 잰 값이다.
/* R3740 끔을 게임이 켜지기 전에 적어 둔다: 켠 뒤에 끄면 첫 방이 이미 셋으로 만들어져 같은 씨앗이라도 다른 판이 된다 */
const vm=require('node:vm'),create=vm.createContext;vm.createContext=(s,...a)=>{if(s&&s.localStorage)s.localStorage.setItem('storyworld.r3740.density','{"on":false}');return create.call(vm,s,...a);};
const {spawn}=require('node:child_process'),{open:open0,play,join,line}=require('./census.cjs');
/* R3740(사용자 2026-12-30 '몹수를 반으로 줄이고 두번리젠'·'다른 스토리 지역으로 넓혀')이 분대를 셋씩 나눠 보낸다. 아래 기준은 여섯이 싸우는 판에서 잰 값이라 그것을 끈 채로 재고, 켠 판의 모양은 qa/r3740 이 본다 */
const open=open0;
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}`);};
const PARTS={
 /* 영웅이 달리는 싸움: 가장 심하게 헤매던 네 지역, 씨앗 둘 */
 async mob(){for(const seed of[7,11]){const G=await open(seed),K=[],W=[];for(const z of['dist00','dist03','u201','dist01']){K.push(await play(G,z,'kite',10));W.push(await play(G,z,'weave',10));}const k=join(K),w=join(W);console.log(`씨앗 ${seed} 달리기 ${line(k)}\n씨앗 ${seed} 달리다멈춤 ${line(w)}`);
   ok(k.revMin<=8,`달리는 영웅 앞에서 되돌아서기 분당 8 이하 (${k.revMin.toFixed(1)})`);ok(k.wastePct<=3,`제자리를 맴도는 헛걸음 3% 이하 (${k.wastePct.toFixed(1)}%)`);ok(w.revMin<=8,`달리다 멈추는 영웅 앞에서 되돌아서기 분당 8 이하 (${w.revMin.toFixed(1)})`);ok(k.atk+w.atk>=40,`그러면서도 치러 온다: 공격 40번 이상 (${k.atk+w.atk})`);ok(k.leads<=3&&w.leads<=3,`한꺼번에 나서는 수는 그대로 셋까지 (${Math.max(k.leads,w.leads)})`);}},
 /* 회귀: 서 있는 싸움과 대형이 없던 지역은 전보다 나빠지지 않는다 */
 async calm(){const G=await open(11),S=[],O=[];for(const z of['dist00','dist03','ep1b05','u201','kair07'])S.push(await play(G,z,'stand',10));for(const z of['ep1b04','ep1a09','cult04'])O.push(await play(G,z,'kite',10));const s=join(S),o=join(O);console.log('서있기',line(s),'\n다른 지역',line(o));
  ok(s.revMin<=6,`서 있는 싸움에서 되돌아서기 분당 6 이하 (${s.revMin.toFixed(1)})`);ok(s.atk>=45&&s.atk<=75,`서 있는 싸움의 공격 횟수는 고치기 전 60번의 ±25% (${s.atk})`);ok(o.revMin<=9,`다른 지역 되돌아서기 분당 9 이하 (${o.revMin.toFixed(1)})`);ok(o.wastePct<=1.5,`다른 지역 헛걸음 1.5% 이하 (${o.wastePct.toFixed(1)}%)`);},
 /* 보스: 손 닿는 데서 춤추지 않고 친다 */
 async boss(){const L=[],W=[];for(const seed of[7,11]){const G=await open(seed);for(const z of['dist01','dist03','ep1b05','dist06']){L.push(await play(G,z,'bossstand',9));W.push(await play(G,z,'bossweave',9));}}const s=join(L),w=join(W);console.log('보스 서있기',line(s),'\n보스 달리다멈춤',line(w));
  ok(s.revMin<=6,`서 있는 영웅 앞에서 보스 되돌아서기 분당 6 이하 (${s.revMin.toFixed(1)})`);ok(w.revMin<=15,`움직이는 영웅 앞에서 보스 되돌아서기 분당 15 이하 (${w.revMin.toFixed(1)})`);ok(s.away<=.3,`칠 수 있는데 도로 멀어지는 걸음 모두 더해 0.3초 이하 (${s.away.toFixed(2)}초)`);ok(s.atk+w.atk>=40,`보스 공격 40번 이상 (${s.atk+w.atk})`);},
 /* 보스 기술 고르기: 거리에 맞는 기술을 쓰고, 닿지 않는 기술을 허공에 쓰지 않으며, 골고루 쓴다. 정본 기술 목록이 있는 보스만 */
 async pick(){const G=await open(11),{run,go,step,h}=G;let miss=0,casts=0,again=0,bosses=0,poor=[],near=0,nearOk=0;for(const z of['dist01','dist06','ep1b05','ep1b04','dist03']){run('room.engaged=false');await go(z);await step(.4);
   const out=run(`(()=>{const L=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),e=L.find(e=>e.boss)||L[0];if(!e||room.id!=='${z}')return null;for(const o of room.enemies)if(o!==e){o.hp=0;o.spawnState='dead';}e.spawnState='active';e.graceUntil=0;room.engaged=true;const M=window.__STORYWORLD_CAST5__,ox=e.x,oy=e.y,rows=[];
     for(let i=0;i<28;i++){const want=[1.4,6,3,5,1.6,7][i%6];let d=0;for(let k=0;k<24&&!d;k++){const a=i*.9+k*.262,x=ox+Math.cos(a)*want,y=oy+Math.sin(a)*want;if(!blocked(x,y,.3,room)&&clearLine({x:ox,y:oy},{x,y},room)){player.x=x;player.y=y;d=want;}}if(!d)continue;e.x=ox;e.y=oy;e.storyPreparedCast150=null;const c=M.prepare(e,'ranged');if(!c||!c.picked){continue;}const p=c.picked.pattern;rows.push({i:c.picked.eligibleIndex,n:c.picked.eligible.length,shape:p.shape,anchor:p.anchor,r:+p.radius,in:+p.innerRadius||0,d});e.storyPreparedCast150=null;if(e.boss)e.beat=(+e.beat||0)+1;hazards.length=0;time+=.5;}return JSON.stringify({name:e.name,rows});})()`);if(!out)continue;const{name,rows}=JSON.parse(out);if(rows.length<10)continue;bosses++;
   const used=new Set(rows.map(r=>r.i));rows.forEach((r,k)=>{casts++;if(r.anchor==='boss'&&r.d>r.r+.4)miss++;if(k&&r.n>1&&rows[k-1].i===r.i)again++;});console.log(name,'기술',rows[0].n,'쓴 기술',used.size,rows.map(r=>r.i).join(''));if(used.size<rows[0].n-1)poor.push(name);}
  ok(bosses>=4,`정본 기술을 쓰는 보스 넷 이상을 쟀다 (${bosses})`);ok(miss===0,`영웅에게 닿지 않는 기술을 허공에 쓰지 않는다 (${casts}번 가운데 ${miss}번)`);ok(again===0,`같은 기술을 거푸 쓰지 않는다 (${again}번)`);ok(!poor.length,`가진 기술을 골고루 쓴다 ${poor.join(',')}`);}};
const pick=process.argv.slice(2);
(async()=>{if(pick.length===1){await PARTS[pick[0]]();console.log(`${pick[0]}: ${n-bad}/${n}`);process.exit(bad?1:0);}
 const names=pick.length?pick:Object.keys(PARTS),out=await Promise.all(names.map(k=>new Promise(r=>{let s='';const c=spawn(process.execPath,[__filename,k]);c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',v=>r([k,v,s]));})));
 for(const[k,,s]of out)console.log(`── ${k} ──\n${s.trim()}`);const f=out.filter(v=>v[1]).map(v=>v[0]);console.log(f.length?`실패: ${f.join(', ')}`:'R2440 모두 통과');process.exit(f.length?1:0);})().catch(e=>{console.error(e);process.exit(1);});
