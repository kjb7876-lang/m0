// R4429: 게임에서 보이는 키(R2657 키 표)로 세웠을 때, 네 공격이 닿는 순간 무기 끝이 몸 가운데에서 몇 칸 나가는지 잰다(Node, GPU 없음)
//  검사 무대의 기본 키는 2.6칸이라, 실제로 4.47칸인 레비아탄의 뱀이 영웅(1.67칸 앞)을 넘어 뒤쪽 바닥을 무는 것을 놓쳤다.
//  내리찍기·두 번 치기·덮치기 1.7~2.45칸, 휩쓸기 1.8~2.85칸 (옆에서 본 그림)
//  node real-reach-cpu-check.cjs     ONLY=이름표,이름표     PROBE=1 이면 재기만 한다
'use strict';
const {stage}=require('../r1590/stage.cjs');
const WHO={leviathan:['ep1b03','호텔 부매니저 · 레비아탄'],kitchenOverseer:['ep1b04','폐기주방 감독'],beelzebub:['ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'],stageDirector:['ep1b05','심장빛 무대감독'],seoyun:['ep1b05','붉은 하이힐의 서윤'],ledgerWatcher:['ep1b06','금고 장부감시자'],mammonAdult:['ep1b06','회장에게 고용된 총지배인 · 맘몬'],thornWarden:['ep1b06b','겨울숲 가시파수'],mammonBoy:['ep1b06b','소년이 된 총지배인 · 맘몬'],flameKnight:['ep1b07','호텔 화염기사'],wrathEar:['ep1b07','불을 지른 청소부 · 분노의 귀'],corpseBodyguard:['ep1b08','흑마법사의 시체경호체'],hotelChairman:['ep1b08','백색 정장의 호텔 그룹 회장'],computeCore:['ep1b09','생체부트로더 연산핵'],cyborgChairman:['ep1b09','사이보그 회장 · 생체 부트로더'],warmanager:['u201','제4단계 전쟁관리자'],mercy:['u202','제8단계 자비 교정관'],memcensor:['u204','기계화 제12단계 기억 검열기'],reversal:['u205','제14단계 역전 관리자'],core:['u206','제17단계 중앙이주 코어'],gateframe:['u203','기억의 문 수호 프레임'],controller:['u203','컨트롤러 · 기억의 문'],goblinchief:['last305','고블린 추장'],puppetmist:['last302','꼭두각시 실안개'],bulmyeongwi:['last303','불면귀'],firstcmd:['kair01','최초명령 코어 오염체'],restharvest:['kair04','휴식 수확관 · 과로의 수문장'],gate01:['kair05','대수문장 01'],gate02:['kair06','대수문장 02'],gate04:['kair07','대수문장 04'],gravekeeper:['kair09','망각 묘지기 · 삭제된 선택'],gate05:['kair08','대수문장 05'],gate06:['kair10','대수문장 06'],arbelia:['kair02','아르벨리아를 묶은 변조 명령'],sirenmor:['kair03','세이렌 모르'],signaldevourer:['hando01','의존 신호 포식자'],corecarrier:['hando02','코어 운반 집행자']};
const MOVES={chop:[.75,.14,1],sweep:[1.05,.18,1.25],twin:[.85,.14,1.35,.55],crush:[1.5,.14,2]},LIM={sweep:[1.8,2.85]},FAR=/* 코어 오염체의 사슬: 휩쓸기는 일부러 길고, 나머지는 공중에서 활처럼 불룩했다가 안쪽 바닥에 꽂혀 가장 먼 곳이 끝이 아니라 활등이다 */{firstcmd:{chop:[1.7,2.95],twin:[1.7,2.95],crush:[1.7,2.95],sweep:[2.85,5]}},STD=[1.7,2.45],only=process.env.ONLY?.split(',');
(async()=>{let n=0,bad=0;
for(const [kid,[zone,name]] of Object.entries(WHO)){if(only&&!only.includes(kid))continue;
 const S=await stage({kid,tall:true,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});S.W.player.x=1.4;S.W.player.y=-1.4;await S.ready(e);const L=S.live(),A=L.A,o=new S.T.Vector3();for(let i=0;i<40;i++)S.draw(1/60,e);
 let M=null;L.scene.traverse(q=>{if(q.isSkinnedMesh&&(!M||q.geometry.attributes.position.count>M.geometry.attributes.position.count))M=q;});const g=M.geometry.attributes;
 const far=()=>{L.scene.updateMatrixWorld(true);M.skeleton.update();let b=-9;for(let i=0;i<g.position.count;i++){const set=g.uv1?Math.round(g.uv1.getX(i)*32):0;if(set&&!(A.vis?.[set]>.01))continue;M.getVertexPosition(i,o).applyMatrix4(M.matrixWorld);b=Math.max(b,((o.x-e.x)-(o.z-e.y))/Math.SQRT2);}return b;};
 for(const [mv,[w,a,r,ag]] of Object.entries(MOVES)){const hits=ag?[w+a/2,w+a/2+ag]:[w+a/2],[lo,hi]=FAR[kid]?.[mv]||LIM[mv]||STD;
  e.attack={id:'r4093:'+mv,elapsed:0,angle:-Math.PI/4,castWindup150:hits[0],shape154:{shape:'capsule',range:2,windup:hits[0],active:(ag||0)+a/2,recovery:r},r4093:{move:mv,windup:w,active:a,recovery:r,again:ag||0}};e.state='attack';
  for(let el=0,k=0;k<hits.length;el+=1/60){e.attack.elapsed=el;S.draw(1/60,e);if(el<hits[k]-1/120)continue;const d=far(),ok=d>=lo&&d<=hi;n++;if(!ok)bad++;console.log((process.env.PROBE?'':ok?'ok   ':'FAIL ')+`${name} ${mv}${ag?k+1:''}: 닿는 순간 무기 끝이 몸 가운데에서 ${d.toFixed(2)}칸(${lo}~${hi})`);k++;}
  e.attack=null;e.state='idle';for(let i=0;i<50;i++)S.draw(1/60,e);}
}
console.log(`R4429 게임 키로 잰 닿는 거리: ${n-bad}/${n}${bad?' 실패 '+bad:' 모두 통과'}`);process.exit(bad&&!process.env.PROBE?1:0);})().catch(e=>{console.error(e);process.exit(1);});
