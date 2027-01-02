/* R4607 무한의 탑 완전 3D 의 보스 싸움 (사용자 2027-01-01 "뒤쪽까지 각각 보스 고유 특성 서사에 맞게 새방식도 개선 적용해", "모든모드에 적용하는거알지?",
   "연출장식과이어져서 마치 촉수처럼 스킬사용하는 식으로")
   완전 3D(tower-full3d-r1487.js)는 게임 엔진을 멈추고 따로 싸워서, 본편의 새 싸움(R4093)이 닿지 않고 쉰 층의 보스가 모두 같은 네 가지만 했다.
   · 보스가 직접 내려치기·쓸기·두 번 치기·덮치기를 제 차례대로 친다. 한 벌을 다 치면 숨을 고르는 빈틈이 열리고, 그때 크게 아프다.
   · 체력 절반에서 2국면: 제 빛깔의 오라(R4480)가 타고, 차례가 길어지고 줄이 둘씩 온다. 30% 광폭화는 예전 그대로.
   · 방의 기둥에 그 보스의 줄(사슬·실·먹줄…)이 걸려 그 보스의 물건을 쥐고 있다가 영웅을 후려친다. 맞는 때는 보스의 손과 .55초 넘게 어긋난다.
     때맞춰 막으면(완벽 방어) 줄이 되튀어 보스를 친다.
   · 버릇 일곱(row.h): echo 한 번 더 오는 잔상 · hold 늦춰 치기 · bind 줄이 묶음 · pull 줄이 끌어옴 · wall 앞은 단단함 · drain 맞히면 아뭄 · leap 두 번 덮침.
   그림은 본편 무대의 시트를 그대로 쓰고, 줄과 물건 모두 그리기 한 번. 싸우는 동안 새로 만드는 것은 없다.
   끄기: localStorage 'storyworld.r4607.duel' = 'off' (예전 네 가지로) */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_DUEL_R4607__)return;
const KEY='storyworld.r4607.duel',fz=Object.freeze,TAU=Math.PI*2,D2R=Math.PI/180,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},wrap=a=>a-TAU*Math.round(a/TAU);
/* 길이는 m, 세기는 영웅 최대체력의 몫. lock = 닿기 이만큼 앞에 방향을 굳힌다 */
const MOVES=fz({
 c:fz({wind:.75,rec:.65,lock:.2,clip:'attack',len:4.6,half:.8,dmg:.12,step:.9}),
 s:fz({wind:1.05,rec:.8,lock:.25,clip:'attack',range:4.6,arc:150,dmg:.13,step:.6}),
 t:fz({wind:.85,rec:.8,lock:.2,clip:'attack',range:4.5,arc:80,dmg:.075,again:.58,step:.6}),
 x:fz({wind:1.5,rec:1.1,lock:.55,clip:'attack2',r:2,leap:7,dmg:.19})});
const RULE=fz({turn:.5,near:3.3,far:5.6,roar:1.3,open:[2.3,2.1],take:fz({shut:.62,open:1.6,front:.34,back:1}),gap:.55,
 lash:fz({first:4.5,every:[6.4,5],wind:1.15,fall:.16,lock:.28,back:.55,r:.95,tail:3,dmg:.09,step:.62,bind:.9,pull:2.4,hurt:.02}),hold:.5,echo:.52,drain:.02,parry:.9});
