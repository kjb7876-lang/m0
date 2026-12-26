// R1735 CPU check(실제 엔진 VM): 사몽 666 구역(B 광장·D 정화의 코어)에서 쓰러지거나 저장을 불러온 뒤 다시 시작할 때,
//  이미 쓰러뜨린 중간보스·준보스·보스가 한꺼번에 되살아나지 않는다. 살려 둔 것은 그대로 돌아온다(문이 저절로 열리지 않는다).
//  D 의 코어가 무너지면 '처음부터'(처치 0, 적 비움)라서 우두머리도 처음부터 다시 나온다.
'use strict';
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
const {createHarness}=require('../harness.cjs');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
ok('samong-r103.js runtime copy matches',fs.readFileSync(path.join(R,'client-source','samong-r103.js'),'utf8')===fs.readFileSync(path.join(R,'runtime-text','samong-r103.js'),'utf8'));
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);player.hp=maxHP();player.invincible=999;auto=false;guide=false;settings.autoSkill=false;';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function mk(){const h=createHarness({timeoutMs:120000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);await h.run("__STORYWORLD_CHEAT777__.activate('777')");h.run(SKIP);return h;}
const T=(h,n)=>{h.run('for(let i=0;i<'+n+';i++){player.hp=maxHP();player.invincible=999;tick(1/30);}');h.run(SKIP);};
const go=async(h,z)=>{const r=await h.run("__STORYWORLD_SAMONG_R103__.goZone('"+z+"')");h.run(SKIP);return r;};
const LIVE="room.enemies.filter(e=>e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead')",KIND={mid:'e.samongMidR162',sub:'/^준보스/.test(e.name)',boss:'e.id===room.samongR103.r170Boss',lead:'e.id===room.samongR103.leadId'};
const count=h=>{const o={kills:h.run('__STORYWORLD_SAMONG_R103__.state().kills')};for(const k in KIND)o[k]=h.run(LIVE+'.filter(e=>'+KIND[k]+').length');return o;};
const kill=(h,k,n=99)=>h.run('(()=>{let n=0;for(const e of [...room.enemies])if(n<'+n+'&&e.hp>0&&!e.deadRecorded&&('+KIND[k]+')){n++;e.hp=0;killEnemy(e);}return n;})()');
const setK=(h,n)=>h.run('__STORYWORLD_SAMONG_R103__.test.setKills('+n+')');
// 처치 수를 올리며 그때그때 나온 우두머리를 쓰러뜨린다. keep 은 살려 둘 수.
function climb(h,to,{leaveMid=0,leaveSub=0}={}){const seen={mid:0,sub:0,most:0};for(let k=90;k<=to;k+=10){setK(h,k);T(h,3);const c=count(h);seen.most=Math.max(seen.most,c.mid+c.sub);
  const m=c.mid-(k>=to-60?leaveMid:0),s=c.sub-(k>=to-60?leaveSub:0);if(m>0)seen.mid+=kill(h,'mid',m);if(s>0)seen.sub+=kill(h,'sub',s);}setK(h,to);T(h,3);return seen;}
