// R2440 갈팡질팡 재기 — 빌드된 진짜 게임을 Node 안에서 돌려, 싸우는 적마다 '되돌아섬·헛걸음·좌우 뒤집힘·멎었다 걸음'을 센다. 그림·GPU·손맛 검증은 아니다.
//  쓰기: node census.cjs 지역,지역 [stand|kite|weave|bossstand|…] [초] [끌 것,…]   끌 것 = 창구 이름(예: DUEL_R1685,PRESS_R1672), SEED·DIFF 환경값
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const RIGHT={right:1,left:-1},KEYS=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'];
/* 한 적의 걸음을 읽는 자(순수): 다리(leg) 하나가 .12칸을 넘게 이어진 뒤 110도 넘게 꺾어 다시 .12칸을 가면 되돌아섬 한 번. 헛걸음 = 2초 동안 1칸 넘게 걷고 제자리에서 35%도 못 벗어난 시간 */
function meter(){const s={x:null,y:null,ax:0,ay:0,leg:null,rev:0,sec:0,path:[],waste:0,face:0,last:0,tog:0,on:false,onFor:0,revs:[]};
 s.add=(x,y,dt,o)=>{if(o.skip){s.x=x;s.y=y;s.leg=null;s.ax=s.ay=0;s.path.length=0;return;}s.sec+=dt;
  const f=RIGHT[o.dir]||0;if(f&&s.last&&f!==s.last)s.face++;if(f)s.last=f;
  if(s.x===null){s.x=x;s.y=y;return;}const dx=x-s.x,dy=y-s.y,L=Math.hypot(dx,dy);s.x=x;s.y=y;if(L>.45){s.leg=null;s.ax=s.ay=0;s.path.length=0;return;}
  const mv=L>.004;s.onFor+=dt;if(mv!==s.on&&s.onFor>=.066){s.on=mv;s.onFor=0;s.tog++;}
  s.ax+=dx;s.ay+=dy;const A=Math.hypot(s.ax,s.ay);if(A>.12){const u=[s.ax/A,s.ay/A];if(s.leg&&u[0]*s.leg[0]+u[1]*s.leg[1]<-.342){s.rev++;s.revs.push(o.tag);}s.leg=u;s.ax=s.ay=0;}
  s.path.push([x,y,L]);if(s.path.length>60)s.path.shift();if(s.path.length===60){let p=0;for(const q of s.path)p+=q[2];const n=Math.hypot(x-s.path[0][0],y-s.path[0][1]);if(p>1&&n<.35*p)s.waste+=dt;}};
 return s;}
