// R2802 옆모습이 납작하거나 팔을 들 때 옷이 찢어지던 몹 17종을 다시 깎은 입체 몸의 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2802-cpu-check.cjs <종류>
//  공격은 팔을 치켜드는 대신 몸을 뒤로 당겼다가 뻗는다(옷자락이 찢어지지 않음). 서 있는 첫 자세와 공격 첫 자세의 키가 같은지도 ../r2801/fold.cjs 로 본다.
const L=[
 {kind:'relief208',name:'불면병동 무안 환자',zone:'u201',glb:'assets/mob3d/r2802-insomnia-faceless-patient.glb',art:'assets/r1394/24-insomnia-faceless-patient/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief152',name:'성벽 침식 봉인병',zone:'hando01',glb:'assets/mob3d/r2802-hando01-wall-erosion-seal-soldier.glb',art:'assets/r1395/108-hando01-wall-erosion-seal-soldier/',sit:true,turn:35},
 {kind:'relief200',name:'칠판을 벗어난 글씨',zone:'u201',glb:'assets/mob3d/r2802-chalk-escaped-writing.glb',art:'assets/r1394/03-chalk-escaped-writing/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief203',name:'다시 일으켜 세워진 도전자',zone:'u201',glb:'assets/mob3d/r2802-re-raised-challenger.glb',art:'assets/r1394/18-re-raised-challenger/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief239',name:'결말 접합체',zone:'u201',glb:'assets/mob3d/r2802-ending-splice.glb',art:'assets/r1394/11-ending-splice/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief252',name:'성벽과 시곗바늘의 잔해',zone:'u201',glb:'assets/mob3d/r2802-wall-clockhand-wreck.glb',art:'assets/r1394/13-wall-clockhand-wreck/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief119',name:'기계화 감옥 공명기사',zone:'kair07',glb:'assets/mob3d/r2802-mechanized-prison-knight.glb',art:'assets/r1452/15-mechanized-prison-knight/',sit:true,turn:50},
 {kind:'relief163',name:'공실 표기 잔재',zone:'murder04',glb:'assets/mob3d/r2802-murder04-vacancy-mark-remnant.glb',art:'assets/r1395/117-murder04-vacancy-mark-remnant/',sit:true,turn:50},
 {kind:'relief205',name:'규칙을 어기지 않는 마네킹',zone:'u201',glb:'assets/mob3d/r2802-rule-keeping-mannequin.glb',art:'assets/r1394/20-rule-keeping-mannequin/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief193',name:'기운 누더기 골렘',zone:'u201',glb:'assets/mob3d/r2802-patched-rag-golem.glb',art:'assets/r1394/17-patched-rag-golem/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'u201',glb:'assets/mob3d/r2802-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'fallenSentinel',name:'중간보스 · 쓰러진 수호병',zone:'ep1a09b',glb:'assets/mob3d/r2802-fallen-sentinel.glb',art:'assets/r1395/212-fallen-sentinel-mid/',sit:true,others:['쓰러진 수호병','쓰러진 수호병 증원','거미줄에 묶인 수호병','되살아난 수호기사','보라검 추격천사'],turn:50},
 {kind:'relief199',name:'얼굴 없는 학생',zone:'u201',glb:'assets/mob3d/r2802-faceless-student.glb',art:'assets/r1452/21-faceless-student/',samong:'sz115-S06-1',sit:true},
 {kind:'relief165',name:'은폐기록 연결체',zone:'murder04',glb:'assets/mob3d/r2802-concealed-record-link.glb',art:'assets/r1395/119-murder04-concealed-record-link/',turn:50},
 {kind:'clockworkScavenger',name:'태엽 수집자',zone:'ep1b09',glb:'assets/mob3d/r2802-ep1b09-clockwork-scavenger.glb',art:'assets/r1452/08-clockwork-scavenger/',sit:true,turn:50},
 {kind:'trialConnector',name:'기계재판 연결자',zone:'cult06',glb:'assets/mob3d/r2802-cult06-machine-trial-connector.glb',art:'assets/r1392/20-machine-trial-connector/',others:['죄책감 압축결정','EGO 구속 연결자','기계화 기억이주 연결자'],turn:50},
 {kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',samong:'sz115-S03-3',glb:'assets/mob3d/r2802-samong-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',sit:true,others:['흑백 잔상의 투사'],turn:50},
];
require('../mob3d/hull.cjs')('R2802',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
