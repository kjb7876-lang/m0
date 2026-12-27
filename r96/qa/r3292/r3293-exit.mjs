// R3293 출구 문 앞 안내(헤드리스): 적을 모두 쓰러뜨려 출구 단계로 가서, 닫힌 출구 문 4.2칸·2.4칸 앞과 연 뒤를 찍는다. node r3293-exit.mjs dist01
import {chromium,boot,go,skip} from '../r444/lib.mjs';
const z=process.argv[2];const b=await chromium.launch();const {p}=await boot(b,{vp:{width:960,height:540}});await go(p,z);
await p.evaluate(()=>{const b=tick;window.__pin=null;tick=d=>{const r=b(d);player.hp=maxHP();if(window.__pin){player.x=__pin[0];player.y=__pin[1];}return r;};window.__log=[];const t0=toast;toast=function(m){__log.push(m);return t0.apply(this,arguments);};});
const ph=()=>p.evaluate(()=>{const k=Object.keys(window).find(k=>/WORLD_COMBAT_R78|WARD_R81|WORLD_COMBAT/.test(k));return [k,room.encounterStage,room.cleared,room.enemies.filter(e=>e.hp>0).length,JSON.stringify(window[k]?.inspect?.()?.phase||window[k]?.state?.()||'')].join(' ');});
const kill=()=>p.evaluate(()=>{for(const e of [...room.enemies])if(e.hp>0){e.spawnState='active';e.hp=0;try{killEnemy(e);}catch(x){__log.push(String(x));}}});
const near=(id,d=2.4)=>p.evaluate(([id,d])=>{const q=room.exploration.worldR74.doors.find(q=>q.id===id),c=[];for(const[a,b]of[[0,d],[0,-d],[d,0],[-d,0]])if(!blocked(q.x+a,q.y+b,.3,room))c.push([q.x+a,q.y+b]);const o=room.objective;/*방 안쪽*/c.sort((a,b)=>Math.hypot(a[0]-o.x,a[1]-o.y)-Math.hypot(b[0]-o.x,b[1]-o.y));window.__pin=id==='door-2'?c[0]:c[c.length-1];return JSON.stringify(c);},[id,d]);
const shot=async t=>{await p.waitForTimeout(9000);console.log(t,await ph(),await p.evaluate(()=>{const h=document.getElementById('hint'),c=getComputedStyle(h);return JSON.stringify({hint:h.textContent,vis:c.visibility,disp:c.display,log:__log.splice(0).slice(-4)});}));await p.screenshot({path:`${process.env.OUT||'/tmp/ex'}/${z}-${t}.png`});};
for(let i=0;i<4;i++){await kill();await p.waitForTimeout(1200);}console.log('field',await ph());
await near('door-0');await p.waitForTimeout(800);await p.evaluate(()=>interact());await p.waitForTimeout(500);await skip(p);await p.waitForTimeout(800);console.log('door',await ph());
await p.evaluate(()=>{const b=room.exploration.worldWardR81.bossBounds;window.__pin=[room.objective.x,room.objective.y];});await p.waitForTimeout(2500);console.log('boss',await ph());
for(let i=0;i<10;i++){await kill();await p.waitForTimeout(1500);await skip(p);}
await near('door-2',4.2);await shot('exit-4');await near('door-2',2.4);await shot('exit-2');
await p.evaluate(()=>interact());await p.waitForTimeout(800);await skip(p);await p.waitForTimeout(1000);await skip(p);await shot('done-2');await near('door-2',1);await shot('done-1');
console.log(await p.evaluate(()=>JSON.stringify(Object.keys(regionById[zone].exits).map(k=>__STORYWORLD_ROUTES_R72__.status(k)))));await b.close();