/* 층마다: [무대 이름, 줄, 물건, 물건 크기(m), 차례, 버릇, 빛깔을 빌릴 본편 보스, 줄이 쥐는 자리와 물건의 먼 끝(그림 칸 안 x,y,x,y)] */
const B=fz({
 'r1410:violetAngel':['mb-dist01','soul','blade',1.9,'cstx','bind','mb-dist01',[.5,.14,.5,.94]]/* 첫 층: 바닥에 꽂힌 검 다발은 흩어진 막대로 읽힌다 → 검 한 자루 */,
 'r1410:firstComradeShade':['mb-dist04','chain','sword',1.7,'ctsx','echo','mb-dist04',[.53,.12,.5,.88]],
 'r1410:twB08':['mb-dist05','chain','lock',1.3,'sctx','bind','mb-dist05',[.5,.06,.5,.95]],
 'r1410:blackPillar':['dist06-boss','dark','boulder',1.6,'scsx','pull','dist06-boss',[.5,.08,.5,.9]],
 'r1338:balrog':['dist06-boss','chain','sword',1.9,'xcsx','leap','dist06-boss',[.53,.1,.5,.9]],
 'r1410:twB11':['a11-boss','plume','mask',1.5,'stcx','echo','mb-ep1a11',[.45,.08,.47,.78]],
 'r1382:lucifer':['a11-boss','crack','sword',1.9,'cstcx','hold','a11-boss',[.53,.08,.52,.93]],
 'r1410:gate72':['mb-ep1b01','water','rock',1.6,'sxcs','wall','mb-ep1b01',[.62,.14,.55,.8]],
 'r1330:slothSentinel':['b02-boss','vinyl','bag',1.5,'sscx','hold','mb-ep1b02',[.46,.08,.5,.9]],
 'r1330:crackedEcho':['b03-boss','crack','mirror',1.6,'tcst','echo','mb-ep1b03',[.62,.1,.5,.9]],
 'r1343:leviathan':['b03-boss','snake','serpent',1.8,'csxt','bind','b03-boss',[.05,.6,.95,.45]],
 'r1330:kitchenOverseer':['b04-boss','grease','pan',1.5,'ttsx','hold','mb-ep1b04',[.93,.36,.3,.52]],
 'r1315:glutton':['b04-boss','gut','knife',1.8,'csxs','drain','b04-boss',[.1,.53,.95,.46]],
 'r1330:stageDirector':['b05-boss','cloth','lamp',1.5,'sctc','hold','mb-ep1b05',[.55,.55,.5,.1]],
 'r1322c:seoyun':['b05-boss','thread','heel',1.4,'tscx','pull','b05-boss',[.5,.12,.5,.9]],
 'r1330:ledgerWatcher':['b06-boss','string','tag',1.3,'ccsx','bind','mb-ep1b06',[.5,.22,.5,.88]],
 'r1330:mammon':['b06-boss','bills','coin',1.5,'csct','drain','b06-boss',[.5,.06,.5,.95]],
 'r1410:twB12':['b06b-boss','gale','pine',1.9,'sxts','pull','mb-ep1b06b',[.5,.3,.5,.9]],
 'r1410:twB06':['b06b-boss','seal','lantern',1.4,'tcsx','echo','b06b-boss',[.52,.25,.53,.92]],
 'r1410:flameKnight':['b07-boss','flame','char',1.5,'cxsc','hold','mb-ep1b07',[.14,.58,.88,.4]],
 'r1322c:hotelChairman':['b08-boss','signal','post',1.8,'sctx','bind','b08-boss',[.52,.3,.5,.95]],
 'r1330:corpseBodyguard':['b08-boss','blood','pillar',1.7,'tcxs','pull','mb-ep1b08',[.5,.3,.5,.95]],
 'r1410:computeCore':['b09-boss','wire','rack',1.6,'tstx','echo','mb-ep1b09',[.32,.1,.55,.85]],
 'r1410:twB13':['u201-mid','barb','shell',1.5,'cstc','echo','u201-mid',[.5,.92,.5,.05]],
 'r1410:twB14':['u202-mid','chain','grip',1.7,'sscx','wall','u202-mid',[.5,.93,.55,.1]],
 'r1322:core':['u206-mid','cable','reel',1.5,'stsx','pull','u206-mid',[.5,.06,.5,.95]],
 'r1322:gateFrame':['u203-boss','chain','plateA',1.6,'xssx','wall','u203-mid',[.5,.07,.5,.95]],
 'r1410:twB01':['l305-boss','tune','stake',1.7,'ctcx','leap','l305-boss',[.5,.9,.5,.05]],
 'r1410:fallenKnight':['l301-boss','slash','form',1.8,'csct','hold','l301-boss',[.5,.14,.5,.92]],
 'r1410:twB15':['k103-boss','sand','spade',1.7,'scxs','drain','mb-kair01-v31231',[.5,.08,.5,.95]],
 'r1410:restHarvester':['mb-kair04-v31231','sand','clock',1.5,'sscx','drain','mb-kair04-v31231',[.55,.3,.56,.92]],
 'r1410:twB02':['kair-great-01','link','scale',1.7,'csxc','wall','kair-great-01',[.48,.18,.48,.9]],
 'r1410:greatGatekeeper02':['kair-great-02','vine','lamp',1.5,'scsx','pull','kair-great-02',[.5,.1,.5,.92]],
 'r1410:greatGatekeeper04':['kair-great-04','pipe','press',1.6,'xcxs','leap','kair-great-04',[.5,.1,.5,.92]],
 'r1410:greatGatekeeper05':['kair-great-05','nerve','bulb',1.4,'tcts','echo','kair-great-05',[.06,.47,.92,.5]],
 'r1410:oblivionGravekeeper':['mb-kair09-v31231','order','stone',1.6,'cssx','bind','mb-kair09-v31231',[.66,.12,.5,.85]],
 'r1410:twB03':['kair-great-06','chain','ring',1.7,'sxsc','wall','kair-great-06',[.5,.1,.5,.92]],
 'r1410:twB04':['kair-great-03','script','shade',1.7,'tscc','hold','kair-great-03',[.47,.1,.47,.92]],
 'r1410:handoDevourer':['mb-hando01','chain','spear',1.8,'ssxc','drain','mb-hando01',[.5,.8,.5,.04]],
 'r1410:twB17':['mb-hando02','chain','stakes',1.7,'cxct','pull','mb-hando02',[.15,.28,.85,.85]],
 'r1410:handoReplica':['h103-boss','gold','armor',1.7,'ctcs','echo','mb-hando03',[.5,.3,.5,.93]],
 'r1410:twB05':['h103-boss','mare','claw',1.5,'tsxt','drain','h103-boss',[.5,.93,.5,.1]],
 'r1410:twB19':['mb-murder01','blue','signal',1.6,'scts','hold','mb-murder01',[.57,.35,.58,.93]],
 'r1410:ledgerAuditor':['mb-murder02','tape','watch',1.6,'csst','bind','mb-murder02',[.4,.16,.5,.66]],
 'r1410:twB20':['murder04-mid','bar','black',1.4,'sctx','wall','murder04-mid',[.45,.16,.5,.88]],
 'r1410:twB21':['blue-executor','road','tank',1.5,'ccxs','echo','mb-murder03',[.5,.08,.5,.85]],
 'r1410:blueExecutor':['blue-executor','link','umbrella',1.6,'cstx','hold','blue-executor',[.5,.12,.5,.9]],
 'r1410:networkChorus':['c102-boss','cable','arm',1.6,'tstc','echo','c102-boss',[.47,.1,.45,.92]],
 'r1322c:cultivationManager':['c105-mid','seam','sword',1.8,'sctx','pull','c105-mid',[.35,.14,.55,.88]],
 'r1410:execCore':['c106-mid','circuit','tower',1.7,'xsct','wall','c106-mid',[.53,.1,.52,.85]],
 'r1410:hanLian':['c103-boss','order','gate',1.7,'csxs','wall','c103-boss',[.45,.12,.5,.85]],
 'r1410:baekion':['c103-boss','nerve','harvester',1.6,'tctx','bind','c103-mid',[.53,.12,.5,.92]],
 'r1410:cultLeader':['c104-boss','will','knife',1.8,'csxtx','leap','c104-boss',[.1,.53,.95,.46]]});
