// R3321: 쉼터가 열린 뒤 남은 그림을 HOLD ms 붙잡은 채 바로 첫 맵으로 가도 시작이 취소되지 않나. SW_URL= HOLD=
import {chromium,go} from '../r444/lib.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});p.setDefaultTimeout(200000);
await p.addInitScript(()=>{localStorage.setItem('storyworld.r1302.hwando3d','off');});
let hold=false;const held=[];
await p.route(/\.(png|webp|jpe?g)(\?|$)/,async r=>{const u=r.request().url().replace(/.*\/assets\//,'');const inHub=hold&&!hubSet.has(u);if(inHub){held.push(u);await new Promise(y=>setTimeout(y,+(process.env.HOLD||15000)));}await r.continue().catch(()=>{});});
let hubSet=new Set();
await p.goto(process.env.SW_URL);await p.locator('#campaignNew54').click();
hubSet=new Set(await p.evaluate(()=>[...regionById.hub.paths].map(q=>q.replace(/.*assets\//,''))));hold=true;
await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading);const t0=Date.now();
await go(p,'dist00');await p.waitForTimeout(20000);
await p.evaluate(()=>{for(const e of room.enemies){e.speed=0;e.damage=0;}__STORYWORLD_HWANDO3D_R1302__.set(true);});await p.waitForFunction(()=>__STORYWORLD_HWANDO3D_R1302__.inspect().shown,null,{timeout:40000}).catch(()=>{});
console.log(await p.evaluate(()=>JSON.stringify({started,zone,shown:__STORYWORLD_HWANDO3D_R1302__.inspect().shown,bodies:__STORYWORLD_HWANDO3D_R1302__.inspect().lastBodies,err:__STORYWORLD_STORY_PROFILE_R54__.inspect().error,panel:document.querySelector('#modal')?.classList.contains('hidden')})));await b.close();