const save=h=>h.run('JSON.stringify(serializeSave())');
async function load(h,s){h.context.__sv=s;await h.run('restoreSave(JSON.parse(__sv))');for(let i=0;i<200&&!h.run("!loading&&__STORYWORLD_SAMONG_R103__.state().active&&!!room.samongR103");i++)await wait(20);await wait(20);h.run(SKIP);}
const eq=(c,m,s,b)=>c.mid===m&&c.sub===s&&c.boss===b;
(async()=>{
 for(const z of ['sz115-P-2','sz162-S-02-D']){
  // ① 정상 진행: 처음에는 처치 100·90 마다 한 마리씩, 600 에 보스 하나
  let h=await mk();ok(z+': 구역에 들어간다',await go(h,z)===true&&h.run('room.samongR103.zone')===z);T(h,5);
  const a=climb(h,590);ok(z+': 처음에는 중간보스 5(100마다)·준보스 6(90마다)이 한 마리씩 나온다',a.mid===5&&a.sub===6&&a.most<=2,a);
  climb(h,610);kill(h,'mid');kill(h,'sub');T(h,3);ok(z+': 처치 600 에서 보스가 나온다',count(h).boss===1,count(h));
  const L=z==='sz115-P-2'?1:0;ok(z+': 앞잡이 보스는 아직 서 있다',count(h).lead===L,count(h));
  // ② 보스가 살아 있을 때 불러오기: 잡은 것은 안 나오고 보스만 돌아온다
  let s=save(h);await load(h,s);T(h,30);let c=count(h);ok(z+': 불러온 뒤 처치 수는 그대로, 잡은 중간보스·준보스는 되살아나지 않고 살아 있던 보스만 돌아온다',c.kills>=610&&eq(c,0,0,1)&&c.lead===L,c);
  // ③ 보스까지 잡은 뒤 불러오기·쓰러진 뒤 다시 시작
  kill(h,'boss');kill(h,'lead');T(h,3);setK(h,630);s=save(h);await load(h,s);T(h,30);c=count(h);ok(z+': 보스까지 잡고 저장했으면 불러와도 아무 우두머리도 되살아나지 않는다(앞잡이 보스 포함)',eq(c,0,0,0)&&c.lead===0,c);
  await go(h,z);T(h,30);c=count(h);ok(z+': 쓰러진 뒤 「이 단계 다시 시작」도 같다',eq(c,0,0,0)&&c.lead===0,c);
  // P-2 의 목표는 처치 666 + 단서다. 단서는 영웅이 우연히 곁에 서야 읽혀 문이 열리는 때가 들쭉날쭉했다 → 단서 앞에 가서 직접 읽는다
  if(L){const read=h.run("(()=>{const p=room.props.find(p=>p.r115Clue);if(!p)return false;player.x=p.x;player.y=p.y;__STORYWORLD_SAMONG_R103__.useProp(p);return true;})()");h.run(SKIP);ok(z+': 단서를 읽는다',read&&h.run("__STORYWORLD_SAMONG_R103__.state().zoneRead.includes('"+z+":clue:0')"));}
  setK(h,666);T(h,240);ok(z+': 666 을 채우면 문이 열린다',h.run('!!room.samongR103.portal'),{k:h.run('__STORYWORLD_SAMONG_R103__.state().kills'),b:count(h)});
  // ④ 새 창(다른 기기)에서 불러오기
  h=await mk();await load(h,s);T(h,30);c=count(h);ok(z+': 새 창에서 불러와도 같다',h.run('room.samongR103.zone')===z&&eq(c,0,0,0),c);
  // ⑤ 살려 둔 우두머리는 돌아온다(다시 시작으로 건너뛰지 못한다)
  h=await mk();await go(h,z);T(h,5);climb(h,410,{leaveMid:1,leaveSub:1});const L0=count(h);s=save(h);await load(h,s);T(h,30);c=count(h);ok(z+': 살려 둔 중간보스 1·준보스 1은 불러온 뒤 그 수만큼만 돌아온다',L0.mid===1&&L0.sub===1&&eq(c,1,1,0),{L0,c});
  ok(z+': 돌아온 준보스를 본떠 둘레의 몹이나 탑이 준보스를 불러내지 않는다',h.run(LIVE+".every(e=>!(e.r1206Fill||e.r170Summoned)||!/준보스/.test(e.name))")&&h.run(LIVE+".filter(e=>e.r170Tower).every(e=>!/준보스/.test(e.r170Tower.snap||''))")&&/* R2680 사용자 12-26 '조형물이 적으로나타나 공격하는거 없애주셈': 탑 대신 일반 몹이 채운다 → 탑이 아니라 채운 몹이 있어야 이 검사가 뜻이 있다 */h.run(LIVE+".some(e=>e.r1206Fill)&&!"+LIVE+".some(e=>e.r170Tower)"),h.run(LIVE+".filter(e=>e.r1206Fill||e.r170Tower).map(e=>e.name).join()"));
  kill(h,'mid');kill(h,'sub');const b=climb(h,590);ok(z+': 이어서 하면 남은 것만 차례로 나온다(중간보스 5번째, 준보스 5·6번째)',b.mid===1&&b.sub===2,b);
  // ⑥ 옛 저장(기록 없음): 지난 처치 수만큼은 이미 나온 것으로 본다. 보스는 알 수 없으니 다시 나온다
  const old=JSON.parse(s);delete old.samongR103.grade;old.samongR103.kills=630;await load(h,JSON.stringify(old));T(h,30);c=count(h);ok(z+': 옛 저장도 한꺼번에 쏟아지지 않는다',eq(c,0,0,1),c);
  // ⑦ 망가진 기록은 안전한 값으로
  const bad=JSON.parse(s);bad.samongR103.grade={z:z,mid:'x',sub:-4,boss:'no'};bad.samongR103.kills=300;await load(h,JSON.stringify(bad));T(h,30);c=count(h);ok(z+': 기록 값이 망가져도 수가 넘치지 않는다',c.mid<=3&&c.sub<=3&&c.boss===0&&h.run('__STORYWORLD_SAMONG_R103__.inspect().failures')===0,c);
  // ⑧ 다른 구역으로 갔다 오면(처치 0) 처음부터
  await go(h,z==='sz115-P-2'?'sz162-S-02-D':'sz115-P-2');T(h,5);await go(h,z);T(h,5);ok(z+': 다른 구역에 들렀다 오면 처치 0 부터',h.run('__STORYWORLD_SAMONG_R103__.state().kills')<20);const d=climb(h,300);ok(z+': 그때는 우두머리도 처음부터 나온다',d.mid===3&&d.sub===3,d);
  // ⑨ 코어가 무너지면 처음부터
  if(z.endsWith('-D')){climb(h,610);kill(h,'mid');kill(h,'sub');ok(z+': 코어가 무너지기 전 보스가 서 있다',count(h).boss===1);h.run('room.samongR103.r162Core.hp=0');T(h,3);c=count(h);ok(z+': 코어가 무너지면 처치 0, 보스도 함께 비운다',c.kills===0&&eq(c,0,0,0)&&!h.run(LIVE+'.some(e=>e.samongBossR170)'),c);
   const e=climb(h,610);ok(z+': 다시 막을 때 중간보스 6·준보스 6이 처음처럼 나온다',e.mid===6&&e.sub===6,e);kill(h,'mid');kill(h,'sub');ok(z+': 보스도 다시 나온다',count(h).boss===1,count(h));}
 }
 let fail=0;for(const c of checks){console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));if(!c.pass)fail++;}
 if(fail){console.log(fail+' / '+checks.length+' failed');process.exit(1);}console.log('all '+checks.length+' passed');process.exit(0);
})().catch(e=>{console.log('FAIL 실행 오류 '+(e&&e.stack||e));process.exit(1);});
