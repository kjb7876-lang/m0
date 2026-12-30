// R3900 영물(동물 소환수) 열 종이 영웅이 아니라 적·가는 방향을 보며 영웅을 호위한다 — 계산 검사(Node, 그래픽 없음). node r96/qa/r3900/r3900-cpu-check.cjs
//  사용자 2026-12-30 "소환수가 영웅을 바라보는게 아니라 적이나 진행방향을 바라보면서 영웅을 호위하는 느낌으로 모션이 나오도록개선".
//  이야기·무한생존·탑 쿼터뷰는 같은 파일(spirit-beast-passive.js)을, 탑 완전 3D 는 tower-beast-r3280.js 를 쓴다.
'use strict';const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.resolve(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const T=(m,f)=>{let r=false,x;try{[r,x]=f();}catch(e){x=String(e.stack||e).slice(0,260);}n++;if(!r)bad++;console.log((r?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,360)));};
const D=Math.PI/180,html=rd('runtime-text/index.html'),i0=html.indexOf('function segmentContact152('),geometry=html.slice(i0,html.indexOf('tickShots=function(dt)',i0)),src=rd('client-source/spirit-beast-passive.js');
const ang=(ax,ay,bx,by)=>Math.abs(Math.atan2(ax*by-ay*bx,ax*bx+ay*by))/D;
const HEROES=['hunter','hwando','gunner','neon','michaela','lauren','seoha','slayer','persona','ego'];
function fixture(hero,walls){const hooks=new Map(),damage=[],math=Object.create(Math);math.random=()=>.01;const p={hero:hero==='ego'?'hwando':hero==='persona'?'lauren':hero,level:77,hp:60,x:0,y:0};
 const g={player:p,room:{enemies:[],kills:0,exploration:{expanded:true,bounds:[-90,-90,90,90],walls}},started:true,time:10,modal:false,loading:false,zone:'field',layer:'STORY',Math:math,console,attackPower:()=>10,maxHP:()=>100,clearLine:()=>true,blocked:()=>false,damageable3:e=>e.hp>0&&!e.guarded,
  __STORYWORLD_POST_HOOKS__:{register(id,fn){hooks.set(id,fn);}},__STORYWORLD_SKILL_UNLOCK_R1275__:{mode:()=>'story',at:()=>77},__STORYWORLD_PERSONA_HERO_R1113__:{formActive:()=>hero==='persona'},__STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>hero==='ego'}};g.window=g;let api;
 g.hitEnemy=(e,a,s)=>{const v=Math.min(a,e.hp);e.hp-=v;damage.push(v);return true;};vm.runInNewContext(geometry+'\n'+src,g);api=g.SpiritBeastPassive;
 return{g,p,api,damage,foe(x,y,o){const e={x,y,hp:1e6,radius:.3,...o};g.room.enemies.push(e);return e;},hit(e){api.onHit(e,1,{attackId9:'k'+g.time,attackKind9:'basic',friendly:true,owner:'hero',sourceHero:p.hero});},
  run(t,each,dt=1/60){for(let i=0;i<Math.round(t/dt);i++){g.time+=dt;hooks.get('spiritBeast').tick(dt);each&&each(api.visuals().find(v=>v.phase==='companion'),dt);}}};}
const dirs=[...Array(8)].map((_,k)=>[Math.cos(k*45*D),Math.sin(k*45*D)]);
const toHero=(c,p)=>ang(c.dx,c.dy,p.x-c.x,p.y-c.y);

