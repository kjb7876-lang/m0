// R3293 구슬 줍기(헤드리스): 적 드롭 구슬을 영웅 1.3칸 옆에 두고 실제 줍기가 일어난 뒤를 한 장면씩 찍는다. node r3293-orb.mjs dist03 [off]
import {chromium,boot,go,skip} from '../r444/lib.mjs';const z=process.argv[2]||'dist03',off=process.argv[3]==='off',b=await chromium.launch();
const {p}=await boot(b,{vp:{width:960,height:540},init:off?{'storyworld.r3293.feel':'0'}:null});await go(p,z);
await p.evaluate(()=>{const t=tick;window.__k=1;window.__snd=[];const s0=sound;sound=function(k){__snd.push(k);return s0.apply(this,arguments);};tick=d=>{const r=t(d*window.__k);player.hp=maxHP();return r;};window.hitEnemy=()=>{};
 for(const e of room.enemies){e.speed=0;e.damage=0;}const far=[...room.enemies].filter(e=>e.hp>0&&!e.boss).sort((a,b)=>Math.hypot(b.x-player.x,b.y-player.y)-Math.hypot(a.x-player.x,a.y-player.y));window.__t=far[0];});
// 진짜 떨구기: 가까운 빈 자리로 몹을 옮겨 쓰러뜨린다. 포인트 구슬이 나올 때까지
const got=await p.evaluate(async()=>{const L=[];for(const e of room.enemies.filter(e=>e.hp>0&&!e.boss)){e.x=player.x+3;e.y=player.y;e.spawnState='active';e.hp=0;try{killEnemy(e);}catch(x){L.push(String(x));}await new Promise(r=>setTimeout(r,60));if(room.props.some(q=>q.passivePointDropR64))break;}return{L,n:room.props.filter(q=>q.passivePointDropR64).length};});console.log('drop',JSON.stringify(got));
await p.waitForTimeout(3000);await skip(p);const pts=()=>p.evaluate(()=>{const q=room.props.find(q=>q.passivePointDropR64);return JSON.stringify({q:q&&[q.x,q.y,q.amountR64],hero:[player.x,player.y],fx:effects.filter(e=>/r3293/.test(e.type)).map(e=>+e.age.toFixed(3)),snd:__snd.splice(0),in:__STORYWORLD_DOOR_ORB_R3293__.inspect()});});
console.log('before',await pts());const shot=t=>p.screenshot({path:`${process.env.OUT||'/tmp/ex'}/${z}-orb${off?'-off':''}-${t}.png`});await shot('0');
await p.evaluate(()=>{const q=room.props.find(q=>q.passivePointDropR64),t=tick;if(!q)return;player.x=q.x-1.2;player.y=q.y;player.nav=[];tick=d=>{const r=t(d);if(window.__k===1&&!room.props.includes(q))window.__k=.02;return r;};});
await p.waitForFunction(()=>!room.props.some(q=>q.passivePointDropR64),null,{timeout:60000});
for(const age of[.05,.2,.3,.36,.4,.44]){await p.evaluate(a=>{for(const e of effects)if(/r3293|orb-land/.test(e.type))e.age=a;window.__k=.0001;},age);await p.waitForTimeout(1500);await shot('a'+age);}
await p.evaluate(()=>window.__k=1);await p.waitForTimeout(5000);console.log('after',await pts());await b.close();
