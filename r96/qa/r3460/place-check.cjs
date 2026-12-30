// R3460: 새 몹이 실제 방에 서는가. 게임 전체를 띄워 방을 지어 본다.
//  정상 = 열 지역마다 넷 이상·원래 몹도 절반 넘게 남음 / 공격 방식 = 자리의 역할 그대로, 추락의 화로지기만 원래 주문사처럼 쏨 / 경계 = 중간보스·보스·다른 지역·무한생존엔 없음, 끄면 예전 그대로 / 회귀 = 수·자리·수치 그대로
'use strict';const L=require('./r3460-cpu-check.cjs'),{createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();
 const read=on=>JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__,S=window.__STORYWORLD_MOB_ROSTER_R2291__,Q=window.__STORYWORLD_MOB_RULES_R2680__,X=window.__STORYWORLD_DYS_RANGED_R1210__,P=window.__STORYWORLD_MOB_SHOT_R2700__,o={};T.set({on:${on}});
  for(const id of Object.keys(regionById)){let r;try{r=makeRoom(id,'STORY');}catch(_){continue;}o[id]=r.enemies.map(e=>{try{S.see(e);}catch(_){}e.spawnState='active';const role=Q.roleOf(e);return {nm:e.name,shown:S.label(e),body:e.r2291?.body||'',boss:!!e.boss,mb:/^mb-/.test(e.nativeId||''),mid:/^중간보스/.test(e.name),role,eff:X.effRole(e),fire:X.eligible(e),shot:P?.pick?.(e)?.p||'',active:S.active(e),as:e.r2291?.as||'',byName:X.roleFor(e.name)||Q.pure.named(e.name)||'',art:!!(e.r2291&&S.artOf(e.r2291.as)),s:[e.id,e.nativeId,e.hp,e.maxHp,e.damage,e.speed,e.x,e.y,e.ai,e.type,e.fieldWave].join()};});}
  T.set({on:true});return JSON.stringify(o);})()`));
 const on=read(true),off=read(false),by=Object.fromEntries(L.map(q=>[q.kind,q]));
 for(const q of L){const A=on[q.zone].filter(e=>e.body===q.kind),rest=on[q.zone].filter(e=>!e.boss&&!e.mb&&!e.body);
  ok(A.length>=4,`${q.zone} ${q.name} ${A.length}마리`);ok(A.length<=rest.length*1.05,`${q.zone} 원래 몹이 더 많음 ${A.length}/${rest.length}`);
  ok(A.every(e=>e.shown.includes(q.name)),q.name+' 이름 '+(A[0]?.shown));ok(A.every(e=>e.active&&e.art&&e.as===q.base),q.name+' 3D 를 못 쓸 때 보일 원래 몹 그림');
  const own=on[q.zone].filter(e=>!e.body&&!e.mid&&e.nm.startsWith(q.base)).map(e=>e.role),want=q.kind==='homeBrazier'?'ranged':own[0];ok(new Set(own).size<=1&&A.filter(e=>!e.mid).every(e=>e.role===want),`${q.name} 공격 방식 ${want} `+JSON.stringify(A.map(e=>e.role)));}
 const br=on.dist06.filter(e=>e.body==='homeBrazier'&&!e.mid);ok(br.length>10&&br.every(e=>e.role==='ranged'&&e.eff==='ranged')&&br.filter(e=>e.fire).length>10,'화로지기는 쏘는 몹 '+JSON.stringify(br[0]||null));
 for(const [k,p] of [['homeBrazier','hellskull'],['homeRinger','ring'],['homeHeap','clockhand'],['homeDoor','lava']]){const z=by[k].zone,A=on[z].filter(e=>e.body===k&&!e.mid&&!e.mb);ok(A.length&&A.every(e=>e.role==='ranged'&&e.shot===p),`${k} 던지는 것 ${A[0]?.role} ${A[0]?.shot}`);}
 for(const k of ['homeWolf','homeFridge','homeSexton','homeImplant','homeTrooper','homeProofs'])ok(on[by[k].zone].filter(e=>e.body===k&&!e.mid).every(e=>e.role==='melee'),k+' 는 다가와 치는 몹');
 /* 이름과 싸움이 맞는가(R2680 '근접 몹은 쏘지 않는다'는 이름으로 센다): 쏘는 새 몹이 근접 몹의 이름을 달지 않고, 치는 새 몹이 쏘는 몹의 이름을 달지 않는다 */
 for(const [z,A] of Object.entries(on))for(const e of A)if(e.body&&!e.mid&&!e.boss)ok(!e.byName||e.byName===e.role,`${z} ${e.shown} 이름 '${e.nm}' 은 ${e.byName}, 싸움은 ${e.role}`);
 ok(on.dist06.filter(e=>e.body==='homeBrazier'&&!e.mid).every(e=>e.byName==='ranged'&&!/타락천사/.test(e.nm)),'화로지기는 제 이름으로 쏜다 '+on.dist06.find(e=>e.body==='homeBrazier')?.nm);
 for(const [z,A] of Object.entries(on))for(const e of A)if(e.body){ok(by[e.body]?.zone===z,z+' 다른 지역의 새 몹 '+e.body);ok(!e.boss&&!e.mb,z+' 보스는 그대로 '+e.nm);}
 ok(Object.values(off).every(A=>A.every(e=>!e.body)),'끄면 새 몹 없음');
 for(const z of Object.keys(off))ok(off[z].map(e=>e.s).join('\n')===on[z].map(e=>e.s).join('\n'),z+' 수·자리·수치 그대로');
 // 3D 를 고르는 자리: 새 몸이 있으면 그 종류, 대신 선 몹이 아니게 되면(석상 등) 고르지 않는다. 새 몸에는 색을 덧입히지 않는다
 const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'../../client-source/mob-3d-hf-r1410.js'),'utf8'),g=s.match(/const bodyKind=e=>.*;/);ok(g,'새 몸 고르기');
 if(g){const f=new Function('NEW3D','window',g[0]+'return bodyKind;')({homeWolf:{}},{__STORYWORLD_MOB_ROSTER_R2291__:{active:e=>e.live!==false}});ok(f({r2291:{body:'homeWolf'}})==='homeWolf'&&f({r2291:{body:'homeWolf'},live:false})===null&&f({r2291:{body:'homeWolf'},boss:true})===null&&f({r2291:{body:'없는것'}})===null&&f({r2291:{as:'x'}})===null&&f({})===null&&f(null)===null,'고르는 경계');ok(/tintBody\(i,e\.r2291\.tint\)/.test(s)&&/!e\.r2291\.body&&/.test(s),'새 몸은 물들이지 않음');}
 // 크기: 2D 가 색 입힌 캔버스로 그려질 때도(외곽선 열쇠가 번호) 제 시트로 재야 표의 px 가 산다. 옛 그림(칸이 512 가 아님)은 아니다
 {const A=h.run('window.__STORYWORLD_MOB3D_R1410__')||{};for(const q of L){const re=A.sizeRe?.(q.kind);ok(re&&re.test('r409:outline:enemy:3:1024,0,512,512:4:enemy:r1393b:half')&&re.test(q.art+q.artFile)&&!re.test('r409:outline:enemy:3:104,0,104,194:4:enemy')&&!re.test('r409:outline:hero:3:0,0,512,512:4:hero'),q.name+' 크기 재는 그림 '+re);}}
 console.log(`R3460 자리 ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