// ── ① 싸울 때 ──
for(const id of HEROES)T('① '+id+': 어느 쪽 적이든 적을 보고, 영웅을 등지거나 옆에 두고 싸운다(먼 적·붙은 적)',()=>{let foe=0,hero=180,seen=0;const worst=[];for(const far of [1.4,3,7])for(const [dx,dy] of dirs){const s=fixture(id),e=s.foe(dx*far,dy*far);s.hit(e);let low=180;s.run(5.2,c=>{if(!c)return;seen++;foe=Math.max(foe,ang(c.dx,c.dy,e.x-c.x,e.y-c.y));low=Math.min(low,toHero(c,s.p));});if(low<50)worst.push([far,dx.toFixed(1),dy.toFixed(1),+low.toFixed(0)]);hero=Math.min(hero,low);}return[seen>5000&&foe<12&&hero>=50/* 영웅이 적에 바짝 붙으면(1.4칸) 영물은 영웅과 나란히 선다: 눈앞 45도 안에는 영웅이 없다 */,[+foe.toFixed(1),+hero.toFixed(1),worst.slice(0,3)]];});
T('① 나타날 때 영웅의 뒤가 아니라 적 쪽 앞옆에 선다(1.1칸 안)',()=>{let dot=9,far=0;for(const [dx,dy] of dirs){const s=fixture('hwando'),e=s.foe(dx*5,dy*5);s.hit(e);s.run(.4,c=>{const d=Math.hypot(c.x,c.y);far=Math.max(far,d);dot=Math.min(dot,(c.x*dx+c.y*dy)/d);});}return[dot>.5&&far<1.1,[+dot.toFixed(2),+far.toFixed(2)]];});
T('① 두 번째·세 번째 잔상은 여전히 적의 다른 쪽 옆에서 온다',()=>{const s=fixture('slayer'),e=s.foe(5,0),at=[];s.hit(e);let k=-1;s.run(5,c=>{if(c&&c.sent!==k){k=c.sent;at.push(+(c.y-e.y).toFixed(2));}});return[at.length>=4&&at[1]*at[2]<0&&at[2]*at[3]<0,at];});
T('① 경계: 영웅과 적이 같은 자리여도 값이 유한하고 끝까지 싸운다',()=>{const s=fixture('lauren'),e=s.foe(0,0);let good=true;s.hit(e);s.run(8,()=>{for(const v of s.api.visuals())if(![v.x,v.y,v.dx,v.dy,v.lift].every(Number.isFinite))good=false;});return[good&&s.api.inspect().finishers===1];});
T('① 회귀: 피해 합은 그대로(잔상 20%×3 + 고유 스킬 40%), 거리·방향과 상관없음',()=>{const out=[];for(const id of HEROES)for(const [dx,dy] of dirs){const s=fixture(id),e=s.foe(dx*4,dy*4);s.hit(e);s.run(8);const c=s.api.catalog[id];out.push(s.damage.reduce((a,b)=>a+b,0)/(10*c.power*c.core));}return[out.every(v=>Math.abs(v-1)<1e-6),[Math.min(...out),Math.max(...out)]];});

T('① R3901: 몸이 긴 매머드는 적에게서 다른 영물보다 .3칸 넘게 더 떨어져 선다(머리가 적 몸에 묻히지 않게), 영웅이 붙어 싸울 때는 그대로',()=>{const at=(id,x)=>{const s=fixture(id),e=s.foe(x,0,{radius:.6});s.hit(e);let d=0;s.run(1.2,c=>{if(c&&c.field)d=Math.hypot(c.x-e.x,c.y-e.y);});return d;};const a=[at('lauren',4)-at('slayer',4),at('lauren',1.4)-at('slayer',1.4)];return[a[0]>.3&&a[0]<.5&&Math.abs(a[1])<.01,a];});

// ── ② 적이 없을 때 ──
const lone=(id,walls)=>{const s=fixture(id,walls),e=s.foe(3,0);s.hit(e);e.hp=0;s.run(.7);return s;};
T('② 영웅이 걸으면 가는 방향을 보고 앞옆에서 함께 간다(여덟 방향, 열 종)',()=>{let face=0,dot=9,far=0;for(const id of HEROES)for(const [dx,dy] of dirs){const s=lone(id);let t=0;s.run(2.5,(c,dt)=>{s.p.x+=dx*4*dt;s.p.y+=dy*4*dt;t+=dt;if(!c||t<.8)return;const x=c.x-s.p.x,y=c.y-s.p.y;face=Math.max(face,ang(c.dx,c.dy,dx,dy));dot=Math.min(dot,x*dx+y*dy);far=Math.max(far,Math.hypot(x,y));});}return[face<12&&dot>.2&&far<1.5,[+face.toFixed(1),+dot.toFixed(2),+far.toFixed(2)]];});
T('② 갑자기 돌아서도 순간이동하지 않고 돌아서 앞으로 나온다',()=>{const s=lone('slayer');let q=null,jump=0,t=0,end=null;s.run(4,(c,dt)=>{t+=dt;const v=t<2?4:-4;s.p.x+=v*dt;if(!c)return;if(q)jump=Math.max(jump,Math.hypot(c.x-q[0],c.y-q[1]));q=[c.x,c.y];end=[c.x-s.p.x,c.dx];});return[jump<.3&&end[0]<-.2&&end[1]<-.95,[+jump.toFixed(3),end]];});
T('② 서 있으면 앞을 지키며 둘레를 살핀다: 조금씩 돌아보되 영웅 쪽은 보지 않는다',()=>{let hero=180,lo=9,hi=-9;for(const [dx,dy] of dirs){const s=lone('michaela');let a0=1e9,a1=-1e9;s.run(.8,(c,dt)=>{s.p.x+=dx*4*dt;s.p.y+=dy*4*dt;});s.run(4,c=>{if(!c)return;const a=Math.atan2(dx*c.dy-dy*c.dx,dx*c.dx+dy*c.dy)/D;a0=Math.min(a0,a);a1=Math.max(a1,a);hero=Math.min(hero,toHero(c,s.p));});lo=Math.min(lo===9?1e9:lo,a1-a0);hi=Math.max(hi,a1-a0);}return[hero>75&&lo>12&&hi<40,[+hero.toFixed(0),+lo.toFixed(0),+hi.toFixed(0)]];});
T('② 회귀: 벽을 넘어가지 않고, 문을 지나 멀리 옮겨가도 곧바로 곁에 있다',()=>{const s=lone('lauren',[{x:0,y:.6,width:40,depth:.05},{x:0,y:-.6,width:40,depth:.05}]);let m=0;s.run(2,(c,dt)=>{s.p.x+=4*dt;if(c)m=Math.max(m,Math.abs(c.y));});s.p.x=-40;s.p.y=0;let d=9;s.run(.05,c=>{d=Math.hypot(c.x-s.p.x,c.y-s.p.y);});return[m<.6&&d<1.1,[m,d]];});
T('② 싸움이 끝나고 돌아와도 영웅이 아니라 앞을 본다',()=>{let hero=180,k=0;for(const [dx,dy] of dirs){const s=fixture('hunter'),e=s.foe(dx*4,dy*4);s.hit(e);s.run(1.6);e.hp=0;s.run(3,c=>{if(c&&!c.field){k++;hero=Math.min(hero,toHero(c,s.p));}});}return[k>200&&hero>75,[k,+hero.toFixed(0)]];});

