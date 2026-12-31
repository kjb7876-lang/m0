// R4221: 주사실(ep1a09)의 중간보스가 닫힌 보스 문 안쪽에 붙어 서서 반격 없이 맞던 것. 빌드된 게임을 CPU 에서 돌려 본다.
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');let n=0,bad=0;const ok=(v,m)=>{n++;if(!v){bad++;console.log('실패:',m);}};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
const boot=async()=>{const h=createHarness({timeoutMs:60000});await h.boot();h.run('__STORYWORLD_QUEST_R840__.set({on:false})');/* 의료진 부탁은 이 검사의 대상이 아니라 게임의 끄기 설정으로 끈다 */return h;};
const T=(h,k)=>{h.run(`for(let i=0;i<${k};i++){player.hp=maxHP();player.invincible=999;tick(1/30);}`);h.run(SKIP);};
const I=h=>JSON.parse(h.run(`(()=>{const W=__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.r387Syringe),d=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId);return JSON.stringify({zone,phase:W.state(room)?.phase,count:room.enemies.filter(e=>e.r387Syringe).length,sp:e?.spawnState,hp:e?.hp,max:e?.maxHp,x:e?.x,y:e?.y,door:d&&{x:d.x,y:d.y},done:completed(zone)});})()`));
const clear=h=>h.run("for(const e of [...room.enemies])if(e.hp>0&&e.spawnState==='active'&&!e.boss&&(!e.midboss||e.wardChampionR81)){e.hp=0;killEnemy(e);}");
(async()=>{const h=await boot();await h.run("newGame('hwando')");h.run(SKIP);h.run("for(const k of Object.keys(regionById))progress.STORY[k]=true;delete progress.STORY.ep1a09");await h.run("enterRegion('dist00',null,{layer:'STORY',difficultyR63:'hard',fastTravelR63:true})");h.run(SKIP);T(h,10);
 await h.run("enterRegion('ep1a09',null,{layer:'STORY',difficultyR63:'hard',fastTravelR63:true})");h.run(SKIP);T(h,10);
 let s=I(h);ok(s.zone==='ep1a09'&&s.phase==='route'&&s.count===1&&s.max>0,'주사실에 들어가고 중간보스가 하나 있음 '+JSON.stringify(s));const full=s.hp;
 ok(s.sp==='hidden','길 단계에서는 숨어 있음 '+s.sp);
 // 닫힌 문 바로 밖에 서서 10초 기다린 뒤 직접 때린다
 h.run(`player.x=${s.door.x};player.y=${s.door.y}+1`);T(h,300);h.run(`for(let i=0;i<20;i++){const e=room.enemies.find(e=>e.r387Syringe);hitEnemy(e,500,{kind:'hero-basic',owner:'hero'});}`);const w=I(h);
 ok(w.hp===full,'문 밖에서는 체력을 깎을 수 없음 '+full+' → '+w.hp);ok(w.y<w.door.y-3,'닫힌 문에 붙어 서지 않음 y '+w.y.toFixed(1)+' 문 '+w.door.y);
 // 저장하고 새 창에서 이어 해도 같다
 const save=h.run('JSON.stringify(serializeSave())'),g=await boot();g.context.__sv=save;await g.run('restoreSave(JSON.parse(__sv))');g.run(SKIP);T(g,10);const r=I(g);ok(r.zone==='ep1a09'&&r.count===1&&r.sp==='hidden'&&r.hp===full,'이어하기에서도 숨어 있음 '+JSON.stringify(r));
 // 모인 적을 다 잡고 문을 열고 들어가면 나와서 싸우고, 쓰러뜨리면 지역이 끝난다
 for(const [q,name]of [[h,'처음부터'],[g,'이어하기']]){q.run('{const a=room.exploration.worldWardR81.gatherAnchor;player.x=a.x;player.y=a.y}');T(q,5);for(let k=0;k<200&&!['door','doorStory','boss'].includes(I(q).phase);k++){clear(q);T(q,10);await 0;}
  let v=I(q);ok(['door','doorStory'].includes(v.phase)&&v.sp==='hidden',name+': 문 앞 단계까지 숨어 있음 '+v.phase+' '+v.sp);
  for(let k=0;k<40&&I(q).phase!=='boss';k++){q.run(`player.x=${v.door.x};player.y=${v.door.y}+1.2;if(!modal&&!loading)interact();`);T(q,10);await new Promise(f=>setImmediate(f));}
  v=I(q);ok(v.phase==='boss'&&v.sp==='hidden',name+': 문이 열려도 방에 들어서기 전에는 그대로 '+v.phase+' '+v.sp);
  q.run(`(()=>{const b=room.exploration.worldWardR81.bossBounds;let p=null;for(let y=b[3]-2;y>b[1]+1&&!p;y-=.5)for(let x=b[0]+1;x<b[2]-1;x+=.5)if(!blocked(x,y,.5)){p={x,y};break;}player.x=p.x;player.y=p.y;})()`);for(let k=0;k<30&&I(q).sp!=='active';k++){T(q,10);await new Promise(f=>setImmediate(f));}
  v=I(q);ok(v.sp==='active'&&v.hp===v.max,name+': 보스 방에 들어서면 온전한 체력으로 나옴 '+v.sp);
  T(q,150);const e0=I(q).hp;q.run("hitEnemy(room.enemies.find(e=>e.r387Syringe),500,{kind:'hero-basic',owner:'hero'})");ok(I(q).hp<e0,name+': 나온 뒤에는 맞음');
  q.run("{const e=room.enemies.find(e=>e.r387Syringe);e.hp=0;killEnemy(e);}");T(q,20);v=I(q);ok(['exit','exitStory','done'].includes(v.phase),name+': 쓰러뜨리면 나가는 단계로 '+v.phase);}
 ok(fs.readFileSync(path.join(__dirname,'../../../.github/workflows/pages.yml'),'utf8').includes('r4221-cpu-check.cjs'),'CI 에 넣음');
 console.log(bad?`R4221 실패 ${bad} / ${n}`:`R4221 통과 ${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('실패:',e);process.exit(1);});
