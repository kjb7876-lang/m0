// R1815 브라우저 검사(헤드리스 Chromium + SwiftShader, 그래픽·실기기 검증 아님): 빌드한 게임에서 환도·슬레이어·EGO 기본 공격이 닿는 거리와 스킬 거리.
//  실행: 정적 서버(http://127.0.0.1:4410/m0/ → 빌드 site) 뒤 `node r96/qa/r1815/r1815-browser.mjs hwando` (slayer·ego 도, 영웅마다 약 1분)
import {chromium,boot,go} from '../r444/lib.mjs';
const h=process.argv[2]||'hwando',KO={hwando:'환도',slayer:'슬레이어',ego:'EGO'}[h];let bad=0;const ok=(n,c,d)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+KO+': '+n+(c?'':' :: '+JSON.stringify(d).slice(0,400)));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const OFF=process.env.OFF==='1';/* 고치기 전 동작과 견줄 때 */const {p}=await boot(b,{vp:{width:320,height:200},init:OFF?{'storyworld.r1815.meleeReach':'off'}:null});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await go(p,'last302');
await p.evaluate(async h=>{const base=h==='ego'?'hwando':h;try{await ensureImages(heroPaths(base));}catch(_){}player.personaHeroR1113=false;player.egoSovereignR1046=h==='ego';player.hero=base;player.level=60;{const st=window.__STORYWORLD_PROGRESSION_R62__.state(player);for(const q of 'QWER')st.ranks['skill'+q+'R663']=1;}/* 새 캐릭터는 스킬이 잠겨 있다 */player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},h);
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();if(!(i.shown&&i.hero===h))try{draw();tick(1/60);}catch(_){}return i.shown&&i.hero===h;},h,{timeout:60000,polling:150});
const r=await p.evaluate(h=>{window.requestAnimationFrame=()=>0;const rnd=Math.random;Math.random=()=>.999;/* 확률 패시브(스킬)는 끈 채 기본 공격만 본다 */
 const pool=room.enemies.filter(x=>x.hp>0&&!x.boss&&!x.midboss),[e,n]=pool,rest=room.enemies.filter(x=>x!==e&&x!==n),b0=blocked,c0=clearLine;room.enemies=[e,n];blocked=()=>false;clearLine=()=>true;const px=player.x,py=player.y,dys=window.__STORYWORLD_DYS_RANGED_R1210__;dys.set(false);/* 원거리 몹은 다가서면 스스로 물러나 겨눈다(한 번에 0.15칸) → 세워 둔 적이 칼 밖으로 나가 버리므로 재는 동안만 끈다 */
 const pin=(q,d,a)=>{q.speed=0;q.damage=0;q.attack=null;q.hp=q.maxHp=1e9;q.x=px+Math.cos(a)*d;q.y=py+Math.sin(a)*d;};
 const calm=(d,a,near,skill)=>{if(modal)closePanel(true);player.x=px;player.y=py;player.moving=false;route.length=0;auto=false;guide=false;player.guard=false;if(!skill)player.skillAnim=player.ultimateAnim=player.dashAnim=0;player.hp=99999;pin(e,d,a);if(near)pin(n,1.2,a);else{pin(n,60,a);}};
 const ego=h==='ego'/* EGO 의 협주탄(공격력 .7배 이하)은 스킬 탄이라 멀리 맞는다 → 칼 피해만 센다 */,hits=[],h0=hitEnemy;hitEnemy=function(x,...z){const q=x.hp,o=h0.call(this,x,...z);if(x.hp<q&&(!ego||z[0]>=.9*attackPower()))hits.push([x===e?'e':'n',+Math.hypot(x.x-player.x,x.y-player.y).toFixed(2)]);return o;};
 let seat='';const settle=(d,a,near)=>{const q=[d,a,near].join();if(q===seat)return;seat=q;for(let i=0;i<30;i++){calm(d,a,near);tick(1/60);}};/* 적을 옮긴 직후 몇 틱은 자리 지킴 장치가 옛 자리로 되돌린다 → 새 자리에 선 뒤에 친다 */
 let drift=0;/* 세워 둔 적이 맞기 전까지 정말 그 거리에 있었는가(앞 박자에 밀린 .02~.06칸이 가라앉는 처음 다섯 장은 뺀다) */const swing=(d,a,near,k)=>{settle(d,a,near);calm(d,a,near);player.attackCD=0;target=null;player.combo=k+11;projectiles.length=0;hits.length=0;basicAttack(true);let hurt=e.hp<1e9;for(let i=0;i<20;i++){calm(d,a,near);tick(1/60);hurt||=e.hp<1e9;if(!hurt&&i>4)drift=Math.max(drift,Math.abs(Math.hypot(e.x-player.x,e.y-player.y)-d));}return [hits.filter(q=>q[0]==='e').length,hits.filter(q=>q[0]==='n').length];};
 const out={range:HEROES[player.hero].range,rad:e.radius,near:[],far:[],pair:[]};
 for(let i=0;i<180;i++){calm(1.2,-Math.PI/4,true);tick(1/60);}/* 숨어 있던 몹이 다 모습을 드러낼 때까지(그동안은 원래 안 맞는다) */
 for(const a of [-Math.PI/4,Math.PI/4]){for(const d of [1,1.6,2.1])for(let k=0;k<4;k++)out.near.push([d,k,...swing(d,a,false,k)]);for(const d of [2.35,2.8,3.2,3.5])for(let k=0;k<4;k++)out.far.push([d,k,...swing(d,a,false,k)]);for(const d of [2.6,3.2])for(let k=0;k<4;k++)out.pair.push([d,k,...swing(d,a,true,k)]);}
 // 많이 키운 영웅: '영웅 공격·스킬 기본 광역'(R118, 맞은 적 둘레)이 넓어진다. 칼을 휘둘러 번진 피해도 칼이 닿는 적까지만
 {const u0=player.upgrades;player.upgrades={...(u0||{}),r1815Qa:20};const S=window.__STORYWORLD_COMBAT_R118__;out.grown=[];out.splashR=+S.splashShape('basic').radius.toFixed(2);// 번진 피해는 안쪽 함수가 바로 주므로 적의 체력으로 잰다. 탄(EGO 협주탄 등)은 스킬이라 지운다
  const hurtBy=(d,a,k)=>{settle(d,a,true);calm(d,a,true);player.attackCD=0;target=null;player.combo=k+11;let E=0,N=0;for(const q of [e,n])q.r118SplashAt=-9;const look=()=>{E+=e.hp<1e9;N+=n.hp<1e9;e.hp=n.hp=1e9;projectiles.length=0;};basicAttack(true);look();for(let i=0;i<20;i++){calm(d,a,true);tick(1/60);look();}return [E,N];};
  for(const a of [-Math.PI/4,Math.PI/4])for(let k=0;k<4;k++)for(const d of [1.9,2.35,3.2])out.grown.push([d,k,...hurtBy(d,a,k)]);
  // 같은 자리에서 스킬 피해가 번지는 것은 그대로
  calm(2.35,-Math.PI/4,true);e.r118SplashAt=-9;player.skillAnim=.3;hitEnemy(n,100,{friendly:true,attackKind9:'skill'});out.skillSplash=+(e.hp<1e9);player.skillAnim=0;player.upgrades=u0;}
 // 스킬(Q)은 멀리
 calm(4,-Math.PI/4,false);hits.length=0;player.specialCD=0;target=e.id;special();for(let i=0;i<90;i++){calm(4,-Math.PI/4,false,true);tick(1/60);}out.q=hits.length;
 hitEnemy=h0;blocked=b0;clearLine=c0;out.drift=+drift.toFixed(3);dys.set(true);
 // 실제 싸움: 자동 길잡이로 지역 몹과 40초(게임 시간). 기본 공격이 이어지고 적이 죽는가
 for(const q of [e,n]){q.hp=q.maxHp=300;q.speed=1.6;q.x=px+5;q.y=py-4;}room.enemies=[e,n,...rest];player.x=px;player.y=py;player.attackCD=0;player.specialCD=0;const k0=room.enemies.filter(x=>x.hp>0).length,co0=player.combo;
 auto=true;guide=true;const t0=time;for(let i=0;i<2400&&time-t0<40;i++){if(modal)closePanel(true);player.hp=99999;tick(1/60);}
 out.fight={swings:player.combo-co0,killed:k0-room.enemies.filter(x=>x.hp>0).length,alive:room.enemies.filter(x=>x.hp>0).length,sec:+(time-t0).toFixed(1)};auto=guide=false;Math.random=rnd;return out;},h);