let on=G(()=>localStorage.getItem(KEY),null)!=='off';const stats={mounts:0,strikes:0,hits:0,opens:0,lashes:0,lashHits:0,returned:0,turns:0,errors:0,pushed:0};let lastError=null,live=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const row=key=>{const r=B[key];return r?{scene:r[0],strand:r[1],prop:r[2],size:r[3],order:r[4],h:r[5],tone:r[6],grip:r[7]||[.5,.08,.5,.92]}:null;};
/** 무대 시트에서 줄과 물건의 자리. 이름이 비었으면 첫 줄·첫 물건 */
function art(r){const S=G(()=>Object.values(window.__STORYWORLD_BOSS_SCENES_R2951__.pure.SCENES).find(s=>s.id===r.scene),null);if(!S)return null;const K=S.K||{},C=S.C||{},a=r.strand?K[r.strand]:0,c=r.prop?C[r.prop]:0;return a==null||c==null?null:{src:S.src,row:a,cell:c};}

// ── 싸움의 머리: 그림을 모르고, 넘겨받은 손(api)으로만 움직인다 ──
function brain(r,api){
 let D=null;const ropes=[0,1,2].map(i=>({i,st:'rest',t:0,at:0,tx:0,tz:0,from:0,gold:false,k:0}));
 const fresh=b=>({b,i:0,mv:null,k:'',t:0,nth:0,tx:0,tz:0,sx:0,sz:0,open:0,opened:0,stage:b.hp<RULE.turn?1:0,turn:0,lash:RULE.lash.first,side:0,count:0,far:0,clean:0,bind:0,hx:0,hz:0,echo:null,wait:.5,strike:0,T:0,pull:0,twice:false});
 const order=()=>D.stage?r.order+(r.order.endsWith('x')?'t':'x'):r.order;
 const face=(h,b)=>Math.atan2(-(h.x-b.x),-(h.z-b.z)),inArc=(b,yaw,range,arc,h)=>{const dx=h.x-b.x,dz=h.z-b.z,d=Math.hypot(dx,dz);return d-.4<=range&&(d<1e-6||Math.abs(wrap(Math.atan2(-dx,-dz)-yaw))<=arc*D2R/2);};
 function begin(k,o={}){const b=D.b,m=MOVES[k],slow=r.h==='hold'&&!o.echo&&D.nth%2===1?RULE.hold:0;D.mv=m;D.k=k;D.nth++;D.second=false;D.twice=!!o.twice;D.t=(m.wind+slow)*(b.enr?.92:1)*(o.twice?.7:1);D.total=D.t;D.sx=b.x;D.sz=b.z;D.locked=false;b.st='wind';b.pat=k==='x'?'slam':'swing';b.t=D.t;D.strike=D.T+D.t;stats.strikes++;
  space();api.act(m.clip,D.t,k,m)/* R4620 공격 글자까지: 몸이 본편의 네 공격으로 친다 */;if(k!=='x')api.ring({follow:true,size:3.6*b.scale,t:D.t});}
 /* 줄이 닿을 때를 보스의 손과 떼어 놓는다: 아직 굳지 않은 줄만 늦춘다 */
 function space(){const T=[D.strike];if(D.k==='t')T.push(D.strike+MOVES.t.again);if(r.h==='echo')T.push(D.strike+RULE.echo);const wait=[];for(const q of ropes)if(q.st==='wind'){if(q.at-D.T<=RULE.lash.lock)T.push(q.at);else wait.push(q);}
  wait.sort((p,q)=>p.at-q.at||p.i-q.i);for(const q of wait){for(let n=0;n<9;n++){const t=T.find(t=>Math.abs(q.at-t)<RULE.gap-1e-6);if(t===undefined)break;q.at=t+RULE.gap;stats.pushed++;}T.push(q.at);}}
 const foe=()=>api.hero();
 function hit(frac,how){const b=D.b;D.parry=false;const ok=api.hurt(frac);if(ok){stats.hits++;D.clean=0;if(r.h==='drain'){b.hp=Math.min(1,b.hp+RULE.drain);api.fx('heal');}}else if(!D.parry)D.clean++;return ok?how||true:false;}
 function land(){const b=D.b,h=foe(),m=D.mv,k=D.k,yaw=b.yaw;api.land(k,D.second);let got=false;
  if(k==='c'){const u={x:-Math.sin(yaw),z:-Math.cos(yaw)},dx=h.x-b.x,dz=h.z-b.z,f=dx*u.x+dz*u.z,s=Math.abs(dx*u.z-dz*u.x);got=f>-.6&&f<m.len*b.scale&&s<m.half+.4;}
  else if(k==='x')got=Math.hypot(h.x-b.x,h.z-b.z)<=m.r+.4;else got=inArc(b,yaw,m.range*b.scale,m.arc,h);
  if(got)hit(m.dmg);else D.clean++;
  if(r.h==='echo'&&!D.second)D.echo={t:RULE.echo,x:b.x,z:b.z,yaw,k,dmg:m.dmg*.6};
  return got;}
 function ghost(){const q=D.echo,h=foe(),m=MOVES[q.k],b={x:q.x,z:q.z};D.echo=null;api.land(q.k,true,q);let got;if(q.k==='c'){const u={x:-Math.sin(q.yaw),z:-Math.cos(q.yaw)},dx=h.x-q.x,dz=h.z-q.z,f=dx*u.x+dz*u.z;got=f>-.6&&f<m.len&&Math.abs(dx*u.z-dz*u.x)<m.half+.4;}else if(q.k==='x')got=Math.hypot(h.x-q.x,h.z-q.z)<=m.r+.4;else got=inArc(b,q.yaw,m.range,m.arc,h);if(got)hit(q.dmg);}
 function open(sec,why){const b=D.b;D.open=D.T+sec;D.opened=sec;D.mv=null;D.echo=null;D.clean=0;D.i=0;b.st='rec';b.t=sec;stats.opens++;api.open(sec,why);}
 function lashes(dt){const L=RULE.lash,h=foe(),b=D.b;if(!h.dead&&D.turn<=0&&D.T>=D.open&&(D.lash-=dt)<=0){const n=D.stage?(b.enr?3:2):1;D.lash=L.every[D.stage]+n*L.step;const near=api.posts().map((p,i)=>[Math.hypot(p.x-h.x,p.z-h.z)+(api.seen&&!api.seen(p)?99:0)/* 화면에 보이는 기둥부터: 등 뒤에서 몰래 오지 않는다 */,i]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
   for(let i=0;i<n;i++){const q=ropes[i];if(q.st!=='rest')continue;q.st='wind';q.t=0;q.at=D.T+L.wind+i*L.step;q.from=near[i<2?(D.side+i)%Math.min(2,near.length):i%near.length];q.gold=false;stats.lashes++;}D.side^=1;space();api.sfx('lash');}
  for(const q of ropes){q.t+=dt;if(q.st==='wind'){const left=q.at-D.T;if(left>L.lock||!q.set){if(left>L.lock){q.tx=h.x;q.tz=h.z;q.set=false;}else q.set=true;}
     if(left<=0){q.st='back';q.t=0;const p=api.posts()[q.from]||{x:0,z:0},dx=q.tx-p.x,dz=q.tz-p.z,l=Math.hypot(dx,dz)||1,f=clamp(((h.x-q.tx)*dx+(h.z-q.tz)*dz)/l,-L.tail,.6),cx=q.tx+dx/l*f,cz=q.tz+dz/l*f;api.whip(q);
      if(!h.dead&&Math.hypot(h.x-cx,h.z-cz)<L.r+.4){D.parry=false;if(hit(L.dmg)){stats.lashHits++;if(r.h==='bind'){D.bind=D.T+L.bind;D.hx=h.x;D.hz=h.z;api.fx('bind');}else if(r.h==='pull')D.pull=.35;}else if(D.parry){q.gold=true;stats.returned++;api.back(q,L.hurt);if(D.T>=D.open)open(RULE.parry+.5,'returned');}}}}
   else if(q.st==='back'&&q.t>=(q.gold?.8:L.back)){q.st='rest';q.t=0;q.gold=false;}}}
 function step(dt){const b=api.boss(),h=foe();if(!b||b.dead)return false;if(b.st==='intro')return false;if(!D||D.b!==b)D=fresh(b);if(h.dead){b.st='chase';return false;}
  /* 검사가 옛 동작을 직접 시키면 옛 길로 */if(b.st==='wind'&&!D.mv)return false;
  D.T+=dt;/* 묶인 영웅은 걷지 못하고, 구르면 풀린다 */
  if(D.bind>D.T){if(h.dash)D.bind=0;else{h.x=D.hx;h.z=D.hz;}}
  if(D.pull>0){const d=Math.hypot(h.x-b.x,h.z-b.z);if(h.dash||d<2.4)D.pull=0;else{const k=Math.min(d-2.3,RULE.lash.pull/.35*dt);api.drag((b.x-h.x)/d*k,(b.z-h.z)/d*k);D.pull-=dt;if(D.pull<=0&&!D.mv&&D.T>=D.open)begin('c');}}
  if(!D.stage&&b.hp<RULE.turn){D.stage=1;D.turn=RULE.roar;D.mv=null;D.echo=null;D.i=0;D.open=0;b.st='rec';b.t=RULE.roar;stats.turns++;api.turn(RULE.roar);}
  lashes(dt);if(D.echo&&(D.echo.t-=dt)<=0)ghost();
  const dx=h.x-b.x,dz=h.z-b.z,dist=Math.hypot(dx,dz)||1e-6,to=face(h,b);
  if(D.turn>0){D.turn-=dt;b.yaw=api.aim(b.yaw,to,2*dt);b.t=D.turn;if(D.turn<=0){b.st='chase';D.wait=.25;D.lash=Math.min(D.lash,1);}return true;}
  if(D.T<D.open){b.st='rec';b.t=D.open-D.T;return true;}
  if(D.mv){const m=D.mv;
   if(b.st==='wind'){D.t-=dt;b.t=Math.max(0,D.t);
    if(D.k==='x'){if(D.t>m.lock){b.yaw=api.aim(b.yaw,to,3*dt);const l=Math.min(Math.max(0,dist-.15),m.leap);D.tx=b.x+dx/dist*l;D.tz=b.z+dz/dist*l;D.sx=b.x;D.sz=b.z;}else{if(!D.locked){D.locked=true;api.ring({x:D.tx,z:D.tz,size:m.r*2,t:m.lock});}const k=ease(clamp(1-D.t/m.lock));api.move(D.sx+(D.tx-D.sx)*k-b.x,D.sz+(D.tz-D.sz)*k-b.z);}}
    else if(D.t>m.lock)b.yaw=api.aim(b.yaw,to,2.6*dt);else if(dist>2.2){const k=Math.min(dist-2.2,m.step/m.lock*dt);api.move(-Math.sin(b.yaw)*k,-Math.cos(b.yaw)*k);}
    if(D.t<=0){land();if(!D.mv)return true;if(D.k==='t'&&!D.second){D.second=true;D.t=m.again;b.t=D.t;D.strike=D.T+D.t;stats.strikes++;api.act('attack2',D.t,'t2',m);return true;}
     if(D.k==='x'&&r.h==='leap'&&!D.twice){D.mv=null;begin('x',{twice:true});return true;}b.st='rec';D.t=m.rec*(b.enr?.8:D.stage?.88:1);if(D.echo)D.t=Math.max(D.t,RULE.echo+.25);b.t=D.t;}}
   else{D.t-=dt;b.t=Math.max(0,D.t);if(D.t<=0){D.mv=null;b.st='chase';if(D.i>=order().length){open(RULE.open[D.stage],'set');return true;}D.wait=.12;}}
   return true;}
  /* 다가서기: 걸음은 예전 그대로(false 를 주면 탑의 걸음이 돈다) */
  D.wait-=dt;D.far=dist>RULE.far?D.far+dt:0;if(D.wait<=0&&b.flinch<=0&&h&&!h.dead){const k=order()[D.i%order().length];if(dist<=RULE.near+.35||k==='x'&&dist<MOVES.x.leap){D.i++;begin(k);return true;}if(D.far>1.1){D.far=0;begin('x');return true;}}
  b.think=1;/* 옛 고르기는 쉰다 */return false;}
 /** 빈틈이 열려 있나 */
 const soft=()=>!!D&&D.T<D.open;
 /** 영웅이 준 피해에 곱할 몫 */
 function take(){if(!D)return 1;const q=RULE.take;if(D.T<D.open)return q.open;if(r.h==='wall'){const h=foe(),b=D.b,off=Math.abs(wrap(face(h,b)-b.yaw));return off>100*D2R?q.back:q.front;}return q.shut;}
 /** 완벽 방어 */
 function parried(){if(!D)return;D.parry=true;if(D.mv&&D.b.st==='wind'&&D.t<=0)open(RULE.parry,'parry');}
 return {step,take,soft,parried,reset(){D=null;for(const q of ropes){q.st='rest';q.t=0;}},ropes,look:()=>D?{stage:D.stage,move:D.k,left:D.t,open:D.T<D.open,i:D.i,order:order(),T:D.T,strike:D.strike,bound:D.bind>D.T,echo:!!D.echo,ghost:D.echo?D.echo.t:null,turn:D.turn>0,hold:D.nth,h:r.h,tx:D.tx,tz:D.tz}:null};}

// ── 줄과 물건: 삼각형 한 묶음, 그리기 두 번(보스 뒤의 것 → 보스 → 보스 앞의 것, R4616). 보스 판은 반투명이라 깊이를 안 적으므로, 한 번에 나중에 그리면 뒤 기둥의 줄이 보스 몸 위로 나온다 ──
const BACK=.5;/* 보스보다 이만큼(m) 넘게 뒤에 있어야 뒤의 것: 보스를 때리는 물건은 앞에 보인다 */
const SEG=26,ROPES=4,COIL=26,CUFF=2;
/* 줄 하나 = 기둥을 감은 고리(COIL) + 뻗은 줄(SEG), 그 끝이 물건의 손잡이(r.grip)를 쥔다. 손잡이 위로 줄이 한 번 더 감긴다(CUFF). glow = 줄이 나오는 기둥의 불빛 */
function rig(T,scene,A,posts,r,hot=[1,.6,.35]){const NV=(COIL+1+SEG+1)*2,Q=ROPES*NV,n=Q+ROPES*(2+CUFF)*4,pos=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*4),idx=[],quad=a=>idx.push(a,a+1,a+2,a+1,a+3,a+2);
 const at=(q,k)=>Q+(q*(2+CUFF)+k)*4;/* k: 0 기둥의 불빛, 1 물건, 2.. 손잡이에 감긴 줄 */
 for(let q=0;q<ROPES;q++)quad(at(q,0));for(let q=0;q<ROPES;q++){for(let s=0;s<COIL+SEG+1;s++)if(s!==COIL)quad((q*NV/2+s)*2);quad(at(q,1));for(let k=0;k<CUFF;k++)quad(at(q,2+k));}
 const cu=(A.cell%4)/4,cv=.75-(.25+Math.floor(A.cell/4)*.25),vv=(A.row+.5)/16,v0=1-(vv-.5/16+.06/16),v1=1-(vv+.5/16-.06/16);
 for(let q=0;q<ROPES;q++){uv.set([1,-2,-1,-2,1,-4,-1,-4],at(q,0)*2);uv.set([cu+.246,cv+.246,cu+.004,cv+.246,cu+.246,cv+.004,cu+.004,cv+.004],at(q,1)*2);for(let k=0;k<CUFF;k++)uv.set([.02,v0,.1,v0,.02,v1,.1,v1],at(q,2+k)*2);}
 const g=new T.BufferGeometry();for(const[k,a,w]of[['position',pos,3],['uv',uv,2],['color',col,4]]){const t=new T.BufferAttribute(a,w);t.setUsage(T.DynamicDrawUsage);g.setAttribute(k,t);}g.setIndex(idx);
 const tex=new T.TextureLoader().load(A.src);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const cut={value:new T.Vector3(0,0,-1)},mat=side=>new T.ShaderMaterial({uniforms:{uMap:{value:tex},uHot:{value:new T.Vector3(...hot)},uCut:cut,uSide:{value:side}},vertexShader:'attribute vec4 color;uniform vec3 uCut;varying vec2 vU;varying vec4 vC;varying float vK;void main(){vU=uv;vC=color;vK=dot(position.xz,uCut.xy)-uCut.z;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D uMap;uniform vec3 uHot;uniform float uSide;varying vec2 vU;varying vec4 vC;varying float vK;void main(){if(vK*uSide<0.)discard;float cover;if(vU.y<-1.5){/* 기둥의 불빛: 더하기만 한다 */float d=length(vec2(vU.x,vU.y+3.));float k=pow(max(0.,1.-d),2.2)*vC.a;gl_FragColor=vec4(mix(uHot,vec3(1.,.2,.1),vC.r*.7),k);cover=0.;}else{vec4 t=texture2D(uMap,vec2(fract(vU.x),vU.y));if(t.a*vC.a<.03)discard;/* 붉은빛 = 위험, 금빛 = 되돌린 것: 제 빛깔 위에 얹는다 */float l=max(t.r,max(t.g,t.b));gl_FragColor=vec4(t.rgb*mix(vec3(.72),vec3(.55)+vC.rgb*.85,max(vC.r,vC.g))+vC.rgb*(.05+.5*l*l),t.a*vC.a);cover=gl_FragColor.a;}\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,cover);}',
  transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});
 const m=mat(1),m2=mat(-1),M=new T.Mesh(g,m),N=new T.Mesh(g,m2);M.name='r4607-ropes';N.name='r4607-ropes-back';M.frustumCulled=N.frustumCulled=false;M.renderOrder=.6;N.renderOrder=.4;M.add(N);scene.add(M);
 const p=[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()],a=new T.Vector3(),b=new T.Vector3(),e=new T.Vector3(),w=new T.Vector3(),last=new T.Vector3(),tip=Array.from({length:ROPES},()=>new T.Vector3()),seen=Array(ROPES).fill(false),ang=Array(ROPES).fill(null);
 const[gu,gv,hu,hv]=r.grip,gx=(gu-.5)*2,gy=(.5-gv)*2,lay=Math.atan2((.5-hv)*2-gy,(hu-.5)*2-gx);/* 그림 안에서 손잡이 → 먼 끝의 각 */
 const bez=(o,t)=>{const u=1-t,c0=u*u*u,c1=3*u*u*t,c2=3*u*t*t,c3=t*t*t;return o.set(p[0].x*c0+p[1].x*c1+p[2].x*c2+p[3].x*c3,p[0].y*c0+p[1].y*c1+p[2].y*c2+p[3].y*c3,p[0].z*c0+p[1].z*c1+p[2].z*c2+p[3].z*c3);};
 /* L = 머리의 줄 셋, 넷째는 가만히 걸린 줄 */
 function draw(cam,L,t,D,boss,fade){const H=RULE.lash,eye=cam.position,E=cam.matrixWorld.elements,RX=E[0],RY=E[1],RZ=E[2],UX=E[4],UY=E[5],UZ=E[6],bl=Math.hypot(E[8],E[10])||1;
  if(boss){const bx=E[8]/bl,bz=E[10]/bl;cut.value.set(bx,bz,boss.x*bx+boss.z*bz-BACK);}else cut.value.set(0,0,-1);N.visible=!!boss;
  for(let q=0;q<ROPES;q++){const s=L[q]||{st:'rest',i:q,t:9},post=posts[(s.st==='rest'?(seen[q]&&s.from!=null?s.from:q):s.from)%posts.length],home=t*1.1+q*1.9,out=Math.hypot(post.x,post.z)||1,ix=-post.x/out,iz=-post.z/out,fat=(post.r||.45)+.07;
   let x=post.x+ix*1.5+Math.sin(home)*.25,y=2.5+Math.sin(home*.8)*.18,z=post.z+iz*1.5+Math.cos(home)*.25,red=0,gold=0,thick=.17,quick=.12;
   if(s.st==='wind'){seen[q]=true;const left=s.at-D.T,k=clamp(1-left/H.wind),dx=s.tx-post.x,dz=s.tz-post.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;if(left>H.fall){/* 쥔 물건을 뒤로 높이 쳐든다 */const r0=mix(1.5,Math.max(1.2,d*.58),ease(k));x=post.x+nx*r0-nz*Math.sin(t*7+q)*.16;z=post.z+nz*r0+nx*Math.sin(t*7+q)*.16;y=mix(2.5,3.9,ease(clamp(k*1.25)));red=.25+.75*k;thick=.2;}else{const f=clamp(1-left/H.fall);x=mix(post.x+nx*d*.58,s.tx,f);z=mix(post.z+nz*d*.58,s.tz,f);y=mix(3.9,1,f*f);red=1;thick=.26;quick=1;}}
   else if(s.st==='back'){const k=clamp(s.t/(s.gold?.8:H.back));if(s.gold&&boss){const f=clamp(s.t/.22);x=mix(s.tx,boss.x,f);z=mix(s.tz,boss.z,f);y=mix(1,1.9,f);gold=1-k*.5;quick=1;thick=.26;}else{const f=ease(clamp(k*1.3-.3));x=mix(s.tx,x,f);z=mix(s.tz,z,f);y=mix(.95,y,f);red=1-k;quick=.6;}}
   const T0=tip[q];if(!draw.warm)T0.set(x,y,z);else T0.lerp(a.set(x,y,z),quick);
   /* 뿌리: 기둥을 한 바퀴 반 감은 고리에서 물건 쪽으로 나온다 */const tx=T0.x-post.x,tz=T0.z-post.z,tl=Math.hypot(tx,tz)||1,face=Math.atan2(tz/tl,tx/tl),busy=Math.max(red,gold),base=q*NV,put=(i,X,Y,Z,wx,wy,wz,U,fd)=>{const o=(base+i*2)*3,c=(base+i*2)*4,u=(base+i*2)*2,g0=red*(.25+.75*clamp(i/(COIL+SEG))),g1=gold*(.4+.6*clamp(i/(COIL+SEG)));pos[o]=X+wx;pos[o+1]=Y+wy;pos[o+2]=Z+wz;pos[o+3]=X-wx;pos[o+4]=Y-wy;pos[o+5]=Z-wz;uv[u]=uv[u+2]=U/(32*.19)/* 그 줄의 제 비례대로(길이 16 : 굵기 1) */;uv[u+1]=v0;uv[u+3]=v1;for(let j=0;j<2;j++){col[c+j*4]=g0*.95+g1;col[c+1+j*4]=g0*.12+g1*.76;col[c+2+j*4]=g0*.08+g1*.18;col[c+3+j*4]=fd;}};
   let run=0;const near=(X,Y,Z)=>fade*clamp((Math.hypot(X-eye.x,Y-eye.y,Z-eye.z)-1.6)/2.2);/* 눈앞을 지나는 마디는 옅게: 화면을 가리지 않는다 */
   for(let i=0;i<=COIL;i++){const k=i/COIL,h=face-(1-k)*Math.PI*3.2,X=post.x+Math.cos(h)*fat,Z=post.z+Math.sin(h)*fat,Y=post.y-.62*(1-k)+(busy?Math.sin(t*23+i)*.012*busy:0);if(i)run+=fat*Math.PI*3.2/COIL;put(i,X,Y,Z,0,thick*1.05,0,run,near(X,Y,Z));}
   p[0].set(post.x+Math.cos(face)*fat,post.y,post.z+Math.sin(face)*fat);p[3].copy(T0);const sag=s.st==='wind'?-1.1:.5;p[1].set(mix(p[0].x,p[3].x,.25)+Math.sin(t*2.3+q)*.25,mix(p[0].y,p[3].y,.25)-sag*.6,mix(p[0].z,p[3].z,.25)+Math.cos(t*2+q)*.25);p[2].set(mix(p[0].x,p[3].x,.72),Math.max(p[3].y+.3,mix(p[0].y,p[3].y,.72))-sag*.35,mix(p[0].z,p[3].z,.72));
   last.copy(p[0]);for(let i=0;i<=SEG;i++){const k=i/SEG;bez(a,k);bez(b,Math.min(1,k+.02));if(i===SEG)b.copy(a).sub(w.copy(p[2]).sub(p[3]));e.copy(eye).sub(a);w.copy(b).sub(a).cross(e);w.multiplyScalar(thick*(1+.25*Math.sin(k*Math.PI)-.3*k*k)/(w.length()||1));{const ds=a.distanceTo(last);if(ds>1e-5){const c9=Math.abs((a.x-last.x)*e.x+(a.y-last.y)*e.y+(a.z-last.z)*e.z)/(ds*(e.length()||1));run+=ds*mix(.34,1,Math.sqrt(Math.max(0,1-c9*c9)));}}last.copy(a);/* 눈 쪽으로 뻗은 마디는 무늬를 늘인다: 용수철처럼 뭉치지 않는다 */put(COIL+1+i,a.x,a.y,a.z,w.x,w.y,w.z,run,near(a.x,a.y,a.z));}
   /* 물건: 손잡이가 줄 끝에 딱 붙고, 몸은 가만히 있을 때 아래로 늘어지고 휘두를 때 줄이 뻗는 쪽으로 눕는다 */e.copy(p[3]).sub(p[2]).normalize();const pull=s.st==='rest'?.12:clamp(.3+.6*busy),vx=e.x*pull,vy=e.y*pull-(1-pull),vz=e.z*pull,sx=vx*RX+vy*RY+vz*RZ+Math.sin(home)*.06,sy=vx*UX+vy*UY+vz*UZ;let to=Math.hypot(sx,sy)>.12?Math.atan2(sy,sx):ang[q]??-Math.PI/2;if(ang[q]===null)ang[q]=to;else ang[q]+=wrap(to-ang[q])*(quick>.5?.5:.16);
   const rot=ang[q]-lay,sz=r.size*(.58+.12*red),cs=Math.cos(rot)*sz,sn=Math.sin(rot)*sz,fp=fade*clamp((T0.distanceTo(eye)-2)/2.4),paint=(V,R0,G0,B0,A0)=>{for(let j=0;j<4;j++){col[(V+j)*4]=R0;col[(V+j)*4+1]=G0;col[(V+j)*4+2]=B0;col[(V+j)*4+3]=A0;}},spot=(V,j,u,v,lift=0)=>{const o=(V+j)*3;pos[o]=T0.x+RX*u+UX*v;pos[o+1]=Math.max(.05,T0.y+RY*u+UY*v)+lift;pos[o+2]=T0.z+RZ*u+UZ*v;};
   const P=at(q,1);for(let j=0;j<4;j++){const X=(j%2?-1:1)-gx,Y=(j<2?1:-1)-gy;spot(P,j,X*cs-Y*sn,X*sn+Y*cs);}paint(P,red*.5+gold,red*.05+gold*.76,gold*.18,fp);
   /* 손잡이를 감은 줄: 물건의 축을 가로질러 두 번 */const ca=Math.cos(ang[q]),sa=Math.sin(ang[q]);for(let k=0;k<CUFF;k++){const C=at(q,2+k),al=(k-.15)*thick*.82,hw=thick*(k?.7:.82),ht=thick*.46,tw=.2*(k?-1:1);for(let j=0;j<4;j++){const X=(j%2?1:-1)*hw,Y=(j<2?1:-1)*ht,l=al+Y+X*tw;spot(C,j,ca*l-sa*X,sa*l+ca*X);}paint(C,red*.95+gold,red*.12+gold*.76,red*.08+gold*.18,fp);}
   /* 기둥의 불빛 */const F=at(q,0);e.copy(eye).sub(p[0]).normalize();const fx=p[0].x+e.x*.35,fy=p[0].y-.15+e.y*.35,fz2=p[0].z+e.z*.35,gs=1.25+.55*busy;for(let j=0;j<4;j++){const X=(j%2?-1:1)*gs,Y=(j<2?1:-1)*gs,o=(F+j)*3;pos[o]=fx+RX*X+UX*Y;pos[o+1]=fy+RY*X+UY*Y;pos[o+2]=fz2+RZ*X+UZ*Y;}paint(F,red,0,0,fade*(.3+.6*busy));}
  draw.warm=true;g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=g.attributes.color.needsUpdate=true;}
 return{mesh:M,draw,tip,at,NV,COIL,SEG,free(){M.removeFromParent();g.dispose();m.dispose();m2.dispose();tex.dispose();}};}

