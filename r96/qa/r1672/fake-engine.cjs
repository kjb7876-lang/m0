// R1672·R1674 CPU 검사가 함께 쓰는 가짜 엔진(화면 없음). 진짜 엔진으로 도는 검사는 r1672-play-check.cjs.
//  world({zone, squads, extra, map, hx, hy, layer, coop, phase, store, reduced, before, scripts}) → {w, run, go, store, T, sq, hero, calls, all}
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
// ───────── 가짜 엔진: 진짜 엔진의 차례(쫓는가 → 근접 시작 → 걷기)와 부르는 창구를 그대로 흉내 낸다 ─────────
//  지도 글자: # 벽, . 바닥. 한 글자 = 한 칸.
const OPEN=(w,h)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.').join(''));
const ROAD=(w,h,y0,y1)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x>0&&x<w-1&&y>=y0&&y<=y1?'.':'#').join(''));
function world(o={}){const store=new Map(Object.entries(o.store||{}));const map=o.map||OPEN(100,60);
 const w={console,Math,JSON,Date,WeakMap,WeakSet,Map,Set,performance:{now:()=>0},window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},addEventListener(){},document:{readyState:'complete',getElementById:()=>null},structuredClone,__MAP:map,__later:[],setTimeout:(f,ms)=>{w.__later.push({f,at:null,ms:+ms||0});return w.__later.length;},clearTimeout(){},setInterval(){return 1;},clearInterval(){}};vm.createContext(w);
 vm.runInContext(`let started=true,modal=false,loading=false,time=0,layer='${o.layer||'STORY'}',storyScene=null,guide=false,effects=[],hazards=[];const settings={reducedMotion:${!!o.reduced}};
  let player={x:${o.hx??90},y:${o.hy??30},hp:100,moving:false,attackAnim:0,direction:'left'},room=null,phase=${o.phase===null?'null':`'${o.phase||'route'}'`};
  const cell=(x,y)=>(__MAP[Math.floor(y)]||'')[Math.floor(x)]==='.',distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);window.__calls={blocked:0,path:0,toast:[],prepare:0,starts:[],puffs:[]};
  let blocked=function(x,y,r=.27){window.__calls.blocked++;if(!Number.isFinite(x+y))return true;for(const [dx,dy] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])if(!cell(x+dx,y+dy))return true;return false;};
  let clearLine=function(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/.24));for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,.2))return false;return true;};
  let findPath=function(a,b){window.__calls.path++;const key=(x,y)=>x+','+y,s=[Math.floor(a.x),Math.floor(a.y)],g=[Math.floor(b.x),Math.floor(b.y)];if(!cell(g[0],g[1])||!cell(s[0],s[1]))return[];const from=new Map([[key(...s),null]]),q=[s];for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===g[0]&&y===g[1]){const out=[];let c=q[i];while(c){out.unshift({x:c[0]+.5,y:c[1]+.5});c=from.get(key(...c));}out[out.length-1]={x:b.x,y:b.y};return out;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(cell(nx,ny)&&!from.has(key(nx,ny))){from.set(key(nx,ny),q[i]);q.push([nx,ny]);}}}return[];};
  const facing=(x,y)=>{const sx=x-y,sy=(x+y)*.5;return Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';};
  let moveActor=function(a,dx,dy,r=.27){if(!blocked(a.x+dx,a.y,r))a.x+=dx;if(!blocked(a.x,a.y+dy,r))a.y+=dy;};
  let moveAI3=function(e,goal,dt){const d=distance(e,goal);if(d<.1)return;let g=goal;if(!clearLine(e,goal)){const p=findPath(e,goal);if(p.length)g=p.find(q=>distance(q,e)>.35)||goal;}const l=distance(e,g)||1,s=Math.min(e.speed*dt,l),x=e.x,y=e.y;moveActor(e,(g.x-e.x)/l*s,(g.y-e.y)/l*s,.28);e.moving=Math.hypot(e.x-x,e.y-y)>1e-4;e.stuck=e.moving?0:(e.stuck||0)+dt;e.direction=facing(g.x-x,g.y-y);};
  let hitEnemy=function(e,n){e.hp-=n;e.hitTimer=.2;return true;};let toast=function(t){window.__calls.toast.push(t);};
  let tickEnemies=function(dt){for(const e of room.enemies){e.moving=false;if(!(e.hp>0)||e.spawnState!=='active'||time<(e.graceUntil||0))continue;e.cd-=dt;if(e.attack){e.attack.t+=dt;if(e.attack.t>.6){e.attack=null;e.cd=.55;}continue;}if(e.speed===0)continue;const d=distance(e,player);
    if(!(window.__STORYWORLD_WORLD_R74__.pursuing(e))&&(d>7.15||Math.hypot(player.x-e.homeX,player.y-e.homeY)>e.explorationLeash)){moveAI3(e,{x:e.homeX+Math.sin(time*.35+e.homeX)*.7,y:e.homeY+Math.cos(time*.3+e.homeY)*.7},dt*.5);continue;}
    if(e.cd<=0&&d<=e.combatProfile.attackShape.range+.15&&clearLine(e,player)&&window.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'melee')){e.attack={t:0};window.__calls.starts.push([time,e.id]);continue;}
    if(d>.9)moveAI3(e,{x:player.x,y:player.y},dt);}};
  let tick=function(dt){if(modal||loading)return;time+=dt;tickEnemies(dt);};
  window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({__r425:true,__r1547:true,canPhysical:()=>true,canPrepare(){window.__calls.prepare++;return true;}});
  window.__STORYWORLD_WORLD_R74__=Object.freeze({__r390:true,pursuing:e=>!!e.__seen,doors:1});
  window.__STORYWORLD_WORLD_COMBAT_R78__={controlled:r=>phase!==null,state:r=>phase===null?null:{phase,route:1}};window.__STORYWORLD_COOP_SIM_R62__={mode:()=>'${o.coop||'off'}'};
  window.__STORYWORLD_PIXELFX_R163__={has:()=>true,play:(k,x,y)=>window.__calls.puffs.push([k,x,y])};`,w);
 w.__def=o;vm.runInContext(`(()=>{const o=__def;const mk=(id,x,y,k={})=>({id,name:k.name||'잡몹',x,y,homeX:x,homeY:y,hp:100,maxHp:100,damage:10,speed:1.04,cd:.2,ai:'melee',radius:.28,spawnState:'active',explorationGroup:'g',explorationLeash:12,combatProfile:{aggro:12,attackShape:{range:1.35},bodyBlock:{r:.28}},hitTimer:0,attack:null,graceUntil:0,...k});window.__mk=mk;
  window.__room=(id,sq,extra=[])=>{const r={id,layer:'${o.layer||'STORY'}',enemies:[],props:[],exploration:{entry:o.entry||{x:90,y:30},bossDoorId:'door-0',worldWardR81:{gatherAnchor:o.gather||{x:14,y:30},gatherBounds:o.bounds||[4,20,26,40]},worldR74:{doors:[{id:'door-0',x:(o.door||[5,30])[0],y:(o.door||[5,30])[1]}]}}};
   sq.forEach((c,g)=>{const n=c[2]??6;for(let i=0;i<n;i++){const a=i?i*1.05:0,R=i?1.1:0;let x=c[0]+Math.cos(a)*R,y=c[1]+Math.sin(a)*R;if(blocked(x,y,.3)){x=c[0]+(i%2?.6:-.6)*(i?1:0);y=c[1];}r.enemies.push(mk('s'+g+'-'+i,x,y,{squadR373:'g'+g,r373Slot:i,r373Anchor:{x:c[0],y:c[1]},squadLeaderR373:i===0,wardRouteR81:1}));}});
   for(const e of extra)r.enemies.push(mk(e.id,e.x,e.y,e));return r;};room=window.__room(o.zone||'dist00',o.squads||[[50,30]],o.extra||[]);window.__other=window.__room('hub',[]);})()`,w);
 vm.runInContext(read(C('region-score-r1670-data.js')),w);if(o.before)vm.runInContext(o.before,w);for(const f of o.scripts||['press-pattern-r1672.js'])if(fs.existsSync(C(f)))vm.runInContext(read(C(f)),w,{filename:f});
 const run=s=>vm.runInContext(s,w),fire=()=>{const t=run('time');for(const k of w.__later){k.at??=t+k.ms/1000;}for(const k of [...w.__later])if(t>=k.at){w.__later.splice(w.__later.indexOf(k),1);k.f();}};
 const go=(sec,dt=1/30,each)=>{const n=Math.max(1,Math.round(sec/dt));for(let i=0;i<n;i++){run(`tick(${dt})`);fire();if(each&&each(i)===false)break;}};
 return{w,run,go,store,T:w.window.__STORYWORLD_PRESS_R1672__,sq:(g=0)=>run(`room.enemies.filter(e=>e.squadR373==='g${g}')`),hero:(x,y)=>run(`player.x=${x};player.y=${y}`),calls:()=>run('window.__calls'),all:()=>run('room.enemies')};}
const snap=l=>l.map(e=>[e.x,e.y]),cen=l=>({x:l.reduce((s,e)=>s+e.x,0)/l.length,y:l.reduce((s,e)=>s+e.y,0)/l.length});
const spacing=l=>{let m=9;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)m=Math.min(m,Math.hypot(l[i][0]-l[j][0],l[i][1]-l[j][1]));return m;};
module.exports={world,OPEN,ROAD,snap,cen,spacing,R,C,read};
