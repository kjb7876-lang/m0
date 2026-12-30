// R3453·R3454: 아직 2D 로 나오던 일반 몹 열일곱의 새 3D(사용자 2026-12-30 "모든몹은 고품질 3d화해서 나와야해").
//  감정의 탑 층마다의 몹 열넷(사몽 S-04) + 중간보스와 이름이 같은 한도의 순찰 몹 셋. 원화는 그 몹이 원래 쓰던 2D 시트.
//  ram 팔 없이 몸째 들이받거나 문·주먹이 몸에서 나오는 몸, flat 상자·통 모양이라 덜 납작하게 쓰러지는 몸의 높이.
//  쓰기: node r3454-cpu-check.cjs [종류]
'use strict';const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..')+'/';
const T='assets/r1463/tm/',D={H:[1.1,2.2],tri:[5000,14000],arm:true,turn:40};
const t=(kind,name,no,glb,x={})=>({kind,name,zone:'u201',samong:'sz115-S04-'+no,glb:'assets/mob3d/r3454-'+glb+'.glb',art:T+String(no).padStart(2,'0')+'/',artFile:'walk_side6.webp',...D,...x});
const h=(kind,name,zone,nat,glb,art,x={})=>({kind,name,zone,nat,glb:'assets/mob3d/r3453-'+glb+'.glb',art,artFile:'walk_side6.webp',...D,sit:true,...x});
const L=[
 t('emoReceipt','젖은 배달 영수증의 잔영',1,'wet-receipt'),
 t('emoMailbox','번호 없는 우편함 인식기',2,'mailbox-scanner',{ram:true,flat:.80}),
 t('emoDiner','4층 식당 · 규칙을 어기지 않는 마네킹',3,'fourth-floor-mannequin',{sit:true}),
 t('emoVoices','구하지 못한 목소리',4,'unsaved-voices'),
 t('emoBottle','기억을 담은 유리병',5,'memory-bottle',{ram:true,flat:.80}),
 t('emoPortrait','박제된 비겁한 초상',6,'coward-portrait',{turn:50}),
 t('emoSprinter','무너지는 복도의 질주자',7,'corridor-sprinter',{flat:.80}),
 t('emoHut','판자로 지은 빈집',8,'plank-hut',{flat:.80}),
 t('emoPages','검은 빗물의 기록지',9,'rain-pages'),
 t('emoAudience','같은 미소의 관객',10,'smiling-audience',{flat:.80}),
 t('emoHusk','빼앗긴 이능의 껍데기',11,'stolen-husk'),
 t('emoWall','눈먼 벽의 두드림',12,'blind-wall',{ram:true,turn:50}),
 t('emoTinder','기억을 태우는 땔감',13,'memory-tinder'),
 t('emoThrone','빈 의자의 제물',14,'empty-throne',{sit:true,flat:.80}),
 h('handoDevourer','의존 신호 포식자','hando01','h101-s2','signal-devourer','assets/r1395/109-hando01-dependence-signal-devourer/',{flat:.80}),
 h('handoCarrier','코어 운반 집행자','hando02','h102-s2','core-carrier','assets/r1390/01-core-carrier-executor/'),
 h('handoReplica','환수검 모조체','hando03','h103-s1','spirit-replica','assets/r1395/114-hando03-spirit-sword-replica/'),
 // R3455 무한생존 S-07 의 몹(원화 한 장에 열두 칸)
 {...D,kind:'emoSix',name:'여섯 물건의 그림자',zone:'u201',samong:'sz115-S-07',glb:'assets/mob3d/r3455-six-things-shadow.glb',art:'assets/r1179/mobs/',artFile:'m081.webp',flat:.70},
 // R3456 무한생존에서만 떼로 나오는 상위수문장(이야기에서는 보스라 제 보스 모델이 그대로)
 ...[['57','kair09','159-kair09'],['58','kair10','166-kair10'],['59','kair02','173-kair02']].map(([n,z,f])=>({...D,kind:'crowdGate'+n,name:'상위수문장 '+n,zone:z,sv:true,glb:`assets/mob3d/r3456-upper-gatekeeper-${n}.glb`,art:`assets/r1395/${f}-upper-gatekeeper-${n}/`,artFile:'walk_side6.webp',flat:.95})),
];
module.exports=L;if(require.main===module){
 let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
 const s=fs.readFileSync(R+'client-source/mob-3d-hf-r1410.js','utf8'),M=fs.readFileSync(R+'client-source/mob3d-master-r1396.js','utf8'),names=['samong-shades-r200.js','samong-r103.js'].map(f=>fs.readFileSync(R+'client-source/'+f,'utf8')).join('\n');
 for(const m of L){ok(new RegExp('^ '+m.kind+":\\{glb:'"+m.glb.replace(/[./]/g,'\\$&')+"',name:'"+m.name+"'",'m').test(s),'표 '+m.kind);ok(M.includes("EXTRA['r1410:"+m.kind+"']='3d'"),'켜짐 '+m.kind);if(m.samong)ok(names.includes(m.name),'이름이 게임 이름과 같음 '+m.name);ok(fs.existsSync(R+'runtime-text/'+m.glb)&&fs.statSync(R+'runtime-text/'+m.glb).size<760000,'파일 '+m.glb);}
 // 이름이 같은 중간보스는 제 보스 모델 그대로(이 셋은 그 지역의 순찰 몹만)
 for(const m of L.filter(x=>x.nat)){const row=(s.match(new RegExp('^ '+m.kind+':.*$','m'))||[''])[0],o=row.match(/nat:\/(.+?)\/[,}]/);ok(o&&new RegExp(o[1]).test(m.nat)&&!new RegExp(o[1]).test('mb-'+m.zone)&&!new RegExp(o[1]).test(''),'순찰만 고름 '+m.kind);}
 // 떼로 나오는 상위수문장은 무한생존에서만 이 모델: 이야기에서는 고르지 않는다
 {const g=s.match(/const notNat=\(k,e\)=>\{.*\};/);ok(g,'고르는 자리');if(g)for(const m of L.filter(x=>x.sv)){const f=v=>new Function('NEW3D','sv3',g[0]+'return notNat;')({[m.kind]:{sv:true},x:{}},()=>v);ok(f(false)(m.kind,{nativeId:'kair-elite-57'})===true&&f(true)(m.kind,{nativeId:'kair-elite-57'})===false&&f(false)('x',{})===false,'무한생존에서만 '+m.kind);ok(new RegExp('^ '+m.kind+':.*,sv:true\\}','m').test(s),'표에 무한생존 표시 '+m.kind);}}
 // 번호가 빠진 시간수문장 우두머리도 제 모델
 {const g=s.match(/const gateName=e=>\{.*\};/);ok(g,'수문장 이름');if(g){const f=new Function(g[0]+'return gateName;')();ok(f({nativeId:'kair-guardian-07',name:'시간수문장 우두머리'})==='시간수문장 07','번호 되찾음');ok(f({nativeId:'kair-guardian-43',name:'시간수문장 43 우두머리'})==='시간수문장 43','우두머리 뗌');ok(f({nativeId:'kair-guardian-07',name:'시간핵의 명령 파동'})===null,'다른 몹은 그대로');ok(f({nativeId:'kair-elite-51',name:'상위수문장 51'})===null&&f(null)===null,'상위수문장·빈 값 그대로');}}
 console.log(bad?'R3454 표 FAIL '+bad:'R3454 표 PASS '+n);
 const only=process.argv[2],Q=only?L.filter(m=>m.kind===only):L;if(!bad||only)require('../mob3d/hull.cjs')('R3454',__filename,L);
 if(!bad&&!only)require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.filter(m=>!m.ram).map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});}
