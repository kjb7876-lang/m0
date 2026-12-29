// R3451~R3469: 사몽·사몽역행에서 다른 테마의 몹을 빌려 세우던 자리의 전용 몸 열아홉(사용자 2026-12-28 "그테마서사에는 그테마서사몹만 나와야함 … 나머지는 퀄높여서 제작후 적용"). 원화는 그 장에 원래 있던 2D 시트.
//  shoot 쏘는 몸(기계 병기, 공격 = 겨눴다가 반동), ram 팔 없이 몸째 찍거나 들이받는 몸과 포신이 늘 앞에 나와 있어 뻗기 검사가 집게를 못 재는 거수(대신 치는 동안 가장 크게 휘두른 곳이 키의 .30배 넘게 움직이는지 본다), flat 상자·통 모양이라 다리만 주저앉는 몸의 쓰러진 높이.
//  쓰기: node r3451-cpu-check.cjs [종류]
const S='assets/r1188/shades/',C='assets/r1189/shades/',U='assets/r1545/shades/',M='assets/r380/mobs/',D={H:[1.1,2.2],tri:[8000,14000],sit:true,arm:true,turn:40};
const q=(kind,name,samong,glb,art,artFile,x={})=>({kind,name,zone:'u201',samong,glb:'assets/mob3d/r3451-'+glb+'.glb',art,artFile,...D,...x});
const L=[
 q('samMannequin','식탁의 마네킹 잔영','sz115-S01-1','table-mannequin',S,'mannequin.webp'),
 q('samPaperChild','면도날 종이 아이','sz115-S02-1','razor-paper-child',U,'paper-child.webp'),
 q('samMirrorShade','관람석 거울의 잔영','sz115-S03-1','audience-mirror',U,'mirror-shade.webp'),
 q('samInformant','호외 신문의 밀고자 잔영','sz115-S05-1','extra-informant',U,'extra-informant.webp'),
 q('samClockwork','폐선로 태엽 군단병','sz115-S06-1','clockwork-legionary',C,'clockwork-legionary.webp'),
 q('samPulse','펄스 척후병','sz115-S06-1','pulse-raider',M,'dys-pulse-raider-v2-walk-d1.webp',{shoot:true}),
 q('samDisc','원반 포획체','sz115-S06-1','disc-catcher',M,'dys-disc-v2.webp',{shoot:true,sit:false,flat:.76}),
 q('samSac','포낭 곡사체','sz115-S06-1','sac-mortar',M,'dys-sacshell-v1.webp',{shoot:true,flat:.76}),
 q('samBehemoth','심해 연산거수','sz115-S06-1','abyss-behemoth',M,'dys-behemoth-v1.webp',{ram:true,flat:.76}),
 q('samGunner','중장 광선포병','sz115-S06-1','siege-gunner',M,'dys-siege-gunner-v2-walk-d1.webp',{shoot:true}),
 q('samPrism','프리즘 저격병','sz115-S06-1','prism-stalker',M,'dys-prism-stalker-v2-walk-d1.webp',{shoot:true}),
 q('samTurnstile','녹슨 개찰구 수집체','sz115-RA-1','rusted-turnstile',M,'reverse-ra-new-v1.webp',{old:['r1322:turnstile'],oldGlb:'assets/r1322/mob-rusted-turnstile-3d.glb',ram:true,flat:.76}),
 q('samClockhand','카이로 회랑의 시계침 수문장 잔영','sz115-RB-1','clockhand-warden',C,'clockhand-warden.webp',{others:['시간수문장 01']}),
 q('samStamp','재주문 도장체','sz115-RC-1','reorder-stamp',M,'reverse-rc-stamp-v1-right.webp',{src:[M+'reverse-rc-stamp-v1-left.webp'],ram:true,flat:.76}),
 q('samParade','승전식 제복 마네킹 잔영','sz115-RE-1','parade-mannequin',C,'parade-mannequin.webp'),
 q('samFishhook','낚싯바늘 원고지 망령','sz115-RF-1','fishhook-manuscript',C,'fishhook-manuscript.webp'),
 q('samTrumpet','일곱 나팔의 빈 소매 잔영','sz115-RG-1','empty-sleeve-trumpet',U,'empty-sleeve-trumpet.webp'),
 q('samFurnace','검은 공방의 용광로 박제공 잔영','sz115-RG-1','furnace-taxidermist','assets/r200/shades/','furnace-taxidermist.webp'),
 q('samWire','검은 제단의 전선 망자 잔영','sz115-RG-1','wire-bound-dead',C,'wire-bound-dead.webp'),
];
async function sweep(R){const fs=require('fs'),path=require('path'),RT=path.join(__dirname,'../../runtime-text/'),{MeshoptDecoder:D}=await import(require('url').pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await D.ready;let bad=0;
 for(const m of R){const M=await require('../r1792/skin.cjs').open(fs.readFileSync(RT+m.glb),D),y=M.pose('Idle',0).map(p=>p[1]).sort((a,b)=>a-b),H=y[y.length-1]-y[0],a=M.pose('Attack',.40),b=M.pose('Attack',.52),d=a.map((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1],p[2]-b[i][2])).sort((x,y)=>x-y),q=d[Math.floor(d.length*.98)]/H;if(q<.30){bad++;process.exitCode=1;console.log('FAIL 휘두름 '+q.toFixed(2)+' '+m.name);}}console.log(bad?'휘두름 FAIL '+bad:'휘두름 PASS '+R.length);}
module.exports=L;
if(require.main===module){require('../mob3d/hull.cjs')('R3451',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);const near=L.filter(m=>!m.shoot&&!m.ram);return require('../r2805/reach.cjs')(near.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS '+near.length);return sweep(L.filter(m=>m.ram));});});}
