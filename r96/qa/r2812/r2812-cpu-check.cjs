// R2812 부조 인형으로 남아 있던 검은기둥 가고일 둘(첨탑 날개를 진 두 발, 지붕 머리의 네 발)과 발자국(허공의 구두 여섯), 태엽 수집자를 조각으로 다시 지은 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2812-cpu-check.cjs <종류>
require('../mob3d/hull.cjs')('R2812',__filename,[
 {kind:'pillarGargoyle',name:'검은기둥 가고일 수호자',zone:'dist05',glb:'assets/mob3d/r2812-dist05-black-pillar-gargoyle.glb',art:'assets/r1395/203-black-pillar-gargoyle-b/',others:['검은기둥 주문사','검은기둥의 순례악마','검은 소환 기둥'],sit:true,turn:35},
 {kind:'pillarGargoyleBeast',name:'검은기둥 가고일 수호자 2',zone:'dist05',glb:'assets/mob3d/r2812-dist05-black-pillar-gargoyle-beast.glb',art:'assets/r1395/202-black-pillar-gargoyle-a/',twin:'pillarGargoyle',sit:true,turn:45},
 {kind:'relief233',name:'정해진 시각에 도착하지 못한 발자국',zone:'ep1a10',glb:'assets/mob3d/r2812-late-footsteps.glb',art:'assets/r1394/06-late-footsteps/',samong:'sz115-S06-1',turn:35},
 {kind:'clockworkScavenger',name:'태엽 수집자',zone:'ep1b09',glb:'assets/mob3d/r2812-ep1b09-clockwork-scavenger.glb',art:'assets/r1452/08-clockwork-scavenger/',steps:true,sit:true,others:['강철 턱의 사이보그 개','걸어다니는 소형 로봇','설원 잠복 보행기'],turn:35},
 {kind:'relief193',name:'기운 누더기 골렘',zone:'u201',glb:'assets/mob3d/r2812-patched-rag-golem.glb',art:'assets/r1394/17-patched-rag-golem/',samong:'sz115-S06-1',sit:true,turn:50},
]);
