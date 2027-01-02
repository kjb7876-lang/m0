/* R4608 새 몸을 받은 보스들(3부 R4474~R4530, 4부·5부 R4533~R4541, 1부·2부의 고친 몸): 맞는 거리가 그 몸의 무기 끝과 같은지. 게임 키로 세운 진짜 모델에서 무기 끝을 재어(qa/r4160/real-reach 와 같은 자) 싸움의 표와 견준다.
 * 정상: 보스마다 다섯 타 모두 무기 끝과 .12칸 안. 경계: 무기 끝보다 .25칸 밖에서는 안 맞고 .25칸 안에서는 맞는 거리. 회귀: 이미 맞춘 연산핵·사이보그 회장도 그대로, 세기와 때는 안 바뀜.
 *   ONLY=warmanager,core 로 나눠 돌릴 수 있다 */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),{stage}=require('../r1590/stage.cjs'),R=path.resolve(__dirname,'../../..');
let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const WHO={warmanager:['u201','제4단계 전쟁관리자','u201-mid'],mercy:['u202','제8단계 자비 교정관','u202-mid'],memcensor:['u204','기계화 제12단계 기억 검열기','u204-mid'],reversal:['u205','제14단계 역전 관리자','u205-mid'],core:['u206','제17단계 중앙이주 코어','u206-mid'],gateframe:['u203','기억의 문 수호 프레임','u203-mid'],controller:['u203','컨트롤러 · 기억의 문','u203-boss'],computeCore:['ep1b09','생체부트로더 연산핵','mb-ep1b09'],cyborgChairman:['ep1b09','사이보그 회장 · 생체 부트로더','b09-boss'],/* 4부·5부(R4533~R4537) */goblinchief:['last305','고블린 추장','l305-boss'],puppetmist:['last302','꼭두각시 실안개','mb-last302-v31231'],bulmyeongwi:['last303','불면귀','l303-boss'],restharvest:['kair04','휴식 수확관 · 과로의 수문장','mb-kair04-v31231'],gate01:['kair05','대수문장 01','kair-great-01'],gate02:['kair06','대수문장 02','kair-great-02'],gate04:['kair07','대수문장 04','kair-great-04'],gravekeeper:['kair09','망각 묘지기 · 삭제된 선택','mb-kair09-v31231'],/* 1부·2부: 몸을 골반, 가슴, 손 차례로 돌게 고친 뒤(#2250) 다시 잰 것 */slothMan:['ep1b02','나태에 잠식된 남자','b02-boss'],leviathan:['ep1b03','호텔 부매니저 · 레비아탄','b03-boss'],beelzebub:['ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑','b04-boss'],seoyun:['ep1b05','붉은 하이힐의 서윤','b05-boss'],mammonAdult:['ep1b06','회장에게 고용된 총지배인 · 맘몬','b06-boss'],mammonBoy:['ep1b06b','소년이 된 총지배인 · 맘몬','b06b-boss'],wrathEar:['ep1b07','불을 지른 청소부 · 분노의 귀','b07-boss'],corpseBodyguard:['ep1b08','흑마법사의 시체경호체','mb-ep1b08'],hotelChairman:['ep1b08','백색 정장의 호텔 그룹 회장','b08-boss']};
const KEEP={'u201-mid':[.92,1.12,.75,1.95],'u202-mid':[.92,1.12,.75,1.95],'u204-mid':[.88,1.06,.72,1.85],'u205-mid':[.92,1.12,.75,1.95],'u206-mid':[.92,1.12,.75,1.95],'u203-mid':[.88,1.06,.72,1.85],'u203-boss':[.92,1.12,.75,1.95]},only=process.env.ONLY?.split(',');
/* 싸움의 표는 파일에서 바로 읽는다: 표만 꺼내려고 BOSSES 앞까지 실행 */
const src=fs.readFileSync(path.join(R,'r96/client-source/boss-duel-r4093.js'),'utf8'),a=src.indexOf('const MOVES='),b=src.indexOf('/* 다음 동작: 거리에 맞는 것');
const BOSSES=vm.runInNewContext(src.slice(a,b)+';BOSSES');
(async()=>{T(Object.keys(BOSSES).length>60,'싸움의 표를 읽음 '+Object.keys(BOSSES).length);
for(const[kid,[zone,name,key]]of Object.entries(WHO)){if(only&&!only.includes(kid))continue;const M=BOSSES[key].moves;
 const S=await stage({kid,tall:true,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});S.W.player.x=1.4;S.W.player.y=-1.4;await S.ready(e);const L=S.live(),A=L.A,o=new S.T.Vector3();for(let i=0;i<40;i++)S.draw(1/60,e);
 let K=null;L.scene.traverse(q=>{if(q.isSkinnedMesh&&(!K||q.geometry.attributes.position.count>K.geometry.attributes.position.count))K=q;});const g=K.geometry.attributes;
 const far=()=>{L.scene.updateMatrixWorld(true);K.skeleton.update();let d=-9;for(let i=0;i<g.position.count;i++){const set=g.uv1?Math.round(g.uv1.getX(i)*32):0;if(set&&!(A.vis?.[set]>.01))continue;K.getVertexPosition(i,o).applyMatrix4(K.matrixWorld);d=Math.max(d,((o.x-e.x)-(o.z-e.y))/Math.SQRT2);}return d;};
 const rows=[];
 /* 잔상(echoed)이 되풀이하는 둘째 대는 몸이 아니라 첫째 대의 자리를 그대로 친다 → 첫째 대만 재고, 둘째 대의 모양이 첫째와 같은지 본다 */let echo=0;
 for(const[mv,m]of Object.entries(M)){const e2=!!m.again&&m.shape2===m.shape;if(e2)echo++;const ag=e2?0:m.again||0,hits=ag?[m.windup+m.active/2,m.windup+m.active/2+ag]:[m.windup+m.active/2];
  e.attack={id:'r4093:'+mv,elapsed:0,angle:-Math.PI/4,castWindup150:hits[0],shape154:{shape:'capsule',range:2,windup:hits[0],active:ag+m.active/2,recovery:m.recovery},r4093:{move:mv,windup:m.windup,active:m.active,recovery:m.recovery,again:ag}};e.state='attack';
  for(let el=0,k=0;k<hits.length;el+=1/60){e.attack.elapsed=el;S.draw(1/60,e);if(el<hits[k]-1/120)continue;rows.push([mv+(ag?k+1:''),far(),(k?m.shape2:m.shape).range]);k++;}
  e.attack=null;e.state='idle';for(let i=0;i<50;i++)S.draw(1/60,e);}
 const off=rows.filter(r=>Math.abs(r[1]-r[2])>.12);T(rows.length===5&&!off.length,`${name}: 맞는 거리 = 무기 끝 `+rows.map(r=>`${r[0]} ${r[2]}/${r[1].toFixed(2)}`).join(' '));
 T(rows.every(r=>r[2]<r[1]+.25&&r[2]>r[1]-.25),`${name}: 무기가 안 닿는 데서 맞거나, 닿는데 안 맞는 일이 없음`);
 if(key==='l303-boss')T(echo===3&&!!M.twin.again,`${name}: 잔상은 첫 대와 같은 자리를 친다 ${echo}`);
 if(KEEP[key])T(JSON.stringify(['chop','sweep','twin','crush'].map(k=>M[k].k))===JSON.stringify(KEEP[key])&&M.chop.windup===.75&&M.sweep.windup===1.05&&M.twin.windup===.85&&M.crush.windup===1.5,`${name}: 세기와 때는 그대로`);}
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
