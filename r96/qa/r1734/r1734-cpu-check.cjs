// R1734 CPU 검사: '악성 사념체'(R1462)와 싸우다 저장한 이야기를 불러오면 사념체가 사라졌다가 숨은 채 체력이 가득 찬 새 개체로 다시 붙던 것.
//  다른 우두머리는 저장·불러오기에서 체력·자리·싸움 상태가 그대로 이어진다(53지역 확인). 사념체는 makeRoom 뒤 tick 에서 붙는 추가 적이라
//  엔진 복원(저장된 줄을 방의 같은 id 적에 덮어쓰기)이 짝을 못 찾아 줄을 버렸다. 새 창에서는 두 번째 사념체(SN-17)가 아예 안 나오고,
//  쓰러뜨린 사념체가 다른 기기(기억 없음)에서 다시 나왔다. 진짜 엔진(빌드 결과)을 돌려 본다. hando01 은 성문 수비(R75)라 중간보스 싸움이 없고, ep1a10·ep1b05·murder04 는 보스 문 앞 퀘스트가 있어 뺀다.
'use strict';
const fs=require('fs'),path=require('path');const {createHarness}=require('../harness.cjs');
const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');let n=0,bad=0;const ok=(c,m)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m);}};
const CLEAR='for(let i=0;i<120&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);player.hp=maxHP();player.invincible=999;auto=false;settings.autoSkill=false;';
async function boot(){const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(CLEAR);
 h.tk=k=>{h.run(`for(let i=0;i<${k};i++){player.hp=maxHP();player.invincible=999;tick(1/30);}`);h.run(CLEAR);};
 h.load=async s=>{h.context.sv=JSON.parse(s);await h.run('restoreSave(sv)');h.run(CLEAR);};
 h.save=()=>JSON.stringify(h.run('serializeSave()'));
 h.majors=()=>JSON.parse(h.run("JSON.stringify(room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0).map(e=>({nid:e.nativeId,hp:e.hp,max:e.maxHp,dmg:e.damage,st:e.spawnState,x:e.x,y:e.y})))"));
 h.st=()=>JSON.parse(h.run("JSON.stringify({engaged:room.engaged,stage:room.encounterStage,active:room.activeEncounter,phase:__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase||null})"));
 h.kill=f=>h.run(`for(const e of room.enemies)if((${f})&&e.hp>0){e.hp=0;killEnemy(e);}`);
 h.arena=()=>h.run("{const b=room.exploration.worldWardR81?.bossBounds;if(b&&__STORYWORLD_WORLD_COMBAT_R78__.state(room)){let q=null;for(let y=b[1]+1;y<b[3]-1&&!q;y+=.5)for(let x=b[0]+1;x<b[2]-1&&!q;x+=.5)if(!blocked(x,y,.4,room))q=[x,y];if(q){player.x=q[0];player.y=q[1];}}}");
 // 숨은 우두머리를 게임 규칙대로 불러낸다: 보스 문이 있는 지역은 보스방에 들어서면, 없는 지역은 제단 소환(중간보스 먼저)
 h.call=()=>{h.arena();h.run("if(!__STORYWORLD_WORLD_COMBAT_R78__.state(room)&&!room.engaged){const L=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0&&e.spawnState==='hidden').sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));if(L.length)summon3([L[0]],L[0].boss?'boss':'midboss');}");h.tk(60);};
 h.enter=async z=>{const ids=JSON.parse(h.run('JSON.stringify(regions.map(r=>r.id))')),i=ids.indexOf(z),raw=JSON.parse(h.save());raw.zone='hub';raw.rooms={};delete raw.worldMazeR81;delete raw.worldR74;raw.player.x=raw.player.y=undefined;raw.player.level=Math.min(50,i);
  raw.progress={STORY:Object.fromEntries(ids.slice(0,i).map(k=>[k,true])),DREAM:{}};raw.visited=ids.slice(0,i+1);await h.load(JSON.stringify(raw));
  await h.run(`enterRegion(${JSON.stringify(z)})`);if(h.run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){h.run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await h.run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}h.run(CLEAR);h.tk(3);};
 // 필드 적을 치우고 보스 문을 연다
 h.toBoss=()=>{h.kill('!(e.boss||e.midboss)');h.tk(3);if(h.st().phase){h.run("__STORYWORLD_WORLD_COMBAT_R78__.settle()");h.run("{const d=(room.exploration.worldR74?.doors||[]).find(d=>d.id===room.exploration.bossDoorId);const q=[[0,1.4],[0,-1.4],[1.4,0],[-1.4,0],[0,2.2],[0,-2.2]].map(v=>[d.x+v[0],d.y+v[1]]).find(v=>!blocked(v[0],v[1],.3,room))||[d.x,d.y];player.x=q[0];player.y=q[1];interact();}");h.run(CLEAR);h.tk(1);}};
 // want 사념체가 깨어날 때까지 앞 우두머리를 차례로 쓰러뜨린다
 h.reach=nid=>{for(let k=0;k<6;k++){const e=h.majors().find(e=>e.nid===nid);if(e&&e.st==='active')return true;if(h.majors().some(e=>e.st==='active'))h.kill("(e.boss||e.midboss)&&e.spawnState==='active'"),h.tk(6);h.call();}return false;};
 return h;}
