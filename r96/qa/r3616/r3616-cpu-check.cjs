// R3616 사몽·사몽역행 새 3D 소품 — CPU 검사(화면 검증 아님, GPU·실기기·자연 플레이 미검증).
//  사용자 2026-12-30 "소품들도 품질업 3d화하고 맵정도만투디로". 놓는 자리·발밑·막힘 자료는 그대로 두고 묶음 그림만 새로 구운 것으로 바꾼다.
//  ① 배포 연결  ② 덮은 방의 소품이 빠짐없이 새 그림인가(불꽃·벽과 하늘의 그림·사람만 옛 그림)  ③ 그림: 자리(윤곽)가 같고 결·명암이 나아졌나, 깔끔한가  ④ 끄기·깨진 자료  ⑤ 자료 회귀
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),CS=path.join(ROOT,'r96/client-source'),RT=path.join(ROOT,'r96/runtime-text'),MAIN='samong-props-3d-r3616.js';
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,900)));};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return '';}},html=rd(path.join(RT,'index.html')),at=f=>html.indexOf('<script src="./'+f+'"></script>'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const PACKS=[...html.matchAll(/<script src="\.\/(samong-set-r16[^"]+\.js)"><\/script>/g)].map(m=>m[1]).filter(f=>f!=='samong-set-r1620.js');
// 사몽·사몽역행의 모든 방(159곳)을 반드시 덮는다
const MUST=[/^sz1(15|62|73)-/];
// 게임과 같은 차례: 바꿔 끼우기 파일(목록·함수만) → 자료 꾸러미 → 꾸밈 틀이 모두 모은 뒤 apply(D)
function open(o={}){const store=new Map(o.store||[]),sb={console,localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))}};sb.window=sb;vm.createContext(sb);if(!o.bare)try{vm.runInContext(rd(path.join(CS,MAIN)),sb,{filename:MAIN});}catch(e){sb.__fail=String(e);}for(const f of PACKS)vm.runInContext(rd(path.join(CS,f)),sb,{filename:f});if(o.pre)o.pre(sb);
 const D={atlas:{},art:{},zone:{}};for(const k of[sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,...(sb.__STORYWORLD_SET_PACKS_R1620__||[])])for(const n of['atlas','art','zone'])for(const[a,b]of Object.entries(k?.[n]||{}))if(!(a in D[n]))D[n][a]=b;
 if(!o.bare)try{sb.__STORYWORLD_SAMONG_PROPS3D_R3616__.apply(D);}catch(e){sb.__fail=String(e);}return{sb,D};}
