// R2340 겨눌 적이 없을 때의 공격 — 빌드된 진짜 게임을 Node 안에서 돌리는 검사(그림·GPU·손맛 검증은 아니다)
//  ① 여덟 방향으로 걷다 멈춰 빈 곳을 치면 기본 공격이 마지막에 걷던 쪽으로 나간다(열 영웅)
//  ② 기술(Q·W·R)도 같은 쪽 ③ 적을 친 뒤 적이 사라지면 다음 빈 공격은 방금 친 쪽 ④ 베기 그림(pxf)의 각도도 같은 쪽
//  ⑤ 3D 몸일 때(R1552: 누른 뒤 닿는 순간에 때림) 누른 순간 겨눈 쪽 그대로 때린다
//  ⑥ 회귀: 적이 있으면 그 적 쪽, 다른 파일이 몸을 돌려 두면 그 돌린 쪽, 방향키를 누르고 있으면 그 방향키 쪽
'use strict';
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[];const ok=(n,c,x)=>{checks.push(!!c);console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)));};
const deg=a=>Math.round(a*57.2958),dif=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*57.2958;
const HEROES=[['환도','hwando'],['슬레이어','slayer'],['EGO','hwando',"player.egoSovereignR1046=true;"],['라우렌','lauren'],['페르소나','lauren',"player.personaHeroR1113='persona';"],['네온','neon'],['윤서하','seoha'],['미카엘라','michaela'],['헌터','hunter'],['기억사수','gunner']];
const OWN={michaela:'w',gunner:'wr'};/* 새 기술 파일(R247·R561)이 맡아 본편 시전 기록이 없는 자리 */
const only=(process.argv[2]||'').split(',').filter(Boolean);
(async()=>{
 const G=await openGame({seed:7}),{run,step,settle,go}=G;await settle();await go('last302');await step(.5);
 run(`(()=>{const q=window.__q={shots:[],slash:[],pxf:[],wer:[]};Math.random=()=>.999;blocked=()=>false;clearLine=()=>true;auto=false;
  const e=room.enemies.find(v=>v.hp>0&&!v.boss);q.e=e;room.enemies=[e];q.home=[player.x,player.y];
  const f=fx;fx=function(t,x,y,o={}){if(t==='slash')q.slash.push(o.angle);if(t==='pxfSprite'||t==='pxf')q.pxf.push(o);if(t==='storySourceSkill'&&o.stage==='warning')q.wer.push(o.visualWorldAngle35);return f.apply(this,arguments);};
  const m=makeShot;makeShot=function(...a){const s=m.apply(this,a);if(s&&s.friendly)q.shots.push({s,x:s.x,y:s.y});return s;};
  const h=window.__STORYWORLD_HWANDO3D_R1302__;q.body3d=false;window.__STORYWORLD_HWANDO3D_R1302__=new Proxy({},{get:(_,k)=>k==='inspect'?()=>({...h.inspect(),...(q.body3d?{shown:true,hero:player.personaHeroR1113?'persona':player.egoSovereignR1046?'ego':player.hero}:{})}):h[k]});
  // 그림 고르기(draw)가 매 장면 묻는 방향 — 하네스는 그리지 않으므로 직접 묻는다
  q.calm=(a,d)=>{if(modal)closePanel(true);player.hp=player.maxHp=99999;auto=false;guide=false;route.length=0;command=null;e.speed=0;e.damage=0;e.attack=null;e.spawnState='active';room.enemies=[e];if(d){e.hp=e.maxHp=1e9;e.x=player.x+Math.cos(a)*d;e.y=player.y+Math.sin(a)*d;}else{e.x=player.x+300;e.y=player.y;}
   try{window.__STORYWORLD_CURRENT_HERO__.direction(player,player.moving?'move':'idle',player.direction);}catch(_){}};
  q.tick=(n,a,d)=>{for(let i=0;i<n;i++){q.calm(a,d);tick(1/60);}};
  // k = 화면 방향(0=오른쪽, 45도씩 시계 방향)으로 .25초 걷고 멈춘다
  q.walk=k=>{const s=k*Math.PI/4,sx=Math.cos(s),sy=Math.sin(s);[player.x,player.y]=q.home;projectiles.length=0;effects.length=0;keys.clear();if(sx>.3)keys.add('ArrowRight');if(sx<-.3)keys.add('ArrowLeft');if(sy>.3)keys.add('ArrowDown');if(sy<-.3)keys.add('ArrowUp');
   player.attackCD=9;q.tick(15,0,0);keys.clear();player.attackCD=9;q.tick(50,0,0);const vx=Math.sign(Math.round(sx*2)),vy=Math.sign(Math.round(sy*2));return Math.atan2(2*vy-vx,vx+2*vy);};
  q.arm=()=>{q.shots.length=q.slash.length=q.pxf.length=q.wer.length=0;effects.length=0;player.attackCD=player.specialCD=0;player.combo=0;player.resonance=100;player.skillAnim=player.ultimateAnim=player.dashAnim=player.attackAnim=0;if(player.storyWER)player.storyWER.ready={};target=null;};
  // 기본 공격 한 번의 각: 베기 그림 또는 첫 탄
  q.hit=(a,d,sec=.4)=>{q.calm(a,d);q.arm();basicAttack(true);q.tick(Math.round(sec*60),a,d);const o=q.shots[0];/* 3D 헌터처럼 놓는 순간 다시 겨누는 탄이 있어 끝난 뒤의 속도로 읽는다 */let miss=null;if(!q.slash.length&&o&&d){const v=Math.hypot(o.s.vx,o.s.vy),X=o.s.r1384Native?o.s.r1384Fly.x0:o.x,Y=o.s.r1384Native?o.s.r1384Fly.y0:o.y;miss=Math.abs((e.x-X)*o.s.vy-(e.y-Y)*o.s.vx)/v;}return {a:q.slash.length?q.slash[0]:o?Math.atan2(o.s.vy,o.s.vx):null,miss};};})()`);
 // 탄이 여러 갈래이거나 총구 자리 때문에 몇 도 비끼는 것은 괜찮다
 const list=HEROES.filter(h=>!only.length||only.includes(h[0]));
 for(const [name,hero,extra=''] of list){
  await run(`ensureImages(heroPaths('${hero}'))`);run(`player.personaHeroR1113=undefined;player.egoSovereignR1046=false;player.hero=${JSON.stringify(hero)};${extra}player.level=60;player.combo=0;{const R=window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks;for(const k of 'QWER')R['skill'+k+'R663']=1;}/* 기술을 모두 배운 상태 */`);
  const range=run('HEROES[player.hero].range'),near=Math.min(range*.7,4);
  for(const body of [false,true]){const tag=body?'(3D 몸)':'';run(`window.__q.body3d=${body}`);const bad=[],back=[],foe=[];
   // 빈 공격은 사이에 적을 치지 않고 이어서 본다(적을 치면 다른 파일이 방향을 고쳐 적어 흠이 가려진다)
   for(let k=0;k<8;k++){const want=run(`window.__q.walk(${k})`),r=run('window.__q.hit(0,0)');if(r.a===null||dif(r.a,want)>12)bad.push([k*45,deg(want),r.a===null?null:deg(r.a)]);}
   for(let k=0;k<8;k++){// 적을 친 뒤 적이 사라지면 방금 친 쪽(걷던 쪽에서 50도 옆의 적)
    const at=run(`window.__q.walk(${k})`)+.87,f=run(`window.__q.hit(${at},${near})`);if(f.a===null||(f.miss!==null?f.miss>.35:dif(f.a,at)>12))foe.push([k*45,deg(at),f.a===null?null:deg(f.a),f.miss]);/* 탄은 활·총구·손에서 나가므로 각이 아니라 '적을 지나는 줄'로 본다 */
    run('player.attackCD=9;window.__q.tick(20,0,0)');const g=run('window.__q.hit(0,0)');if(g.a===null||dif(g.a,at)>12)back.push([k*45,deg(at),g.a===null?null:deg(g.a)]);}
   ok(`${name}${tag}: 여덟 방향 모두 빈 공격이 마지막에 걷던 쪽으로 나간다`,!bad.length,bad);
   ok(`${name}${tag}: 적이 있으면 그 적 쪽(회귀)`,!foe.length,foe);
   ok(`${name}${tag}: 적을 친 뒤 적이 없어지면 다음 빈 공격도 방금 친 쪽`,!back.length,back);}
  run('window.__q.body3d=false');
  // ② 기술
  for(const s of ['w','r']){const bad=[];let n=0;for(let k=0;k<8;k++){const want=run(`window.__q.walk(${k})`),a=run(`(()=>{const q=window.__q;q.arm();window.__STORYWORLD_WER__.cast('${s}');q.tick(12,0,0);return q.wer[0]??null;})()`);if(a===null)continue;n++;if(dif(a,want)>12)bad.push([k*45,deg(want),deg(a)]);run('window.__q.tick(140,0,0)');}
   if(n===8||!OWN[hero]?.includes(s))ok(`${name}: 빈 ${s.toUpperCase()} 기술도 걷던 쪽(${n}방향)`,n===8&&!bad.length,bad);}
  {const bad=[];for(let k=0;k<8;k++){const want=run(`window.__q.walk(${k})`),a=run(`(()=>{const q=window.__q;q.arm();const c=player.specialCD;special();return player.specialCD>c?(r=>r?window.__STORYWORLD_CURRENT_HERO__.sector(Math.cos(${want}),Math.sin(${want}))===r.sector:null)(window.__STORYWORLD_CURRENT_HERO__.actions(player).find(r=>r.state==='skill'&&r.at===time)):null;})()`);if(a===false)bad.push(k*45);run('window.__q.tick(60,0,0)');}
   ok(`${name}: 빈 Q 기술도 걷던 쪽`,!bad.length,bad);}
  // ⑤ 헌터 Q·R 의 무기 문과 불화살 다발(7분야 1차 심사: 적이 없으면 어디를 겨눠도 늘 오른쪽 아래로만 날아갔다)
  if(hero==='hunter')for(const s of ['q','r']){const bad=[];let n=0;run(`(()=>{const q=window.__q;q.homeKept=q.home;const c=room.exploration.floorCells,xy=v=>Array.isArray(v)?v:[v.x,v.y];let best=null,most=-1;for(const v of c.filter((_,i)=>i%7===0)){const [x,y]=xy(v),X=x+.5,Y=y+.5;let n=9;for(let i=0;i<16;i++)for(let r=.5;r<n;r+=.5)if(window.StoryPhase1.explorationBlocked(room.exploration,X+Math.cos(i*Math.PI/8)*r,Y+Math.sin(i*Math.PI/8)*r,.4)){n=r;break;}if(n>most){most=n;best=[X,Y];}}q.home=best;q.open=most;})()`);/* 벽 옆이면 R 가시살이 바로 터져 다발이 없다(정상) → 가장 트인 자리에서 본다 */for(let k=0;k<8;k++){const want=run(`window.__q.walk(${k})`),v=JSON.parse(run(`(()=>{const q=window.__q,A=window.__STORYWORLD_HUNTER_ARROWS_R535__,old=new Set(A.volleyRows()),out=[];q.arm();${s==='q'?'special()':"window.__STORYWORLD_WER__.cast('r')"};for(let i=0;i<24;i++){q.tick(1,0,0);for(const r of A.volleyRows())if(!old.has(r)){old.add(r);if(Math.hypot(r.x1-player.x,r.y1-player.y)>.5)out.push(Math.atan2(r.y1-player.y,r.x1-player.x));}}return JSON.stringify(out);})()`));if(!v.length)continue;n++;const m=Math.atan2(v.reduce((t,a)=>t+Math.sin(a),0),v.reduce((t,a)=>t+Math.cos(a),0));if(dif(m,want)>20)bad.push([k*45,deg(want),deg(m)]);run('window.__q.tick(140,0,0)');}
   ok(`${name}: 빈 ${s.toUpperCase()} 의 불화살 다발도 겨눈 쪽(${n}방향)`,n===8&&!bad.length,bad);run('window.__q.home=window.__q.homeKept');}
  // ⑥ 회귀
  {run('window.__q.walk(1)');const a=run(`(()=>{const q=window.__q;player.direction='back';const r=q.hit(0,0);return r.a;})()`);ok(`${name}: 다른 규칙이 몸을 뒤로 돌려 두면 그 뒤쪽으로 친다(회귀)`,a!==null&&dif(a,-3*Math.PI/4)<=46,{a:a===null?null:deg(a)});}
  {run('window.__q.walk(1)');const a=run(`(()=>{const q=window.__q;q.arm();keys.add('ArrowLeft');basicAttack(true);keys.clear();q.tick(24,0,0);const o=q.shots[0];return q.slash.length?q.slash[0]:o?Math.atan2(o.s.vy,o.s.vx):null;})()`);ok(`${name}: 방향키를 누른 채 치면 그 방향키 쪽(회귀)`,a!==null&&dif(a,3*Math.PI/4)<=12,{a:a===null?null:deg(a)});}
 }
 // ④ 베기 그림 각도
 for(const [name,hero,extra=''] of list.filter(h=>['환도','슬레이어','라우렌','네온'].includes(h[0]))){run(`player.personaHeroR1113=undefined;player.egoSovereignR1046=false;player.hero='${hero}';${extra}`);const bad=[];let n=0;
  for(let k=0;k<8;k++){const want=run(`window.__q.walk(${k})`);const a=run(`(()=>{const q=window.__q;q.arm();basicAttack(true);const f=effects.find(v=>/^pxf/.test(v.type)&&Number.isFinite(v.angle));return f?f.angle:null;})()`);if(a===null)continue;n++;const scr=Math.atan2((Math.cos(want)+Math.sin(want))*.5,Math.cos(want)-Math.sin(want));if(dif(a,want)>12&&dif(a,scr)>12)bad.push([k*45,deg(want),deg(a)]);}
  ok(`${name}: 빈 베기 그림도 걷던 쪽 각도(${n}방향)`,n===8&&!bad.length,{n,bad});}
 console.log(JSON.stringify({n:checks.length,fail:checks.filter(c=>!c).length}));process.exit(checks.every(Boolean)?0:1);
})().catch(e=>{console.error(e);process.exit(1);});
