// R3291 전후 사진(헤드리스): 벽에 가려진 자리에 몹 넷을 세우고 같은 자리를 옛 파일·새 파일로 찍는다. OLD=<옛 world-retro-r89.js> OUT=<폴더> Z=dist03,…
import {chromium,boot,go,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const b=await chromium.launch(),old=process.env.OLD,tag=old?'before':'after',zones=(process.env.Z||'dist03').split(',');
const c0=b.newContext.bind(b);b.newContext=async o=>{const c=await c0({...o,deviceScaleFactor:2});if(old)await c.route('**/world-retro-r89.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(old,'utf8')}));return c;};
const {p}=await boot(b,{vp:{width:960,height:540}});
for(const z of zones){await go(p,z);
 const info=await p.evaluate(()=>{const cells=room.exploration.floorCells,S=new Set(cells.map(c=>c[0]+','+c[1])),hid=(x,y)=>{for(let s=.5;s<=3.5;s+=.5)if(!S.has(Math.floor(x+s)+','+Math.floor(y+s)))return true;return false;},ok=(x,y)=>S.has(Math.floor(x)+','+Math.floor(y))&&!blocked(x,y,.45,room);
  // 영웅은 트인 곳, 몹 넷은 가려진 곳(가장 큰 몹부터), 둘은 트인 곳
  let best=null;for(const c of cells){const x=c[0]+.5,y=c[1]+.5;if(!ok(x,y))continue;const h=[],o=[];for(let dx=-4;dx<=4;dx+=2)for(let dy=-4;dy<=4;dy+=2){if(!dx&&!dy||Math.hypot(dx,dy)<2.5)continue;if(ok(x+dx,y+dy))(hid(x+dx,y+dy)?h:o).push([x+dx,y+dy]);}if(h.length>=4&&o.length>=2&&!hid(x,y)){best={x,y,h:h.slice(0,4),o:o.slice(0,2)};break;}}
  if(!best)return null;const es=room.enemies.filter(e=>e.hp>0&&e.speed>0&&!e.boss).slice(0,6);[...best.h,...best.o].forEach((q,i)=>{const e=es[i];if(!e)return;e.speed=0;e.x=q[0];e.y=q[1];e.damage=0;});room.enemies=es;player.x=best.x;player.y=best.y;player.nav=[];window.hitEnemy=()=>{};return{...best,names:es.map(e=>e.name)};});
 console.log(tag,z,JSON.stringify(info));if(!info)continue;
 await p.evaluate(i=>{const b=tick,put=()=>{[...i.h,...i.o].forEach((q,k)=>{const e=room.enemies[k];if(e){e.x=q[0];e.y=q[1];e.hp=e.maxHp;}});player.x=i.x;player.y=i.y;};if(!window.__put){tick=function(d){const r=b(d);window.__put();return r;};}window.__put=put;},info);
 await skip(p);await p.waitForTimeout(7000);await p.screenshot({path:`${process.env.OUT||'/tmp/ba'}/${tag}-${z}.png`});}
await b.close();
