// R4428: 받아치기를 맞고 무너진 동안(kneelS 1.0~3.6초) 얼굴이 1.1칸쯤 앞에 선 영웅의 얼굴을 덮지 않는지 잰다(Node, GPU 없음)
//  비교잔영이 앞으로 엎어지며 가면이 영웅의 머리 자리에 정확히 겹쳐, 1초 동안 영웅의 얼굴과 어깨가 안 보였다.
//  얼굴 끝 = 그때 보이는 그림에서 머리 뼈에 붙은 꼭짓점 가운데 가장 앞(상대 쪽). 몸 가운데에서 .55칸을 넘지 않아야 한다
//  node kneel-face-cpu-check.cjs     ONLY=이름표,이름표     PROBE=1 이면 재기만 한다
'use strict';
const {stage}=require('../r1590/stage.cjs');
const WHO={crackedEcho:['ep1b03','금이 간 비교잔영'],leviathan:['ep1b03','호텔 부매니저 · 레비아탄'],kitchenOverseer:['ep1b04','폐기주방 감독'],beelzebub:['ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'],stageDirector:['ep1b05','심장빛 무대감독'],seoyun:['ep1b05','붉은 하이힐의 서윤'],ledgerWatcher:['ep1b06','금고 장부감시자'],mammonAdult:['ep1b06','회장에게 고용된 총지배인 · 맘몬'],thornWarden:['ep1b06b','겨울숲 가시파수'],mammonBoy:['ep1b06b','소년이 된 총지배인 · 맘몬'],flameKnight:['ep1b07','호텔 화염기사'],wrathEar:['ep1b07','불을 지른 청소부 · 분노의 귀'],corpseBodyguard:['ep1b08','흑마법사의 시체경호체'],hotelChairman:['ep1b08','백색 정장의 호텔 그룹 회장'],computeCore:['ep1b09','생체부트로더 연산핵','hips'/* 머리 없이 둥근 몸뿐이다 */],cyborgChairman:['ep1b09','사이보그 회장 · 생체 부트로더'],warmanager:['u201','제4단계 전쟁관리자'],mercy:['u202','제8단계 자비 교정관'],memcensor:['u204','기계화 제12단계 기억 검열기'],reversal:['u205','제14단계 역전 관리자'],core:['u206','제17단계 중앙이주 코어','chest'/* 머리 없이 둥근 몸뿐이다 */],gateframe:['u203','기억의 문 수호 프레임'],controller:['u203','컨트롤러 · 기억의 문'],goblinchief:['last305','고블린 추장'],puppetmist:['last302','꼭두각시 실안개'],bulmyeongwi:['last303','불면귀'],firstcmd:['kair01','최초명령 코어 오염체'],restharvest:['kair04','휴식 수확관 · 과로의 수문장'],gate01:['kair05','대수문장 01'],gate02:['kair06','대수문장 02'],gate04:['kair07','대수문장 04'],gravekeeper:['kair09','망각 묘지기 · 삭제된 선택'],gate05:['kair08','대수문장 05'],gate06:['kair10','대수문장 06'],arbelia:['kair02','아르벨리아를 묶은 변조 명령'],sirenmor:['kair03','세이렌 모르'],signaldevourer:['hando01','의존 신호 포식자'],corecarrier:['hando02','코어 운반 집행자'],phantomreplica:['hando03','환수검 모조체'],nightmareking:['hando03','EGO 강탈 악몽왕'],wrongwaywitness:['murder01','파란불 역주행 목격자'],nightAuditor:['murder02','공실장부 당직감사'],sealedCore:['murder04','진술 봉쇄 인과핵'],rooftopcustodian:['murder03','옥상 인과보관인'],blueexecutor:['murder03','파란불'],execcore:['cult06','기계재판 집행핵'],bioman:['cult05','ID 생체조 관리자'],netchoir:['cult02','네트워크 합창체'],chipfirewall:['cult01','칩 제단 방화벽','eye'],slothMan:['ep1b02','나태에 잠식된 남자']};
const MAX=.55,only=process.env.ONLY?.split(',');
(async()=>{let n=0,bad=0;
for(const [kid,[zone,name,face='head']] of Object.entries(WHO)){if(only&&!only.includes(kid))continue;
 const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});await S.ready(e);const L=S.live(),T=S.T,A=L.A,o=new T.Vector3(),c=new T.Vector3();S.draw(1/60,e);
 let M=null;L.scene.traverse(q=>{if(q.isSkinnedMesh&&(!M||q.geometry.attributes.position.count>M.geometry.attributes.position.count))M=q;});
 const g=M.geometry.attributes,hb=M.skeleton.bones.findIndex(b=>b.name===face),I=[];
 for(let i=0;i<g.position.count;i++){let b=0,w=-1;for(let j=0;j<4;j++){const z=g.skinWeight.getComponent(i,j);if(z>w){w=z;b=g.skinIndex.getComponent(i,j);}}if(b===hb)I.push(i);}
 const C=A.clips.kneelS;let worst=-9,when=0,seen=0;
 for(let t=1;t<=3.6;t+=.1){A.cur=C;A.off=null;A.update(0,{t});L.scene.updateMatrixWorld(true);M.skeleton.update();const R=A.bones.root.matrixWorld,q=R.clone().invert(),s=c.setFromMatrixColumn(R,0).length();
  for(const i of I){const set=Math.round(g.uv1.getX(i)*32);if(set&&!(A.vis?.[set]>.01))continue;seen++;M.getVertexPosition(i,o).applyMatrix4(M.matrixWorld).applyMatrix4(q);if(o.x*s>worst){worst=o.x*s;when=t;}}}
 n++;const ok=seen>0&&worst<=MAX;if(!ok&&!process.env.PROBE)bad++;console.log((ok?'ok  ':'FAIL')+` ${name}: 무너졌을 때 얼굴 끝이 몸 가운데에서 ${worst.toFixed(2)}칸(${when.toFixed(1)}초, 한도 ${MAX})`);}
console.log(`R4428 무너질 때의 얼굴: ${n-bad}/${n}`+(bad?' 실패 '+bad:' 모두 통과'));process.exit(bad?1:0);})();
