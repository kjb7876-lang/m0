// R4169: 칼 궤적 띠(붓자국)의 좌표가 모든 동작에서 숫자인지 잰다(Node, GPU 없음).
//  동작에 열쇠가 없는 뼈는 쉬는 자리 두 칸만 담는데, 띠는 그것을 장면마다 한 칸인 줄로 읽어 서 있거나 걸을 때 좌표가 NaN 이 되고 띠가 켜졌다(콘솔 'Computed radius is NaN').
//  node trail-finite-cpu-check.cjs     KID=보스 하나만
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');const {stage,RT}=require('../r1590/stage.cjs'),{K}=require('./hands-cpu-check.cjs');
/** 표의 지역. 옛 줄(타락천사 기사·발록)은 hands 표에 지역이 없어 여기 적는다 */
const ZONE={fallenKnight:'last301',balrog:'dist06',violetangel:'dist01',swamplord:'dist02'};
async function one(kid){const Q={zone:ZONE[kid],...K[kid]};const S=await stage({kid,room:{id:[].concat(Q.zone||'last301')[0],layer:'STORY',enemies:[],...(Q.room?{samongR103:{}}:{})},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:K[kid].name});await S.ready(e);const L=S.live(),A=L.A;if(!L.sm)throw Error('띠가 없음');
 const g=L.sm.mesh,P=g.geometry.attributes,bad=[];let seen=0,rest=0;for(const c in A.clips){A.cur=A.clips[c];for(let t=0;t<A.cur.dur;t+=1/30){A.t=t;L.sm.update(1/30,true);if(!g.visible)continue;if(/^atk/.test(c))seen++;else if(/^idle/.test(c)&&!(Math.max(...P.aA.array)<.004))rest++;/* 셰이더는 .004 보다 옅으면 그리지 않는다. NaN 은 보인 것으로 센다 */if([P.position,P.aA].some(a=>a.array.some(v=>!Number.isFinite(v)))){bad.push(c);P.position.array.fill(0);P.aA.array.fill(0);break;}}}return {bad,seen,rest};}
if(process.env.KID)one(process.env.KID).then(r=>{console.log('\n#'+JSON.stringify(r));process.exit(0);},x=>{console.log('\n#'+JSON.stringify({err:x.message}));process.exit(0);});
else{const ids=Object.keys(K).filter(k=>{const b=fs.readFileSync(path.join(RT,K[k].glb)),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));return [...j.nodes,...j.scenes].some(n=>n.extras?.blade);});let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};ok(ids.length>=8,'띠가 있는 보스 수',ids.length);
 for(const k of ids){const o=spawnSync(process.execPath,[__filename],{env:{...process.env,KID:k},encoding:'utf8'}).stdout.split('\n#').pop();let r;try{r=JSON.parse(o);}catch{r={err:o.slice(0,200)};}ok(!r.err&&!r.bad.length,`${K[k].name}: 띠 좌표가 숫자가 아닌 동작 없음`,r.err||r.bad);ok(r.seen>0,`${K[k].name}: 공격할 때 띠가 보임(장면)`,r.seen);ok(!r.rest,`${K[k].name}: 서 있을 때는 안 보임(장면)`,r.rest);}
 console.log(`R4169 칼 궤적 좌표: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);}
