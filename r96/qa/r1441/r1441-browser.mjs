// R1441 브라우저 검사(헤드리스 소프트웨어 렌더 — 그래픽·GPU·실기기 검증 아님).
//  지역마다 카메라를 옮겨 가며 실제 프레임에 그려진 장식 조형물을 재고(census-page.js) rules.mjs 로 본다:
//   ① 벽걸이 납작 그림은 뒷벽 .6칸 안 + 그 벽 기울기(±0.5)로 그려짐 ② 벽 가구는 뒷벽 1.2칸 안·띄움 0 ③ 그 밖 장식은 벽·바깥 속에 안 박힘(바깥 자연물 제외)·
//   원래 떠 있는 것 말고는 띄움 0 ④ 문·입구·제단 1칸 안·한 칸 복도에 장식 없음 ⑤ 판정(solid) 소품은 R1441 이 숨기거나 옮기지 않음 ⑥ 맘몬(ep1b06)은 R1441 이 안 바꿈 ⑦ 페이지 오류 0.
//  사용: SW_URL=… node r96/qa/r1441/r1441-browser.mjs [태그 일부…]  (기본 묶음 = 스크린샷 원인 사몽 학교 + 대표 지역)
import {chromium,boot,skip,go} from './lib.mjs';import fs from 'node:fs';import {judge} from './rules.mjs';
const SRC=fs.readFileSync(new URL('./census-page.js',import.meta.url),'utf8');
const DEF=['samong:S-02:sz115-S02-1','samong:S-02:sz115-S02-2','samong:S-02:sz115-S02-5','story:ep1a09','story:murder02','story:cult02','story:ep1b06','story:u203'];
const want=process.argv.slice(2).length?process.argv.slice(2):DEF;
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d!==undefined?' '+JSON.stringify(d).slice(0,600):''));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const {p}=await boot(b,{vp:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
for(const tag of want){const [mode,a,z]=tag.split(':');
 if(mode==='story')await go(p,a);else{await p.evaluate(async([k,z])=>{const i=__STORYWORLD_SAMONG_R103__.episodes.findIndex(e=>e.key===k);await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[a,z]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);}
 await p.evaluate(SRC);await p.evaluate(()=>{try{player.hp=maxHP();player.invincible=1e9;}catch(_){}for(const e of room.enemies||[])e.spawnState='hidden';__R1441C.reset();});await p.waitForTimeout(400);
 const stops=await p.evaluate(()=>__R1441C.stops(9));for(const s of stops){await p.evaluate(s=>{player.x=s.x+.01;player.y=s.y+.01;cam.x=s.x;cam.y=s.y;},s);await p.evaluate(()=>__R1441C.grab(1));}
 const r=await p.evaluate(()=>__R1441C.report());const M=await p.evaluate(()=>{const A=window.__STORYWORLD_PROPS_ALIGN_R1441__;return{has:!!A,solidTouched:(room.props||[]).filter(q=>q&&q.solid===true&&(String(q.r303Hide||'').startsWith('r1441')||q.r1441?.from)).length,
   touched:(room.props||[]).filter(q=>q&&(String(q.r303Hide||'').startsWith('r1441')||q.r1441?.from||q.r1441Wall)).length};});
 const v=judge(r);ok(r.props.some(q=>q.drew),tag+': 장식이 실제로 그려짐(측정 유효)',r.props.filter(q=>q.drew).length);
 if(/^ep1b06/.test(r.room))ok(M.touched===0,tag+': 맘몬 맵은 R1441 이 바꾸지 않음',M.touched);
 else ok(v.length===0,tag+': 각도·접지·벽 겹침·통로 위반 0',v.slice(0,6));
 ok(M.solidTouched===0,tag+': 판정 있는 소품은 숨기거나 옮기지 않음',M.solidTouched);}
ok(!errs.length,'페이지 오류 0',errs.slice(0,3));console.log('\nR1441 browser: '+(n-bad)+'/'+n);await b.close();process.exit(bad?1:0);
