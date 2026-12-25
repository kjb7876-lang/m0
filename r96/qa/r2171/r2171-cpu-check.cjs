// R2171 CPU 검사 — 무한생존 일기토(포탈 보스전) 문이 열릴 때 그 보스의 시트만, 빠짐없이 미리 받는가(mob-dir-art-r1377 warmDuel).
//  ① 이름이 서로 포함되기만 해도 맞는 것으로 봐서 '총지배인'(사몽역행 RB)이 맘몬 둘의 시트를, '미카엘라'가 악성 사념체 시트를 받던 것
//  ② 사몽 보스 전용 표('@samongboss:<이름>')는 열쇠가 '@' 로 시작해 아예 빠지던 것(처음 나올 때 옛 그림)
//  진짜 자료 파일과 진짜 일기토 명단을 읽는다. 정상·경계(같은 이름 두 지역, '중간보스 · ' 머리말, 이름 없음, 표 없는 보스)·회귀(동쪽 보스는 제 시트를 모두 받음).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let bad=0;const ok=(c,m,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||x===undefined?'':' '+JSON.stringify(x)));};
const rd=f=>fs.readFileSync(path.join(R,f),'utf8'),SRC=rd('client-source/mob-dir-art-r1377.js');
ok(rd('runtime-text/mob-dir-art-r1377.js')===SRC,'두 벌(client-source·runtime-text)이 같다');
const got=[];const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,Set,RegExp,Date,console,setInterval(){},setTimeout(){},localStorage:{getItem:()=>null,setItem(){}},room:{id:'dist00',enemies:[]},time:0,readyImage:()=>null,addImage:p=>{got.push(p);}};
c.window=c;vm.createContext(c);
const html=rd('runtime-text/index.html'),order=['mob-dir-art-r1377-data.js','mob-dir-art-r1377.js','mob-2d-r1395-data.js','mob-2d-r1452-data.js','mob-2d-r1454-data.js','samong-boss-dots-r2185-data.js','samong-boss-dots-r1464-data.js'].sort((a,b)=>html.indexOf('./'+a)-html.indexOf('./'+b));
for(const f of order)vm.runInContext(rd('client-source/'+f),c,{filename:f});
const D=c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,A=c.__STORYWORLD_MOB_DIR_ART_R1377__;
const sheets=r=>[...new Set(Object.values(r?.sheets||{}).map(s=>s&&s.path).filter(Boolean).flatMap(p=>r.phaseDark?[p,r.phaseDark+p.slice(p.lastIndexOf('/')+1)]:[p]))].sort(),/* phaseDark = 2단계에서 어두워지는 제 시트 */same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const warm=(id,name,zone)=>{got.length=0;const n=A.warmDuel(id,name,zone);return {n,got:[...new Set(got)].sort()};};
// 명단: survival-wings-r1430.js 의 동·남·서
const W=rd('client-source/survival-wings-r1430.js'),list=k=>{const i=W.indexOf('const '+k+'=Object.freeze([');return [...W.slice(i,W.indexOf('\n',i)).matchAll(/\['([^']+)','([^']+)'/g)].map(m=>[m[1],m[2]]);};
const E=list('EAST'),SW=[...list('SOUTH'),...list('WEST')];ok(E.length>=25&&SW.length>=14,'일기토 명단을 읽었다('+E.length+'·'+SW.length+')');
// 동쪽: 제 이름 표의 시트를 모두 받고, 이름이 다른 표의 시트는 받지 않는다
const own=nm=>[...new Set(Object.entries(D).filter(([k,r])=>k[0]!=='@'&&r&&r.name===nm).flatMap(([,r])=>sheets(r)))].sort();
const miss=[],extra=[];for(const [id,nm] of E){const w=warm(id,nm,id),o=own(nm);if(o.some(p=>!w.got.includes(p)))miss.push(nm);
 const o2=new Set([...o,...Object.entries(D).filter(([k,r])=>r&&k.split('@')[0]===id).flatMap(([,r])=>sheets(r))]);const x=w.got.filter(p=>!o2.has(p));if(x.length)extra.push([nm,x.length]);}
ok(!miss.length,'동쪽 보스는 제 시트를 모두 미리 받는다',miss);ok(!extra.length,'동쪽 보스는 이름이 다른 몹의 시트를 받지 않는다',extra);
// 남·서(사몽): 엔진이 고르는 표(@samongboss 먼저, 없으면 @samong)를 모두 받고 그 밖은 받지 않는다
const sm=nm=>D['@samongboss:'+nm]||D['@samong:'+nm]||null,m2=[],x2=[];let has=0;
for(const [k,nm] of SW){const w=warm('sm1006:'+k,nm,'dist03'),o=sheets(sm(nm));if(o.length)has++;if(o.some(p=>!w.got.includes(p)))m2.push(nm);const x=w.got.filter(p=>!o.includes(p));if(x.length)x2.push([nm,x.length]);}
ok(has>=8,'사몽 전용 표가 있는 보스 '+has+'명');ok(!m2.length,'사몽 보스는 전용 시트를 모두 미리 받는다',m2);ok(!x2.length,'사몽 보스는 남의 시트를 받지 않는다',x2);
// 경계
const two=Object.entries(D).filter(([k,r])=>k[0]!=='@'&&r?.name==='발록 · 지옥의 문지기');ok(two.length>=2&&two.every(([,r])=>sheets(r).every(p=>warm('x','발록 · 지옥의 문지기',null).got.includes(p))),'지역을 몰라도 같은 이름의 표는 모두 받는다');
ok(same(warm('zz','중간보스 · 뿌리의 문지기','zz').got,own('뿌리의 문지기')),"'중간보스 · ' 머리말은 떼고 맞춘다");
ok(warm('없는-id','',null).n===0&&warm('없는-id','표에 없는 보스','없는곳').n===0&&warm(null,null,null).n===0,'이름이 비었거나 표에 없으면 아무것도 받지 않는다');
ok(warm('dist00','총지배인','dist00').got.every(p=>!sheets(sm('총지배인')).includes(p)),'사몽이 아닌 자리에서는 사몽 전용 표를 쓰지 않는다');
console.log(bad?'R2171 FAIL '+bad:'R2171 PASS');process.exit(bad?1:0);
