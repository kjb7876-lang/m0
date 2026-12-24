// 보기용: 적이 d칸 떨어져 있을 때 맞는 순간 화면
import {chromium,boot,go} from '../r444/lib.mjs';import fs from 'fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{vp:{width:960,height:540}});await go(p,'last302');
const h=process.argv[2],ds=(process.argv[3]||'1.8,2.4,3.2').split(',').map(Number),tag=process.argv[4]||'before';
await p.evaluate(async h=>{const base=h==='ego'?'hwando':h;try{await ensureImages(heroPaths(base));}catch(_){}player.personaHeroR1113=false;player.egoSovereignR1046=h==='ego';player.hero=base;player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},h);
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown&&i.hero===h;},h,{timeout:50000,polling:200});await p.waitForTimeout(3000);
const names=await p.evaluate(h=>{const s=window.__STORYWORLD_PHASE1__.controller.state.three.scene,n=[];s.traverse(o=>{if(/blade|sword|tip|weapon|r1600|great/i.test(o.name||''))n.push(o.name+(o.visible?'':'(hid)'));});return [...new Set(n)].slice(0,40);},h);console.log(h,JSON.stringify(names));
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;Math.random=()=>.999;window.__e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss);for(const o of room.enemies)if(o!==__e)o.x+=9999;blocked=()=>false;clearLine=()=>true;__e.hp=__e.maxHp=1e9;__e.damage=0;__e.speed=0;window.__px=player.x;window.__py=player.y;window.__log=[];const h0=hitEnemy;hitEnemy=function(x,...a){const q=x.hp,r=h0.call(this,x,...a);if(x===__e&&x.hp<q)__log.push(1);return r;};});
for(const d of ds){const n=await p.evaluate(d=>{const calm=()=>{if(modal)closePanel(true);player.x=__px;player.y=__py;player.moving=false;route.length=0;auto=false;guide=false;player.guard=false;player.skillAnim=player.ultimateAnim=player.dashAnim=0;player.hp=99999;__e.attack=null;__e.x=__px+Math.SQRT1_2*d;__e.y=__py-Math.SQRT1_2*d;__e.hp=1e9;};for(let i=0;i<30;i++){calm();tick(1/60);}player.combo=20;player.attackCD=0;__log.length=0;basicAttack(true);let i=0;for(;i<40&&!__log.length;i++){calm();tick(1/60);if(i>8)draw();}for(let k=0;k<2;k++){calm();tick(1/60);}draw();draw();return [__log.length,i];},d);
 await p.screenshot({path:`/tmp/r1815/w/${tag}-${h}-${d}.png`});console.log(h,d,n);}
await b.close();
