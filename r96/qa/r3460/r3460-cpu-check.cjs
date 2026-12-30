// R3460~: 본편에서 몹이 두 종뿐이던 열 지역에 한 종씩 새로 지은 3D 몹(사용자 2026-12-30 "본편은왜안했어? 이미충분?"·"응 조사하고 필요하면고품질로생성적용").
//  새 몹은 그 지역 몹의 자리에 선다(수·자리·체력·피해 그대로). 2D 원화는 없고, 3D 를 못 쓸 때는 그 자리 원래 몹의 색 변형이 보인다.
//  ram 팔 없이 몸째 들이받거나 문·머리로 치는 몸. 쓰기: node r3460-cpu-check.cjs [종류]
'use strict';const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..')+'/';
const D={H:[1.1,2.4],tri:[5000,14000],arm:true,turn:40,sit:true,artFile:'walk_side6.webp'};
const m=(kind,name,zone,glb,base,art,x={})=>({...D,kind,name,zone,base,glb:'assets/mob3d/r3460-'+zone+'-'+glb+'.glb',art:'assets/'+art+'/',...x});
const L=[
 m('homeWolf','피리에 홀린 늑대','last305','flute-wolf','숲 고블린','r1395/102-last305-forest-goblin',{ram:true,long:true}),
 m('homeHeap','버려진 시간의 모래 더미','kair03','sand-heap','시간핵의 명령 파동','r1395/105-kair03-timecore-order-wave-1',{ram:true}),
 m('homeRinger','인과의 고리지기','murder03','ring-keeper','옥상으로 돌아온 기억 잔향','r1395/120-murder03-rooftop-memory-echo-1'),
 m('homeFridge','녹슨 냉장고','ep1b02','rusted-fridge','곰팡이와 오물 봉투','r1395/062-ep1b02-mold-waste-sack',{ram:true,flat:.95}),
 m('homeSexton','종을 뒤집어쓴 성지기','dist03','bell-sexton','피냄새 추적자','r1395/052-dist03-scent-tracker'),
 m('homeBrazier','소환진 화로지기','dist06','brazier-priest','소환진 타락천사','r1466/r1395/206-summoning-fallen-angel'),
 m('homeImplant','이식 칩 신도','cult04','implant-devotee','소환좌 칩 수호체','r1392/12-summoning-seat-chip-keeper'),
 m('homeTrooper','검은 모래 침공병','kair01','black-sand-trooper','최초명령 훈련파동','r1395/104-kair01-first-order-drill-wave'),
 m('homeProofs','젖은 교정지를 뒤집어쓴 형상','murder01','wet-proofs','빗속 횡단보도의 기억 잔향','r1395/115-murder01-rain-crosswalk-echo-1'),
 m('homeDoor','닫히지 않는 7층 방화문','murder02','fire-door','지워진 CCTV 기록의 잔향','r1395/116-murder02-erased-cctv-echo-1',{ram:true,flat:.95}),
];
module.exports=L;if(require.main===module){
 let n=0,bad=0;const ok=(c,t)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+t);}};
 const s=fs.readFileSync(R+'client-source/mob-3d-hf-r1410.js','utf8'),M=fs.readFileSync(R+'client-source/mob3d-master-r1396.js','utf8'),T=fs.readFileSync(R+'client-source/theme-mobs-r3450.js','utf8');
 for(const q of L){ok(new RegExp('^ '+q.kind+":\\{glb:'"+q.glb.replace(/[./]/g,'\\$&')+"',name:'"+q.name+"'",'m').test(s),'표 '+q.kind);ok(M.includes("EXTRA['r1410:"+q.kind+"']='3d'"),'켜짐 '+q.kind);ok(T.includes("body:'"+q.kind+"'"),'자리 '+q.kind);ok(fs.existsSync(R+'runtime-text/'+q.glb)&&fs.statSync(R+'runtime-text/'+q.glb).size<760000,'파일 '+q.glb);}
 console.log(bad?'R3460 표 FAIL '+bad:'R3460 표 PASS '+n);
 const only=process.argv[2],Q=only?L.filter(q=>q.kind===only):L;if(!bad||only)require('../mob3d/hull.cjs')('R3460',__filename,L);
 if(!bad&&!only)require('../r2801/fold.cjs')(L.map(q=>q.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.filter(q=>!q.ram).map(q=>q.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});}
