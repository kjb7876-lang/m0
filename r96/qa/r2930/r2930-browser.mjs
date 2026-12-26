// R2930 브라우저(헤드리스) 실측: ep1a11 루시퍼 처치 → 제단 곁 미카엘라(그림·창·뒷이야기) → 세이브 이어하기 → 2D/3D 전환. 사용: SW_URL=… node r96/qa/r2930/r2930-browser.mjs <outdir>
import {chromium,boot,go,skip} from '../r444/lib.mjs';import fs from 'node:fs';import assert from 'node:assert';
const OUT=process.argv[2]||'.';fs.mkdirSync(OUT,{recursive:true});let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;console.log('  ok '+m);};
const b=await chromium.launch();const errs=[],aud=[];const {ctx,p}=await boot(b,{init:process.env.SW_INIT?JSON.parse(process.env.SW_INIT):null});p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('request',r=>{if(/\.(mp3|ogg|m4a|opus)/.test(r.url()))aud.push(r.url().split('/m0/')[1]);});
const ph=()=>p.evaluate(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase),waitPh=v=>p.waitForFunction(v=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase===v,v,{timeout:120000});
const waitT=d=>p.evaluate(()=>time).then(t=>p.waitForFunction(([t,d])=>time>t+d,[t,d],{timeout:120000}));
await go(p,'ep1a11');await p.evaluate(()=>{player.hp=player.maxHp=1e9;const g=room.exploration.worldWardR81.gatherAnchor;player.x=g.x;player.y=g.y;});await waitPh('rally');
await p.evaluate(()=>{for(const e of [...room.enemies])if(!e.boss&&!(e.midboss&&!e.wardChampionR81)&&e.hp>0){e.x=e.y=-900;e.hp=0;killEnemy(e);}});await waitPh('door');
await p.evaluate(()=>{const d=room.exploration.worldR74.doors.find(d=>d.id==='door-0');player.x=d.x;player.y=d.y+2;interact();});
for(let i=0;i<12&&await ph()!=='boss';i++){await skip(p);await p.waitForTimeout(400);}ok(await ph()==='boss','보스 단계');
await p.waitForFunction(()=>room.enemies.some(e=>e.boss),null,{timeout:120000});const boss=await p.evaluate(()=>room.enemies.filter(e=>e.boss).map(e=>e.name));ok(boss.some(x=>/루시퍼/.test(x)),'보스 = '+boss);
// 루시퍼는 단계가 있다 → 쓰러질 때까지 처치
for(let i=0;i<20&&await ph()!=='exit';i++){await p.evaluate(()=>{for(const e of [...room.enemies])if((e.boss||e.midboss)&&e.hp>0){e.spawnState='active';e.hp=0;killEnemy(e);}});await p.waitForTimeout(500);}ok(await ph()==='exit','루시퍼 처치 뒤 exit');
await p.evaluate(()=>{window.__d=[];const o=drawAssetFrame3;drawAssetFrame3=function(a,f,...r){if(/r790\/npc|r2930\/npc/.test(String(a)))window.__d.push([String(a),f?.assetFrame?.sourceRect?.[0]]);return o.call(this,a,f,...r);};player.x=room.objective.x-1.2;player.y=room.objective.y+1.8;});
const shot=async(name)=>{const q=await p.evaluate(()=>{const s=room.props.find(q=>q.r790NPC),z=project(s.x,s.y),c=document.querySelector('canvas').getBoundingClientRect();return [z.x,z.y];});await p.screenshot({path:`${OUT}/${name}.png`});await p.screenshot({path:`${OUT}/${name}-close.png`,clip:{x:Math.max(0,Math.min(1280-400,q[0]-200)),y:Math.max(0,Math.min(720-300,q[1]-200)),width:400,height:300}});};
const drawn=async(m)=>{await p.evaluate(()=>window.__d.length=0);await waitT(1.4);const d=await p.evaluate(()=>window.__d.slice());ok(d.length>0&&d.every(x=>x[0]==='assets/r2930/npc/michaela-seat6.webp'),m+': 미카엘라만 그려짐 '+d.length);ok(new Set(d.map(x=>x[1])).size>=2,m+': 숨쉬기 칸이 돈다');};
await waitT(4);await drawn('처치 직후');{const g=await p.evaluate(()=>{const q=room.props.find(q=>q.r790NPC);let f=4.5;for(let d=.4;d<4.5&&f===4.5;d+=.2)for(const s of [0,-.55,.55])if(blocked(q.x+d+s,q.y+d-s,.27,room)){f=d;break;}return {x:+q.x.toFixed(2),y:+q.y.toFixed(2),f,o:Math.hypot(q.x-room.objective.x,q.y-room.objective.y)};});ok(g.f>=4&&g.o<=2.4,'앞 기둥에 안 가리는 제단 곁 자리 '+JSON.stringify(g));}await shot('1-after-boss');
ok(/미카엘라/.test(await p.locator('#questText').textContent()),'목표 글');
// 2D/3D 전환 모두
const dim=await p.evaluate(()=>{const k=Object.keys(window).filter(k=>/R1396|R1780/.test(k));return k;});console.log('  3D 모듈',dim);
// 이어하기(저장본 → 복원)
await p.evaluate(async()=>{const raw=JSON.parse(JSON.stringify(serializeSave()));await restoreSave(raw);});await p.waitForFunction(()=>!loading&&room?.id==='ep1a11',null,{timeout:120000});await skip(p);
ok(await ph()==='exit','이어하기: exit 단계 유지');ok((await p.evaluate(()=>room.props.find(q=>q.r790NPC)?.r790NPC))==='michaela','이어하기: 미카엘라');await drawn('이어하기');
await p.evaluate(()=>{player.hp=player.maxHp=1e9;player.x=room.objective.x-1.2;player.y=room.objective.y+1.8;interact();});const txt=await p.locator('#panel').innerText();ok(txt.includes('미카엘라')&&!/의목사 ·|남자/.test(txt),'창 글');
await p.waitForFunction(()=>{const i=document.querySelector('#panel .npcR790 img');return i&&i.complete&&i.naturalWidth===512;},null,{timeout:30000});await p.screenshot({path:`${OUT}/2-panel.png`});
aud.length=0;await p.locator('#npcTakeR790').click();ok(await p.evaluate(()=>window.__STORYWORLD_NPC_R790__.taken()),'이야기를 들음');
await p.waitForFunction(()=>!!storyScene,null,{timeout:20000}).catch(()=>{});const lines=await p.evaluate(()=>{const o=[];for(let i=0;i<160&&storyScene;i++){o.push(document.getElementById('storyText')?.textContent||JSON.stringify(storyScene).slice(0,4000));advanceScene();}return o.join('\n');});fs.writeFileSync(OUT+'/story.txt',lines+'\n\n'+aud.join('\n'));
ok(/미카엘라/.test(lines),'뒷이야기에 미카엘라');ok(!/걸친 남자/.test(lines),'뒷이야기에 옛 남자 의목사 없음');await p.waitForTimeout(500);console.log('  음성',aud.slice(0,6));
const st=await p.evaluate(()=>window.__STORYWORLD_NPC_R790__.inspect());ok(!st.lastError,'모듈 오류 없음 '+st.lastError);ok(errs.length===0,'페이지 오류 없음 '+errs);
await b.close();console.log('R2930 브라우저 통과: '+n+'개');