ok('세워 둔 적이 맞기 전까지 그 거리에 서 있었다(검사 자신 확인)',r.drift<.03,r.drift);ok('가까운 적(1~2.1칸)은 네 박자 모두 맞는다',r.near.every(q=>q[2]>0),r.near.filter(q=>!(q[2]>0)));
ok('먼 적(2.35~3.5칸)은 네 박자 모두 안 맞는다',r.far.every(q=>q[2]===0),r.far.filter(q=>q[2]));
ok('가까운 적을 치는 동안 2.6·3.2칸 적은 안 맞는다',r.pair.every(q=>q[2]===0&&q[3]>0),r.pair);
ok('많이 키워도 칼이 안 닿는 2.35·3.2칸 적에게 기본 공격이 번지지 않는다(광역 반경 '+r.splashR+')',r.grown.every(q=>q[0]>2.3?q[2]===0&&q[3]>0:q[2]>0),r.grown);ok('스킬 피해는 예전처럼 둘레로 번진다',r.skillSplash>0,r.skillSplash);
ok('스킬 Q 는 4칸에서도 맞는다',r.q>0,r.q);ok('자동 싸움이 이어진다',r.fight.swings>=6&&r.fight.killed>=8,r.fight);
ok('페이지 오류 없음',errs.length===0,errs);console.log(JSON.stringify({range:r.range,rad:r.rad,drift:r.drift,q:r.q,fight:r.fight}));
await b.close();process.exit(bad?1:0);