/** 탑이 부른다. api = {T,scene,key,boss,hero,posts(기둥 [{x,y,z}]),hurt,hurtBoss,act,aim,move,drag,fx,shake,stop,msg} */
function mount(o){if(!on)return null;const r=row(o.key),A=r&&art(r);if(!r||!A||!(o.posts||[]).length)return null;try{
 const posts=o.posts.slice(0,8),CC=G(()=>{const F=window.__STORYWORLD_BOSS_FURY_R4480__;return F.colors[F.TONE[r.tone]];},null),skin=rig(o.T,o.scene,A,posts,r,CC?CC[0]:undefined);let t=0,glow=null,pop=0,k=0,marks=[];const tell=(f,...a)=>{try{return f(...a);}catch(e){fail(e);}};
 const M=brain(r,{boss:o.boss,hero:o.hero,posts:()=>posts,seen:o.seen,aim:o.aim,move:o.move,drag:o.drag,hurt:o.hurt,act:(c,s,k,m)=>tell(o.act,c,s,k,m),ring:q=>tell(o.ring,q),sfx(){},
  land:(mv,second,at)=>tell(o.land,mv,second,at),whip:q=>{tell(o.boom,q.tx,q.tz);},back:(q,f)=>{tell(o.hurtBoss,f);tell(o.spark,'gold');},open:(sec,why)=>tell(o.open,sec,why),turn:sec=>{pop=1;tell(o.turn,sec);},fx:n=>tell(o.spark,n)});
 const C=CC;
 const me={row:r,step(dt){t+=dt;try{return M.step(dt);}catch(e){fail(e);return false;}},take:()=>G(()=>M.take(),1),soft:()=>G(()=>M.soft(),false),parried:()=>M.parried(),
  /* 몸 둘레의 오라: 탑의 몸(R2490)이 제 그림판을 놓은 뒤에 읽는다 */glow(dt){const L=M.look(),b=o.boss(),want=b&&!b.dead&&L?(L.stage?(b.enr?1:.72):0)*(L.open?.35:1):0;k+=clamp(want-k,-dt/.4,dt/.7);pop=Math.max(0,pop-dt/1.1);if(!C||k<.01)return null;glow=glow||{colors:C,k:0,pop:0,stage:1,t:0};glow.k=k;glow.pop=pop;glow.stage=b&&b.enr?2:1;glow.t=t;return glow;},
  draw(cam){const L=M.look(),b=o.boss();try{skin.draw(cam,M.ropes,t,L||{T:0},b,b&&b.dead?clamp(1-(b.deadT||0)/1.2):1);}catch(e){fail(e);}},
  clear(){M.reset();k=pop=0;},dispose(){skin.free();if(live===me)live=null;},inspect:()=>({...(M.look()||{}),ropes:M.ropes.map(q=>({st:q.st,left:q.st==='wind'?q.at-(M.look()?.T||0):0,tx:q.tx,tz:q.tz,gold:q.gold}))}),mesh:skin.mesh};live=me;stats.mounts++;return me;}catch(e){fail(e);return null;}}
const set=v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;};
window.__STORYWORLD_TOWER_DUEL_R4607__=fz({revision:'R4607',pure:fz({MOVES,RULE,ROWS:B,row,art,brain,rig}),mount,set,on:()=>on,live:()=>live,inspect:()=>({on,stats:{...stats},lastError,now:live?live.inspect():null})});
})();
