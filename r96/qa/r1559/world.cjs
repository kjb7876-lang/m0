// R1559~R1562 CPU 검사용 가짜 엔진(실제 basicAttack·tick·draw 와 같은 순서). r1552-cpu-check.cjs 의 것에 effects·drawProp·그리기 기록을 더했다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>{try{return fs.readFileSync(path.join(R,'client-source',f),'utf8');}catch(_){return '';}};
const FILES=['hit-sync-r1552.js','hit-impact-r1553.js','hit-juice-r1560.js','door-see-r1562.js'];
function canvas(calls){const st=[];const g={globalAlpha:1,globalCompositeOperation:'source-over',owner:null,save(){st.push([g.globalAlpha,g.globalCompositeOperation]);},restore(){[g.globalAlpha,g.globalCompositeOperation]=st.pop();},translate(x,y){g.at=[x,y];},rotate(a){g.rot=a;},scale(){},drawImage(im,...r){calls.push({path:im.path,r,a:g.globalAlpha,op:g.globalCompositeOperation,at:g.at,rot:g.rot,owner:g.owner});},scope(o,f){const p=g.owner;g.owner=o;try{f();}finally{g.owner=p;}}};return g;}
function world(o={}){
 const store=new Map(Object.entries(o.store||{}));
 const src=`
 let time=0,started=true,modal=false,loading=false,target=null,shake=0,zoom=1,W=960,H=540,TILE=34,uid=0;const cam={x:0,y:0};
 let settings={reducedMotion:${!!o.reduced}};
 const HEROES={hwando:{type:'blade',interval:.48,range:3.15},slayer:{type:'heavy',interval:.69,range:3.3},neon:{type:'chain',melee:true,interval:.42,range:3.15},lauren:{type:'spell',melee:true,interval:.54,range:3.15},seoha:{type:'precision',interval:.51,range:8.1},michaela:{type:'light',interval:.49,range:7},hunter:{type:'burst',interval:.39,range:8.3},gunner:{type:'memory',interval:.5,range:8.2}};
 let player={hero:'${o.hero||'hwando'}',x:0,y:0,hp:100,combo:0,attackCD:0,attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,samong:0,moving:false,guard:false};
 let room={id:'${o.room||'dist01'}',enemies:[]};const log=[];const wall=${o.wall||'null'};
 const mk=(id,x,y,x2={})=>{const e={id,x,y,hp:1e4,maxHp:1e4,radius:.3,flash:0,hitTimer:0,...x2};room.enemies.push(e);return e;};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clearLine=()=>true,liveEnemies=()=>room.enemies.filter(e=>e.hp>0),facing=(x,y)=>x>0?'right':'left',storyAim22=()=>0;
 const nearestEnemy=r=>liveEnemies().filter(e=>distance(e,player)<=r).sort((a,b)=>distance(a,player)-distance(b,player))[0]||null;
 const blocked=(x,y)=>wall!==null&&x>wall;
 function moveActor(a,dx,dy,r){if(!blocked(a.x+dx,a.y,r))a.x+=dx;if(!blocked(a.x,a.y+dy,r))a.y+=dy;}
 let hitEnemy=function(e,v){if(!(e.hp>0))return false;e.hp-=v;e.flash=.12;log.push({k:'hit',t:time,id:e.id,v,cd:player.attackCD,combo:player.combo});return true;};
 let basicAttack=function(force=false){if(!started||modal||loading||player.hp<=0||player.attackCD>0)return;const h=HEROES[player.hero],e=nearestEnemy(h.range);if(!e&&!force)return;player.combo++;player.attackCD=h.interval*(window.haste||1);player.attackAnim=.24;log.push({k:'swing',t:time});if(e)hitEnemy(e,10,{friendly:true});};
 let tick=function(dt){if(modal||loading)return;time+=dt;shake=Math.max(0,shake-dt*7);if(window.shakeNow){shake=window.shakeNow;window.shakeNow=0;}for(const k of ['attackCD','attackAnim','skillAnim','ultimateAnim','dashAnim'])player[k]=Math.max(0,player[k]-dt);effects=effects.filter(f=>(f.age=(f.age||0)+dt)<f.life);for(const e of room.enemies){e.flash=Math.max(0,e.flash-dt);if(window.walk)e.x-=window.walk*dt;}};
 const project=(x,y)=>({x:(x-y)*TILE*zoom+W/2,y:(x+y)*TILE*.5*zoom+H*.52}),actorHeight=()=>66*zoom;let shadow=()=>{};
 const drawn=[];let drawEnemy=e=>{drawn.push({id:e.id,x:e.x,y:e.y,knock:e.knockTimer,t:time,flash:e.flash,r7:window.__STORYWORLD_COMBAT_R7__?.filterFor(e)});if(Array.isArray(ctx.commands)){const q=project(e.x,e.y),h=66*(e.boss?2:1);for(const [k,b] of [[0,10],[1,h]])ctx.commands.push({kind:'image',key:'enemy:'+e.id+':'+k,owner:{kind:'enemy',id:'enemy:'+e.id},style:{globalAlpha:1},points:[[q.x-b/2,q.y-b],[q.x+b/2,q.y-b],[q.x+b/2,q.y],[q.x-b/2,q.y]]});}};let drawHero=()=>{shadow(1,1,18,{});drawn.push({id:'hero',x:player.x,y:player.y,zoom});};let effects=[],delayed=[];const fxd=[];let drawEffect=f=>{fxd.push(f.type);};const imgs={};const addImage=(p)=>{imgs[p]={image:{path:p}};},readyImage=p=>imgs[p];let drawProp=p=>{props.push({p,a:ctx.globalAlpha});window.__paintDoor?.();};const props=[];
 let draw=function(){drawn.length=0;for(const e of room.enemies)drawEnemy(e);drawHero();for(const p of room.props||[])drawProp(p);for(const f of effects)drawEffect(f);};
 const E={get player(){return player},set player(v){player=v},get room(){return room},set room(v){room=v},get time(){return time},get modal(){return modal},set modal(v){modal=v},set loading(v){loading=v},set shake(v){shake=v},fxd,props,get effects(){return effects},get zoom(){return zoom},set zoom(v){zoom=v},log,drawn,mk,attack:(...a)=>basicAttack(...a),tick:dt=>tick(dt),draw:()=>draw(),hit:(...a)=>hitEnemy(...a),setTarget:v=>{target=v}};`;
 const els={};const w={__STORYWORLD_HWANDO3D_R1302__:{inspect:()=>({shown:o.shown!==false,hero:o.hero||'hwando'})},__STORYWORLD_FEEL_R1421__:{shake:()=>o.shakeLevel??1,flash:()=>1}};
 if(o.coop)w.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};if(o.cinema)w.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.contact){const st={contacts:0},g={globalAlpha:1,pts:[],stack:[],owner:{kind:'enemy'},scope(ow,f){f();},save(){g.stack.push(g.globalAlpha);},restore(){g.globalAlpha=g.stack.pop();},beginPath(){g.pts=[];},moveTo(x,y){g.pts.push([x,y]);},lineTo(x,y){g.pts.push([x,y]);},closePath(){},fill(){const X=g.pts.map(p=>p[0]),Y=g.pts.map(p=>p[1]);o.contact.fills.push({rx:(Math.max(...X)-Math.min(...X))/2,ry:(Math.max(...Y)-Math.min(...Y))/2,a:g.globalAlpha});}};o.ctx=g;w.__STORYWORLD_MOB_GROUND_R206__=Object.freeze({contactOnly(){if(o.contact.draws)st.contacts++;},inspect:()=>({stats:{...st}})});}
 let clock=0;const c=vm.createContext({window:w,ctx:o.ctx||canvas(o.calls||=[]),localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},performance:{now:()=>clock},document:{readyState:'complete',getElementById:id=>els[id]||=({style:{translate:''}})},console,setInterval:()=>0,clearInterval(){}});
 vm.runInContext(src,c);for(const f of o.files||FILES)vm.runInContext(C(f)||'0',c);
 const E=vm.runInContext('E',c);const run=(s,each)=>{const n=Math.round(s*60);for(let i=0;i<n;i++){E.tick(1/60);clock+=1000/60;each?.(E);}};
 return {E,w,run,els,store,juice:w.__STORYWORLD_HIT_JUICE_R1560__,door:w.__STORYWORLD_DOOR_SEE_R1562__,sync:w.__STORYWORLD_HIT_SYNC_R1552__,imp:w.__STORYWORLD_HIT_IMPACT_R1553__};}
module.exports={world,FILES,C,R};