async function open(seed,off=[]){const G=await openGame({seed}),{h,run}=G;await G.settle();for(const k of off)run(`window.__STORYWORLD_${k}__?.set?.({on:false})`);
 h.context.__hk=1e-6;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');return G;}
/* 한 지역에서 한 가지 움직임으로 싸운다. stand 서 있기, kite 네모로 달리기, weave 달리다 멈추기, run 한 방향으로 오래 달리기. boss 를 앞에 붙이면 보스(없으면 중간보스) 하나와만 */
async function play(G,z,w,sec,diff='normal'){const {h,run,go,step,hero,warp}=G,face=e=>{const l=run('window.__STORYWORLD_ENEMY_FACE_R444__')?.left?.(e);return l===true?'left':l===false?'right':e.direction;};
 run('room.engaged=false');/* 보스와 싸우는 중에는 지역을 못 옮긴다 */await go(z);if(run('room.id')!==z)throw Error('지역에 못 들어감: '+z+' → '+run('room.id'));if(diff!=='normal')run(`room.difficultyR63='${diff}'`);await step(.6);const boss=w.startsWith('boss');let c;
 if(boss){c=run(`(()=>{const L=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),b=L.find(e=>e.boss)||L[0];if(!b)return null;for(const e of room.enemies)if(e!==b){e.hp=0;e.spawnState='dead';}b.spawnState='active';b.graceUntil=0;b.attack=null;b.rangedWindup=0;room.engaged=true;return{x:b.x,y:b.y}})()`);if(!c)return null;await warp(c.x+2,c.y+2);}
 else{const en=run('room.exploration.entry'),m=new Map();for(const e of run('room.enemies'))if(e.hp>0&&e.squadR373&&!e.r170Tower){if(!m.has(e.squadR373))m.set(e.squadR373,[]);m.get(e.squadR373).push(e);}
  c=[...m.values()].filter(l=>l.length>=4).map(l=>({x:l.reduce((s,e)=>s+e.x,0)/l.length,y:l.reduce((s,e)=>s+e.y,0)/l.length})).sort((a,b)=>hyp(a,en)-hyp(b,en))[0];if(!c)return null;await warp(c.x-1.5,c.y-1.5);}
 const M=new Map(),seen=new WeakMap(),x={atk:0,dally:0,away:0,near:0,shots:0,led:0,ledMax:0,leads:0};let last=null;const clear=()=>{for(const k of KEYS){h.context.__k=k;run('keys.delete(__k)');}},hits0=run('player.hp');
 await step(sec,i=>{const t=i/30;clear();if(w.includes('kite')){h.context.__k=KEYS[Math.floor(t/1.1)%4];run('keys.add(__k)');}else if(w.includes('weave')&&t%1.6<.7){h.context.__k=KEYS[Math.floor(t/1.6)%2*2];run('keys.add(__k)');}else if(w.includes('run')){h.context.__k=KEYS[Math.floor(t/2.2)%2*2];run('keys.add(__k)');}
  const p=hero(),now=run('time'),v=last?[(p.x-last[0])*30,(p.y-last[1])*30]:[0,0],mv=Math.hypot(...v)>.6;last=[p.x,p.y];let lead=0;
  for(const e of run('room.enemies')){if(!(e.hp>0)||e.r170Tower||e.r446Pillar||e.spawnState!=='active'||boss!==!!(e.boss||e.midboss))continue;const d=hyp(e,p);e.hp=e.maxHp;let s=M.get(e);if(!s)M.set(e,s=meter());
   const shot=e.rangedWindup>0||e.r1210?.mode==='windup',a=!!(e.attack||shot||e.r1210?.mode||e.r61Action&&now<e.r61Action.endAt||e.rest>0),was=seen.get(e)||{};if(a&&!was.a)x.atk++;
   if(boss&&shot&&!was.shot){const aim=e.rangedWindup>0?e.rangedAim:e.r1210?.aim?.a;if(Number.isFinite(aim)&&mv&&Math.hypot(...v)<12){let k=aim-Math.atan2(p.y-e.y,p.x-e.x);k=Math.atan2(Math.sin(k),Math.cos(k));const side=Math.sign((p.x-e.x)*v[1]-(p.y-e.y)*v[0]),across=Math.abs((p.x-e.x)*v[1]-(p.y-e.y)*v[0])/(d*Math.hypot(...v)||1);if(across>.5&&d>2.5){x.shots++;if(k*side>.06)x.led++;x.ledMax=Math.max(x.ledMax,Math.abs(k));}}}
   const rng=+e.combatProfile?.attackShape?.range||1.35;if(!a&&!(e.hitTimer>0)&&!(e.cd>0)&&now>=e.graceUntil&&d<=rng+1){x.near+=1/30;if(was.d!==undefined&&d>was.d+.004&&!mv)x.away+=1/30;}
   seen.set(e,{a,shot,d});const role=run('window.__STORYWORLD_DUEL_R1685__')?.state?.(e)||'-';if(role==='lead')lead++;
   s.add(e.x,e.y,1/30,{skip:a||e.hitTimer>0||d>10||now<e.graceUntil,dir:face(e),tag:`${role}|${e.ai}|${d<2?'<2':d<3.2?'<3.2':d<5?'<5':'5+'}|${mv?'M':'s'}`});}
  x.leads=Math.max(x.leads,lead);});
 clear();const L=[...M.values()].filter(s=>s.sec>1),S=k=>L.reduce((a,s)=>a+s[k],0),by={};for(const s of L)for(const g of s.revs)by[g]=(by[g]||0)+1;
 return{n:L.length,sec:S('sec'),rev:S('rev'),waste:S('waste'),face:S('face'),tog:S('tog'),...x,by};}
const join=l=>{const a={by:{}};for(const r of l)if(r)for(const k in r)if(k==='by')for(const g in r.by)a.by[g]=(a.by[g]||0)+r.by[g];else a[k]=k==='ledMax'||k==='leads'?Math.max(a[k]||0,r[k]):(a[k]||0)+r[k];a.revMin=a.sec?a.rev/a.sec*60:0;a.wastePct=a.sec?a.waste/a.sec*100:0;a.faceMin=a.sec?a.face/a.sec*60:0;a.togMin=a.sec?a.tog/a.sec*60:0;return a;};
const line=(r)=>`되돌/분 ${r.revMin.toFixed(1).padStart(5)} 헛걸음 ${r.wastePct.toFixed(1).padStart(4)}% 뒤집/분 ${r.faceMin.toFixed(1).padStart(5)} 멎걷/분 ${r.togMin.toFixed(0).padStart(4)} 공격 ${String(r.atk).padStart(3)} 손닿는데안침 ${r.near.toFixed(1)}s 그중물러남 ${r.away.toFixed(1)}s 앞겨눔 ${r.led}/${r.shots}`;
module.exports={meter,open,play,join,line};
if(require.main===module)(async()=>{const zones=(process.argv[2]||'dist00').split(','),ways=(process.argv[3]||'stand,kite').split(','),sec=+process.argv[4]||10,G=await open(+process.env.SEED||11,(process.argv[5]||'').split(',').filter(Boolean)),T={};
 for(const z of zones)for(const w of ways){const r=await play(G,z,w,sec,process.env.DIFF);if(!r){console.log(z,w,'없음');continue;}(T[w]||(T[w]=[])).push(r);const j=join([r]);console.log(z.padEnd(7),w.padEnd(9),`n${String(r.n).padStart(2)}`,line(j),Object.entries(j.by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(v=>v.join(':')).join(' '));}
 for(const w in T){const j=join(T[w]);console.log('합',w,line(j),Object.entries(j.by).sort((a,b)=>b[1]-a[1]).slice(0,8).map(v=>v.join(':')).join(' '));}process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
