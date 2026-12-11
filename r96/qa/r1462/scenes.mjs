// R1462 QA 용 1280×720 장면: 사념체마다 시전 중 몸(실제 헤드리스 화면) + 이펙트 칸 정보(lastDraw). 이펙트는 헤드리스 화면에 안 그려지므로 compose.py 가 같은 자리·크기로 덧그린다(합성 참고 그림).
import {chromium,boot,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();const {p}=await boot(b,{vp:{width:1280,height:720}});const meta=[];
const L=[['01','ep1a10','mb-ep1a10'],['02','u202','u202-mid'],['03','hando01','mb-hando01'],['04','murder01','mb-murder01'],['05','murder02','mb-murder02'],['06','murder04','murder04-mid'],['07','murder03','mb-murder03']];
// R1462i 사몽 S-03: SN-08 처치 절반, SN-09 끝의 문 가까이. ONLY=08,09 처럼 고르면 그것만
L.push(['08','sz115-S03-2',null],['09','sz115-S03-6',null]);
// R1462m 사몽 처치 66 구역 SN-18~22(처치 절반)
L.push(['18','sz115-S01-2',null],['19','sz115-S03-3',null],['20','sz115-S03-5',null],['21','sz115-S03-4',null],['22','sz115-S06-16',null],['23','sz115-S06-9',null],['24','sz115-M-2',null]);const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
for(const [sn,z,mid] of L){if(ONLY.length&&!ONLY.includes(sn))continue;
 if(!mid){await p.evaluate(async z=>{await window.__STORYWORLD_SAMONG_R103__.goZone(z);},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
  await p.evaluate(sn=>{guide=false;player.hp=player.maxHp=1e9;const S=window.__STORYWORLD_SAMONG_R103__;if(sn!=='09'&&sn!=='24')S.test.setKills(40);else{const X=room.exploration.samongR103.exit;const n=room.exploration.floorCells.map(([x,y])=>({x:x+.5,y:y+.5})).filter(q=>{const d=Math.hypot(q.x-X.x,q.y-X.y);return d>6&&d<9;})[0];player.x=n.x;player.y=n.y;}
   for(let i=0;i<20;i++)tick(.05);for(const e of room.enemies)if(!/^r1462-/.test(e.nativeId||'')){e.hp=0;e.deadRecorded=true;e.spawnState='dead';}},sn);}
 else{
 await p.evaluate(async z=>{await enterRegion(z,null,{layer:'DREAM',restore:true});},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
 await p.evaluate(mid=>{guide=false;player.hp=player.maxHp=1e9;for(let k=0;k<20;k++){const rows=room.enemies.filter(e=>e.hp>0&&e.nativeId===mid);if(!rows.length)break;for(const e of rows){e.hp=0;e.spawnState='active';killEnemy(e);}for(let i=0;i<30;i++)tick(.05);}for(const e of room.enemies)if(!e.boss&&!e.midboss&&!/^r1462/.test(e.nativeId))e.hp=0;for(let i=0;i<40;i++)tick(.05);},mid);await skip(p);}
 await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);e.spawnState='active';player.x=e.x-2.6;player.y=e.y+.6;player.invincible=99;window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},sn);
 const t0=await p.evaluate(()=>time);await p.waitForFunction(t0=>{for(let i=0;i<40&&storyScene;i++)advanceScene();const d=window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().lastDraw;return time>t0+.75&&d&&d.f>=2;},t0,{timeout:240000,polling:100});
 const info=await p.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();const me=room.enemies.find(e=>/^r1462-sn/.test(e.nativeId||'')&&e.hp>0);return {hp:me?[me.hp,me.maxHp]:null,bar:(document.getElementById('bossHpText')||document.querySelector('[id*=boss][id*=Hp],[class*=boss-hp]'))?.textContent||null,title:document.getElementById('bossTitle')?.textContent||null,d:window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().lastDraw,sx:r.width/c.width,sy:r.height/c.height,ox:r.left,oy:r.top};});
 await p.screenshot({path:`${out}/sn${sn}.png`});meta.push({sn,...info});}
fs.writeFileSync(out+'/meta.json',JSON.stringify(meta,null,1));await b.close();
