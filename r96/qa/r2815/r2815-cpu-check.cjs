// R2815 뭉개져 보이던 몹 셋(자비 교정관·새빛호텔 화재 기록·반복된 추락)을 새로 짓고, 여덟의 자세를 다듬은 것 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 ../r2805/reach.cjs. 한 종만: node r2815-cpu-check.cjs <종류>
const L=[
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'u201',glb:'assets/mob3d/r2815-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:'sz115-S06-1',turn:35},
 {kind:'relief239',name:'결말 접합체',zone:'u201',glb:'assets/mob3d/r2815-ending-splice.glb',art:'assets/r1394/11-ending-splice/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief207',name:'박수치는 객석의 잔영',zone:'u201',glb:'assets/mob3d/r2815-applause-stand-afterimage.glb',art:'assets/r1394/25-applause-stand-afterimage/',samong:'sz115-S06-1',turn:35},
 {kind:'relief158',name:'백은 없는 그림자',zone:'hando03',glb:'assets/mob3d/r2815-shadow-without-white.glb',art:'assets/r1390/03-shadow-without-white/',turn:45},
 {kind:'relief166',name:'옥상으로 돌아온 기억 잔향',zone:'murder03',glb:'assets/mob3d/r2815-murder03-rooftop-memory-echo.glb',art:'assets/r1395/120-murder03-rooftop-memory-echo-1/',turn:40},
 {kind:'relief150a',name:'시간핵의 명령 파동 1',zone:'kair03',glb:'assets/mob3d/r2815-kair03-timecore-order-wave-1.glb',art:'assets/r1395/105-kair03-timecore-order-wave-1/',twin:'relief150',turn:45},
 {kind:'relief231',name:'붉은 교정 표시',zone:'u201',glb:'assets/mob3d/r2815-red-correction-mark.glb',art:'assets/r1394/15-red-correction-mark/',samong:'sz115-S06-1',turn:40},
 {kind:'gate48',name:'시간수문장 48',zone:'kair02',glb:'assets/mob3d/r2815-kair02-time-gatekeeper-48.glb',art:'assets/r1395/180-kair02-time-gatekeeper-48/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'relief175',name:'기계화 제8단계 자비 교정관',zone:'cult02',glb:'assets/mob3d/r2815-mercy-corrector.glb',art:'assets/r1452/17-mechanized-stage8-mercy-corrector/',sit:true,arm:true,turn:35},
 {kind:'relief162',name:'새빛호텔 화재 기록의 잔향',zone:'murder02',glb:'assets/mob3d/r2815-saebit-hotel-fire-echo.glb',art:'assets/r1452/11-saebit-hotel-fire-echo/',turn:40},
 {kind:'relief167',name:'반복된 추락의 인과 잔향',zone:'murder03',glb:'assets/mob3d/r2815-repeated-fall-causality-echo.glb',art:'assets/r1452/12-repeated-fall-causality-echo/',turn:35},
];
require('../mob3d/hull.cjs')('R2815',__filename,L);
// 옆자락(서 있을 때와 공격 첫 자세가 같은지)은 모두, 뻗기는 팔이나 창으로 때리는 몹만 본다.
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(['ending-splice', 'murder03-rooftop-memory-echo', 'mercy-corrector', 'saebit-hotel-fire-echo', 'repeated-fall-causality-echo', 'applause-stand-afterimage', 'shadow-without-white', 'torn-photo-wraith'].map(n=>'assets/mob3d/r2815-'+n+'.glb'));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS')});