// ── ③ 화면에 서는 몸 ──
const w={console,performance:{now:()=>0},setInterval:()=>0,setTimeout:()=>0,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},document:{baseURI:'http://x/'}};w.window=w;vm.createContext(w);for(const f of ['spirit-beast-3d-r2860.js','spirit-beast-passive.js','tower-beast-r3280.js'])vm.runInContext(rd('client-source/'+f),w);
const face=w.__STORYWORLD_BEAST3D_R2860__.pure.face,off=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))/D;
T('③ 본편: 몸이 도는 각이 실제 방향과 40도 넘게 어긋나지 않는다(전에는 위·아래 적을 볼 때 86도까지 옆만 봤다)',()=>{let m=0;for(let k=0;k<72;k++){const a=k*5*D;m=Math.max(m,off(face(Math.sin(a),Math.cos(a),45*D,1),a));}return[m<=40,+m.toFixed(1)];});
T('③ 본편: 정면·정뒤로 서서 덩어리로 보이지는 않게 25도는 옆을 남긴다',()=>{let lo=180,hi=0;for(let k=0;k<72;k++){const a=k*5*D,v=off(face(Math.sin(a),Math.cos(a),45*D,1),45*D);lo=Math.min(lo,v);hi=Math.max(hi,v);}return[lo>=25&&hi<=155,[lo,hi]];});
T('③ 탑 완전 3D: 카메라가 영웅 등 뒤라 몸이 보스 쪽으로 온전히 돈다(뒷모습 허용)',()=>{let m=0;for(let k=0;k<72;k++){const a=k*5*D;m=Math.max(m,off(face(Math.sin(a),Math.cos(a),1,1,true),a));}return[m<1&&/\.face\(o\.dx,o\.dy,to,A\.side\|\|1,true\)/.test(rd('client-source/tower-beast-r3280.js')),+m.toFixed(1)];});
T('③ 탑 완전 3D: 열 종 모두 보스를 보고, 영웅을 바라보지 않는다',()=>{let foe=0,hero=180;for(const id of HEROES)for(const [dx,dy] of dirs){const H={x:dx*4,z:dy*4,yaw:0},B={x:0,z:0,r:1.15},S=w.__STORYWORLD_TOWER_BEAST_R3280__.sim({hero:()=>H,boss:()=>B,heroId:()=>id,eligible:()=>true,ready:()=>true,want(){},rnd:()=>0,base:()=>.01,ray:(x,z,a,l)=>l,hurt(){},slow(){},heal(){}});S.hit(1);for(let i=0;i<310;i++){S.step(1/60);const c=S.body();if(!c||c.phase!=='companion')continue;foe=Math.max(foe,ang(c.dx,c.dy,B.x-c.x,B.z-c.y));hero=Math.min(hero,ang(c.dx,c.dy,H.x-c.x,H.z-c.y));}}return[foe<20&&hero>60,[+foe.toFixed(1),+hero.toFixed(1)]];});
T('④ CI 에 들어감',()=>[rd('../.github/workflows/pages.yml').includes('r3900-cpu-check')]);
console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