const O=open({bare:1}).D,W=open(),N=W.D,API=W.sb.__STORYWORLD_SAMONG_PROPS3D_R3616__,NEW='assets/r3616/';
const artsOf=(D,z)=>[...new Set((D.zone[z]?.props||[]).flatMap(q=>[q[0],q[3]?.alt,...(q[3]?.seq||[])]).filter(k=>k&&D.art[k]))],fresh=(D,k)=>D.atlas[D.art[k][0]][0].startsWith(NEW);
// ---- ① ----
{const s=rd(path.join(CS,MAIN)),man=JSON.parse(rd(path.join(ROOT,'r96/runtime-manifest.json'))),h=new Map(man.files.map(f=>[f.path,f.sha256])),dir=path.join(RT,NEW),L=fs.existsSync(dir)?fs.readdirSync(dir):[];
 ok('자료 꾸러미를 모두 찾았다',PACKS.length===21,PACKS.length);
 ok('배포 사본·목록 해시·index 태그',!!s&&rd(path.join(RT,MAIN))===s&&h.get(MAIN)===sha(Buffer.from(s))&&at(MAIN)>0);
 // r1620 검사가 '자료 꾸러미와 꾸밈 틀은 이어진 줄'을 지키므로 바꿔 끼우기는 그 앞에 서고, 꾸밈 틀이 자료를 모은 바로 뒤와 나중에 받은 꾸러미 뒤에 부른다
 const eng=rd(path.join(CS,'samong-set-r1620.js')),i0=eng.indexOf('__STORYWORLD_SET_PACKS_R1620__||[])merge(k);'),i1=eng.indexOf('props3d();'),i2=eng.indexOf('const stats=');
 ok('차례: 바꿔 끼우기 → 자료 꾸러미 → 꾸밈 틀이 모은 뒤 부른다',at(MAIN)>0&&PACKS.every(f=>at(f)>at(MAIN))&&at('samong-set-r1620.js')>at(MAIN)&&i0>0&&i1>i0&&i1<i2&&/__STORYWORLD_SAMONG_PROPS3D_R3616__\?\.apply\(D\)/.test(eng)&&/register:k=>\{merge\(k\);props3d\(\);/.test(eng),[i0,i1,i2]);
 const used=new Set(Object.values(N.atlas).map(a=>a[0]));ok('새 그림('+L.length+'장)은 배포 목록에 있고 해시가 같으며 모두 쓰인다',L.length>0&&L.every(f=>h.get(NEW+f)===sha(fs.readFileSync(path.join(dir,f)))&&used.has(NEW+f)),L.filter(f=>!used.has(NEW+f)));
 ok('새 그림을 가리키는 묶음은 파일이 있다',L.length>0&&[...used].filter(f=>f.startsWith(NEW)).every(f=>L.includes(f.slice(NEW.length))));
 ok('한 장 900KB 이하',L.length>0&&L.every(f=>fs.statSync(path.join(dir,f)).size<=900*1024));
 ok('공개 검증 기대 목록·CI 검사 줄',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(MAIN)&&rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('r96/qa/r3616/r3616-cpu-check.cjs'));}
// ---- ② ----
const zones=Object.keys(O.zone).filter(z=>MUST.some(r=>r.test(z))),fire=k=>/^(s[45]_fire\d(_[nw])?[a-f]|s2_(chalkwall\d|guardshade)_[nw]|re_smudge_n|ra_blacksun_n|rg_michaela)$/.test(k);   // 타는 불꽃 여섯 장, 벽·하늘에 그린 그림(번진 분필 얼룩·비친 그림자·유리에 문지른 자국·검은 해), 소품이 아닌 사람(미카엘라)은 옛 그림 그대로
ok('반드시 덮는 방이 있다('+zones.length+'곳)',zones.length===159&&zones.length===Object.keys(O.zone).length);
{const bad=zones.flatMap(z=>artsOf(O,z).filter(k=>!fresh(N,k)).map(k=>z+':'+k));ok('그 방들의 소품 묶음은 모두 새 것이다',zones.length>0&&!bad.length,bad);}
// ---- ③ ----
const arts=Object.keys(O.art).filter(k=>fresh(N,k)&&!fire(k));
{const q={};for(const k of arts){const g=(D,a)=>[D.atlas[a[0]][0],a[1],a[2],a[3],a[4],1];q[k]={old:g(O,O.art[k]),new:g(N,N.art[k]),mir:null,cast:null};}
 const run=f=>{try{return JSON.parse(cp.execFileSync('python3',[path.join(__dirname,f),RT],{input:JSON.stringify(q),maxBuffer:1<<28}).toString());}catch(e){ok(f+' 가 돈다',false,String(e).slice(0,300));return {};}};
 const S=run('shape-check.py'),L=Object.entries(run('../r3615/look-check.py')),bad=f=>L.filter(([,v])=>f(v)).map(([k,v])=>[k,v]),med=f=>{const s=L.map(([,v])=>f(v)).sort((a,b)=>a-b);return s[s.length>>1];},SE=Object.entries(S);
 ok('새 그림판의 크기가 자료와 같다',arts.length>0&&SE.length===arts.length&&SE.every(([k,v])=>v.size[0]===O.atlas[O.art[k][0]][1]&&v.size[1]===O.atlas[O.art[k][0]][2]));
 const st=SE.filter(([,v])=>v.same);ok('옛 그림이 그대로 남은 소품이 없다('+arts.length+'종)',SE.length>0&&!st.length,st.map(v=>v[0]));
 const sh=SE.filter(([,v])=>v.iou<.80||v.foot>5||v.side>5);ok('윤곽·바닥·좌우 끝이 옛 자리와 같다(겹침 80% 이상, 끝 2.5px 안)',SE.length>0&&!sh.length,sh);
 ok('흰 테가 없다',L.length>0&&!bad(v=>v.halo>.12).length,bad(v=>v.halo>.12));
 ok('떠 있는 찌꺼기가 옛 그림보다 늘지 않는다(둘 이하이거나 옛 것 이하)',L.length>0&&!bad(v=>v.bits>Math.max(2,v.bits0)).length,bad(v=>v.bits>Math.max(2,v.bits0)));
 ok('겉면 결이 살아났다: 잔결 대비가 옛 그림의 1.25배 이상(가운데 값)',L.length>0&&med(v=>v.detail/v.detail0)>=1.25,L.length?med(v=>v.detail/v.detail0):0);
 ok('덩어리 명암이 옛 그림보다 또렷하다(가운데 값 1.1배 이상), 평균 밝기는 옛 것의 .75~1.35배',L.length>0&&med(v=>v.range/v.range0)>=1.1&&!bad(v=>v.mean/v.mean0<.75||v.mean/v.mean0>1.35).length,{med:L.length?med(v=>v.range/v.range0):0,bad:bad(v=>v.mean/v.mean0<.75||v.mean/v.mean0>1.35)});}
// ---- ④ ----
const J=JSON.stringify,off=v=>open({store:[['storyworld.r3615.props3d',v]]}).D;
ok('끄면 옛 그림 그대로(이야기 소품과 같은 스위치)',!!API&&J(off('{"on":false}').atlas)===J(O.atlas));ok('저장값이 깨져도 켠 채로 연다',!!API&&J(off('{깨짐').atlas)===J(N.atlas));
{const e=open({pre:sb=>{const k=[sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,...sb.__STORYWORLD_SET_PACKS_R1620__];const p=k.find(p=>Object.keys(p.atlas||{}).some(a=>N.atlas[a][0].startsWith(NEW)));if(p){const a=Object.keys(p.atlas).find(a=>N.atlas[a][0].startsWith(NEW));p.atlas[a]=[p.atlas[a][0],7,7,2];sb.__hurt=a;}k.push(null);sb.__STORYWORLD_SET_PACKS_R1620__.push(null,{});}});
 ok('자료와 크기가 다른 묶음은 옛 그림을 쓰고, 빈 꾸러미에도 멈추지 않는다',!!API&&!!e.sb.__hurt&&!e.sb.__fail&&!e.D.atlas[e.sb.__hurt][0].startsWith(NEW),[e.sb.__fail,e.sb.__hurt]);}
// ---- ⑤ ----
ok('놓는 자료(자리·발밑·원점·막힘)는 한 글자도 바뀌지 않는다',!!API&&J(N.art)===J(O.art)&&J(N.zone)===J(O.zone)&&Object.keys(O.atlas).every(a=>J(O.atlas[a].slice(1))===J(N.atlas[a].slice(1))));
const f=rows.filter(v=>!v).length;console.log(f?`실패 ${f}/${rows.length}`:`통과 ${rows.length}/${rows.length}`);process.exit(f?1:0);
