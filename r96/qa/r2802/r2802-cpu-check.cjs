// R2802 옆모습이 납작하거나 팔을 들 때 옷이 찢어지던 몹 여섯을 다시 깎은 입체 몸의 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2802-cpu-check.cjs <종류>
//  공격은 팔을 치켜드는 대신 몸을 뒤로 당겼다가 뻗는다(옷자락이 찢어지지 않음). 서 있는 첫 자세와 공격 첫 자세의 키가 같은지도 ../r2801/fold.cjs 로 본다.
const L=[
 {kind:'relief152',name:'성벽 침식 봉인병',zone:'hando01',glb:'assets/mob3d/r2802-hando01-wall-erosion-seal-soldier.glb',art:'assets/r1395/108-hando01-wall-erosion-seal-soldier/',sit:true,turn:35},
 {kind:'relief200',name:'칠판을 벗어난 글씨',zone:'u201',glb:'assets/mob3d/r2802-chalk-escaped-writing.glb',art:'assets/r1394/03-chalk-escaped-writing/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief203',name:'다시 일으켜 세워진 도전자',zone:'u201',glb:'assets/mob3d/r2802-re-raised-challenger.glb',art:'assets/r1394/18-re-raised-challenger/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief165',name:'은폐기록 연결체',zone:'murder04',glb:'assets/mob3d/r2802-concealed-record-link.glb',art:'assets/r1395/119-murder04-concealed-record-link/',turn:50},
 {kind:'trialConnector',name:'기계재판 연결자',zone:'cult06',glb:'assets/mob3d/r2802-cult06-machine-trial-connector.glb',art:'assets/r1392/20-machine-trial-connector/',others:['죄책감 압축결정','EGO 구속 연결자','기계화 기억이주 연결자'],turn:50},
 {kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',samong:'sz115-S03-3',glb:'assets/mob3d/r2802-samong-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',sit:true,others:['흑백 잔상의 투사'],turn:50},
];
require('../mob3d/hull.cjs')('R2802',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