const near=(a,b,t)=>Math.abs(a-b)<=t;
(async()=>{
 for(const f of['thoughtform-r1462.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'실행본과 원본이 같음 '+f);
 ok(/r96\/qa\/r1734\/r1734-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
 const A=await boot();
 for(const [z,nid,first] of [['murder03','r1462-sn07'],['ep1b01','r1462-sn14'],['kair02','r1462-sn16'],['murder02','r1462-sn17','r1462-sn05']]){
  await A.enter(z);A.toBoss();const got=A.reach(nid);ok(got,`${z} 준비: ${nid} 와 싸우는 중`);if(!got){console.log('  상태',JSON.stringify([A.st(),A.majors()]));continue;}
  A.run(`{const e=room.enemies.find(e=>e.nativeId===${JSON.stringify(nid)});e.hp=e.maxHp*.37;}`);const b=A.majors().find(e=>e.nid===nid),s0=A.st(),sv=A.save();
  for(const [w,mk] of [['같은 창',async()=>A],['새 창',boot]]){const h=await mk();await h.load(sv);const t=`${z} ${w}`;const c=h.majors().find(e=>e.nid===nid),s1=h.st();
   ok(!!c&&c.st==='active',`${t}: 불러온 직후에도 ${nid} 가 깨어 있음 (${c?c.st:'없음'})`);
   ok(!!c&&near(c.hp/c.max,.37,.01)&&near(c.max,b.max,b.max*.01),`${t}: 체력이 이어짐 ${c?Math.round(c.hp)+'/'+Math.round(c.max):'-'} (저장 ${Math.round(b.hp)}/${Math.round(b.max)})`);
   ok(!!c&&Math.hypot(c.x-b.x,c.y-b.y)<.8,`${t}: 자리가 이어짐`);
   /* R2682: 이어할 때마다 공격력에 지역 배수가 또 곱해졌다(1.15~1.65배씩) → 두 번 이어해도 처음 만난 값 */ok(!!c&&near(c.dmg,b.dmg,.01),`${t}: 공격력이 이어짐 ${c?c.dmg.toFixed(1):'-'} (저장 ${b.dmg.toFixed(1)})`);{const again=h.save();await h.load(again);h.tk(10);const c2=h.majors().find(e=>e.nid===nid);ok(!!c2&&near(c2.dmg,b.dmg,.01)&&near(c2.max,b.max,b.max*.01),`${t}: 두 번 이어해도 공격력·최대 체력 그대로 ${c2?c2.dmg.toFixed(1)+' '+Math.round(c2.max):'-'}`);}ok(s1.engaged===true&&s1.active===s0.active,`${t}: 싸움 상태가 이어짐 ${JSON.stringify(s1)}`);
   h.tk(30);const d=h.majors().filter(e=>e.nid===nid);ok(d.length===1&&d[0].st==='active'&&near(d[0].hp/d[0].max,.37,.03),`${t}: 1초 뒤에도 하나뿐이고 체력 그대로 (${d.map(e=>e.st+' '+(e.hp/e.max).toFixed(2)).join(',')})`);
   if(first)ok(!h.majors().some(e=>e.nid===first),`${t}: 먼저 쓰러뜨린 ${first} 는 다시 안 나옴`);
   if(w==='새 창'){h.kill(`e.nativeId===${JSON.stringify(nid)}`);const after=h.save();h.tk(20);ok(!h.majors().some(e=>/^r1462-/.test(e.nid)),`${t}: 쓰러뜨리면 사념체가 더 안 나옴`);/* 사용자 2027-01-01 '한 명씩, 검사도 고치기': 붉은 현장의 파란불은 제복이 찢긴 사내와 그 사념체가 쓰러진 뒤에 혼자 온다. 그가 살아 숨어 있는 동안은 출구가 안 열리고, 그까지 쓰러뜨려야 넘어감 */
    if(z==='murder03'){const w0=h.majors();ok(w0.length===1&&w0[0].nid==='blue-executor'&&h.st().phase==='boss',`${t}: 남은 보스가 있는 동안 출구가 안 열림 ${JSON.stringify(w0.map(e=>e.nid+' '+e.st))} ${h.st().phase}`);ok(h.reach('blue-executor'),`${t}: 파란불이 제 차례에 혼자 나옴 ${h.majors().map(e=>e.nid+' '+e.st)}`);h.kill("e.nativeId==='blue-executor'");h.tk(20);}
    if(s0.phase)ok(h.st().phase==='exit',`${t}: 출구 단계로 넘어감 ${h.st().phase}`);
    // 쓰러뜨린 뒤 저장본을 기억이 없는 창(다른 기기)에서 불러오기
    const g=await boot();await g.load(after);g.tk(20);ok(!g.majors().some(e=>/^r1462-/.test(e.nid)),`${z} 다른 기기: 쓰러뜨린 사념체가 되살아나지 않음 (${g.majors().map(e=>e.nid).join(',')})`);}
  }}
 // 숨어 기다리는 사념체도 그대로(체력 가득, 숨은 채 하나)
 {await A.enter('murder02');A.toBoss();ok(A.reach('r1462-sn05'),'murder02 준비: 첫 사념체');A.arena();A.run("{const b=room.exploration.worldWardR81.bossBounds;player.x=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId).x;player.y=b[3]+6;}");A.kill("e.nativeId==='r1462-sn05'");A.tk(4);const q=A.majors().find(e=>e.nid==='r1462-sn17');ok(q&&q.st==='hidden','murder02 준비: 둘째 사념체가 숨어 기다림 '+JSON.stringify(A.majors()));const sv=A.save(),h=await boot();await h.load(sv);h.tk(2);
  const c=h.majors();ok(c.length===1&&c[0].nid==='r1462-sn17'&&c[0].st==='hidden'&&near(c[0].hp/c[0].max,1,.001),'murder02 새 창: 숨은 둘째 사념체가 그대로 '+JSON.stringify(c.map(e=>e.nid+e.st)));h.call();ok(h.majors().some(e=>e.nid==='r1462-sn17'&&e.st==='active'),'murder02 새 창: 보스방에 들어서면 불려 나옴');}
 // 회귀: 원래 중간보스와 싸우는 저장본에는 사념체를 만들지 않음 · 끈 설정 · 새 도전
 {await A.enter('ep1b01');A.toBoss();A.call();A.run("for(const e of room.enemies)if(e.midboss)e.hp=e.maxHp*.5;");const sv=A.save();await A.load(sv);const c=A.majors();ok(c.length===1&&c[0].nid==='mb-ep1b01'&&near(c[0].hp/c[0].max,.5,.01),'원래 중간보스와 싸우던 저장은 전과 같음 '+JSON.stringify(c.map(e=>e.nid)));
  A.reach('r1462-sn14');const s2=A.save();A.run('__STORYWORLD_THOUGHTFORM_R1462__.set(false)');await A.load(s2);A.tk(5);ok(!A.majors().some(e=>/^r1462-/.test(e.nid)),'사념체를 끈 설정이면 불러와도 안 나옴');A.run('__STORYWORLD_THOUGHTFORM_R1462__.set(true)');
  await A.enter('ep1b01');ok(A.majors().length===1&&A.majors()[0].nid==='mb-ep1b01','새로 들어선 방에는 원래 중간보스만');ok(A.run("makeRoom('ep1b01').enemies.filter(e=>/^r1462-/.test(e.nativeId)).length")===0,'makeRoom 결과(원래 적 계약)는 그대로');}
 ok(A.run('__STORYWORLD_THOUGHTFORM_R1462__.inspect().lastError')==null,'사념체 코드 오류 없음 '+A.run('__STORYWORLD_THOUGHTFORM_R1462__.inspect().lastError'));
 console.log(bad?`FAILED ${bad} / ${n+bad}`:`ALL PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 예외',e.stack);process.exit(1);});
