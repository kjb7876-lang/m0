// R2340 화면 검사(헤드리스 크로미움, 소프트웨어 렌더링. 실제 GPU·손맛 검증은 아니다)
//  쓰는 법: SW_URL=http://localhost:4410/m0/ node r2340-browser.mjs [영웅,…] [그림 폴더]   KS=1357(여덟 방향 가운데 고르기) ACTS=AQWR
//  ① 헌터: 화살이 처음 보이는 장면에서 꼬리가 활시위에 있다(적 있을 때·없을 때) ② 네온·윤서하 Q 가 머리 위가 아니라 손 높이에서 나간다 ③ 빈 곳을 치면 3D 몸이 치는 쪽을 본다
import {chromium,boot,go} from '../r444/lib.mjs';
import fs from 'node:fs';
const ALL=['hunter','hwando','slayer','ego','lauren','persona','neon','seoha','michaela','gunner'];
const DIST=process.env.DIST&&process.env.DIST.split(',').map(v=>+v===1?1.0001:+v);/* 적과의 거리(칸) */
const heroes=(process.argv[2]||ALL.join(',')).split(','),out=process.argv[3]||'',KS=(process.env.KS||'01234567').split('').map(Number);if(out)fs.mkdirSync(out,{recursive:true});
const plan=h=>(process.env.ACTS||(h==='hunter'?'AQWR':h==='neon'||h==='seoha'?'AQ':'A')).split('');
let bad=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)bad++;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const vp={width:+(process.env.VW||640),height:+(process.env.VH||360)};
const {p}=await boot(b,{init:{'storyworld.r663.skillgrowth':'{"on":false}'},vp});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await go(p,'last302');
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;Math.random=()=>.999;blocked=()=>false;clearLine=()=>true;window.__STORYWORLD_DYS_RANGED_R1210__?.set(false);window.__STORYWORLD_PERF_R97__?.setAdaptive?.(false);
 const e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss);room.enemies=[e];const P0=[player.x,player.y],hard=window.StoryPhase1.explorationBlocked;/* 벽 옆이면 R 가시살이 바로 터진다 → 가까운 트인 자리에서 */{let best=1e9;for(const c of room.exploration.floorCells){const x=(Array.isArray(c)?c[0]:c.x)+.5,y=(Array.isArray(c)?c[1]:c.y)+.5,far=Math.hypot(x-player.x,y-player.y);if(far>=best)continue;let open=true;for(let i=0;i<16&&open;i++)for(let q=0;q<=6&&open;q+=.5)open=!hard(room.exploration,x+Math.cos(i*Math.PI/8)*q,y+Math.sin(i*Math.PI/8)*q,.4);if(open){best=far;P0.splice(0,2,x,y);}}}
 const Q=window.__Q={first:null,seen:new WeakSet()};
 const px=(v,T,cam)=>{const q=new T.Vector3().fromArray(v).project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H];};
 // 활시위(발밑에서, 영웅 키 단위)와 3D 몸이 보는 각
 Q.nock=()=>{const v=window.__STORYWORLD_HERO_R1600__?.nock?.();if(!v)return null;const cam=window.__STORYWORLD_PHASE1__.controller.state.three.camera,A=px(v.anchor,v.T,cam),O=px(v.origin,v.T,cam),K=actorHeight();return[(A[0]-O[0])/K,(A[1]-O[1])/K];};
 Q.yaw=()=>window.__STORYWORLD_PHASE1__.controller.state.three.scene.children.find(o=>o.visible&&/3d-shared$/.test(o.name||''))?.rotation.y;
 const dp=drawProjectile;drawProjectile=function(b,...a){const L=ctx.commands,k=L?L.length:0,r=dp.call(this,b,...a);
  if(Q.on&&!Q.first&&b?.friendly&&!Q.seen.has(b)&&b.r535!=='shard'&&b.r535!=='petal'&&ctx.commands){const c=ctx.commands.slice(k).filter(v=>v.points?.length>=4).pop();if(c){const P=c.points,K=actorHeight(),h=project(player.x,player.y),cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cy=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4,dx=P[1][0]-P[0][0],dy=P[1][1]-P[0][1];
    Q.first={mid:[(cx-h.x)/K,(cy-h.y)/K],tail:[(cx-dx/2-h.x)/K,(cy-dy/2-h.y)/K],nock:Q.nock(),name:String(b.asset||'').split('/').pop(),at:time-Q.t0};}}
  return r;};
 Q.calm=(a,d)=>{if(modal)closePanel(true);player.hp=player.maxHp=99999;auto=false;guide=false;route.length=0;e.speed=0;e.damage=0;e.attack=null;e.spawnState='active';if(d){e.hp=e.maxHp=1e9;e.x=player.x+Math.cos(a)*d;e.y=player.y+Math.sin(a)*d;}else{e.x=player.x+300;e.y=player.y;}};
 // k(화면 여덟 방향)로 걷다가 멈춘 뒤 act 를 쓴다. stop=true 면 탄이 처음 보인 장면에서 멈춘다(그림 찍기)
 Q.run=(h,act,foe,k,stop)=>{const S=1/60,s=k*Math.PI/4,sx=Math.cos(s),sy=Math.sin(s),ga=Math.atan2(2*sy-sx,sx+2*sy),d=foe>1e-9&&foe!==1?foe:foe?(['hunter','gunner','seoha','michaela'].includes(h)?5:1.7):0;
  [player.x,player.y]=P0;projectiles.length=effects.length=0;player.skillAnim=player.ultimateAnim=player.dashAnim=0;keys.clear();if(sx>.3)keys.add('ArrowRight');if(sx<-.3)keys.add('ArrowLeft');if(sy>.3)keys.add('ArrowDown');if(sy<-.3)keys.add('ArrowUp');
  for(let i=0;i<14;i++){Q.calm(ga,0);player.attackCD=9;tick(S);if(i%7===6)draw();}keys.clear();for(let i=0;i<40;i++){Q.calm(ga,d);player.attackCD=9;tick(S);if(i%8===7||i>36)draw();}
  projectiles.length=effects.length=0;player.attackCD=player.specialCD=player.ultimateCD=0;player.combo=0;player.resonance=100;target=null;if(player.storyWER)player.storyWER.ready={};Q.first=null;Q.t0=time;Q.on=true;
  if(act==='A')basicAttack(true);else if(act==='Q')special();else window.__STORYWORLD_WER__.cast(act.toLowerCase());let yaw=0;
  let more=window.__QS.more;for(let i=0;i<20+more;i++){Q.calm(ga,d);if(act==='A')player.attackCD=Math.max(player.attackCD,.2);tick(S);draw();if(i>8){const y=Q.yaw(),w=Math.atan2(Math.cos(ga),Math.sin(ga));yaw=Math.max(yaw,Math.abs(Math.atan2(Math.sin(y-w),Math.cos(y-w)))*180/Math.PI);}if(stop&&Q.first&&!(more-->0))break;}
  Q.on=false;const pic=stop?Q.pic():null;if(stop)for(let i=0;i<90;i++){Q.calm(ga,0);player.attackCD=9;tick(S);}/* 다음 장면에 이 기술이 남지 않게 끝까지 돌린다 */return{first:Q.first,yaw,pic};};
 // 겹쳐진 게임 캔버스에서 영웅 둘레만 오려 낸다(그린 바로 그 순간)
 window.__QS=window.__QS||{more:0,px:480,round:1.7};Q.pic=()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),h=project(player.x,player.y),K=actorHeight(),r=K*window.__QS.round,P=window.__QS.px;c.width=c.height=P;for(const v of document.querySelectorAll('canvas'))if(v.width>=W*.5&&getComputedStyle(v).display!=='none'){const k=v.width/W;try{x.drawImage(v,(h.x-r)*k,(h.y-K*.6-r)*k,2*r*k,2*r*k,0,0,P,P);}catch(_){}}return c.toDataURL('image/jpeg',.9);};
});
// MORE=첫 화살 뒤 더 돌릴 장면 수, PX=그림 한 변, ROUND=둘레(영웅 키의 배)
await p.evaluate(q=>{window.__QS=q;},{more:+(process.env.MORE||0),px:+(process.env.PX||480),round:+(process.env.ROUND||1.7)});
for(const h of heroes){
 await p.evaluate(async h=>{const base=h==='ego'?'hwando':h==='persona'?'lauren':h;try{await ensureImages(heroPaths(base));}catch(_){}player.personaHeroR1113=h==='persona';player.egoSovereignR1046=h==='ego';player.hero=base;player.level=60;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},h);
 const up=await p.waitForFunction(h=>{for(let i=0;i<2;i++){window.__Q.calm(0,0);tick(1/60);}draw();const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown&&i.hero===h&&(!window.__STORYWORLD_HERO_R1600__.heroes().includes(h)/* 환도는 제 모듈(R1302)이 그린다 */||window.__STORYWORLD_HERO_R1600__.ownHero(h));},h,{timeout:150000,polling:200}).then(()=>true,()=>false);ok(up,`${h}: 3D 몸이 뜬다`);if(!up)continue;
 for(const act of plan(h)){
  for(const foe of DIST?DIST:act==='W'||act==='R'?[0]:[1,0]){const label=`${h} ${act} ${foe?foe!==1?`적 ${+foe.toFixed(2)}칸`:'적 있음':'적 없음'}`,far=[],turn=[];let seen=0;
   await p.evaluate(([h,a,f])=>window.__Q.run(h,a,f,0),[h,act,foe]);/* 그림을 미리 부른다 */await p.waitForTimeout(500);await p.evaluate(([h,a,f])=>window.__Q.run(h,a,f,0),[h,act,foe]);await p.waitForTimeout(300);
   for(const k of KS){const r=await p.evaluate(([h,a,f,k,s])=>window.__Q.run(h,a,f,k,s),[h,act,foe,k,!!out]),f=r.first,d2=v=>v&&v.map(x=>+x.toFixed(2));
    if(out&&r.pic)fs.writeFileSync(`${out}/${h}-${act}-${foe?'foe':'empty'}-${k*45}.jpg`,Buffer.from(r.pic.split(',')[1],'base64'));
    if(f){seen++;if(h==='hunter'){const g=f.nock?Math.hypot(f.tail[0]-f.nock[0],f.tail[1]-f.nock[1]):9;if(!(g<=.16))far.push([k*45,+g.toFixed(2),d2(f.tail),d2(f.nock)]);}else if(act==='Q'&&(Math.abs(f.mid[0])>.45||f.mid[1]<-1.1||f.mid[1]>-.35))far.push([k*45,d2(f.mid)]);}
    if(!(r.yaw<=12))turn.push([k*45,Math.round(r.yaw)]);}
   if(h==='hunter')ok(seen===KS.length&&!far.length,`${label}: 화살 꼬리가 활시위에서 나간다(영웅 키의 .16배 안)`,far.length?far:`${seen}번`);
   else if(act==='Q'&&(h==='seoha'||!foe))ok(seen>0&&!far.length,`${label}: 탄이 손 높이에서 나간다`,far.length?far:`${seen}번`);
   if(!out)ok(!turn.length,`${label}: 몸이 치는 쪽을 본다(12도 안)`,turn);}}}
ok(!errs.length,'페이지 오류 없음',[...new Set(errs)]);console.log(JSON.stringify({checks:n,failed:bad}));await b.close();process.exit(bad?1:0);
