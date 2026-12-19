'use strict';
// R1497b CPU 검사 — 사용자 2026-12-19 "서하·헌터·페르소나의 E: 이거같은데 원거리영웅은 이거 없애 그냥 이펙트만 나가는걸로".
//  원거리 영웅(서하·미카엘라·헌터·기억사수·페르소나 형상)은 본체를 옮기는 기술(E 회피·돌진, 원거리 자동 회피)과 실검무 타격 자리에
//  영웅 분신(R767·R706 ghost)을 남기지 않는다. 피해·자리·쿨타임·확률 회피는 그대로. 근거리 영웅은 예전처럼 분신.
//  실제 모듈을 vm 에서 기존 검사(r1022·r706)의 가짜 엔진으로 돌린다. 브라우저·GPU·실기기 검증 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
// 기존 검사 파일의 가짜 엔진(mk)을 그대로 꺼내 쓴다(같은 가정).
function grab(file,endMark){const s=rd(file),a=s.indexOf('function mk('),b=s.indexOf(endMark,a);if(a<0||b<0)throw Error('mk not found in '+file);return s.slice(a,b);}
const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const PERSONA=on=>({formActive:()=>on});
// ── R1022(기술이 영웅을 순간이동시키기 끔 = 기본)
{const src=rd('client-source/auto-move-r1022.js'),C=x=>x;
 const mk=new Function('vm','src','near',grab('qa/r1022/r1022-cpu-check.cjs','const run=')+';return mk;')(vm,src,near);
 const run=(m,fn)=>{m.sb.steps.push(fn);m.sb.tick(.016);};
 const dash=(hero,persona)=>{const m=mk({mobile:false});m.sb.player.hero=hero;if(persona!==undefined)m.sb.window.__STORYWORLD_PERSONA_HERO_R1113__=PERSONA(persona);let end;run(m,()=>{end=m.sb.dash();});return {m,end};};
 for(const h of ['seoha','hunter','michaela','gunner']){const {m,end}=dash(h);
  ok(m.clones.length===0,'R1022 '+h+': E·돌진 끝자리에 분신 없음',m.clones);
  ok(near(m.sb.player.x,10)&&m.sb.enemies[0].hp===70&&near(end.x,13.8),'R1022 '+h+': 피해·끝점 판정은 그대로, 본체 제자리',{x:m.sb.player.x,hp:m.sb.enemies[0].hp});}
 {const {m}=dash('lauren',true);ok(m.clones.length===0,'R1022 페르소나(라우렌 틀+형상): 분신 없음',m.clones);}
 {const {m}=dash('lauren',false);ok(m.clones.length>=1,'R1022 형상 없는 라우렌(근거리 창): 분신 그대로',m.clones.length);}
 {const {m}=dash('neon');ok(m.clones.length>=1&&near(m.clones.at(-1).x,13.8),'R1022 네온(근거리): 끝점 분신 그대로(회귀)',m.clones);}
 {const {m}=dash('seoha');ok(m.API.stats().dodgeWindows===1,'R1022 서하: 확률 회피 창은 그대로 열림',m.API.stats());}
}
// ── R706(실검무 중 본체 조종, 타격 자리 분신)
{const src=rd('client-source/dance-free-r706.js'),NAME='dance-free-r706.js';
 const mk=new Function('vm','src','NAME','near',grab('qa/r706/dance-free-cpu-check.cjs','const near=')+';return mk;')(vm,src,NAME,near);
 const dance=(hero,persona)=>{const s=mk({hero});s.heroArt[hero]=s.heroArt[hero]||{attack:{front:hero+'-atk'}};if(persona!==undefined)s.__STORYWORLD_PERSONA_HERO_R1113__=PERSONA(persona);s.startDance(18,10,1);s.run(10);return s;};
 for(const h of ['michaela','seoha','hunter','gunner']){const s=dance(h);
  ok(s.ghosts.length===0,'R706 '+h+': 실검무 타격 자리에 분신 없음',s.ghosts.length);
  ok(s.strikes.length>0&&s.strikes.every(k=>near(k.x,17.2))&&near(s.player.x,10),'R706 '+h+': 타격은 적 곁 그대로·본체 제자리',{strikes:s.strikes.length,x:s.player.x});}
 {const s=dance('lauren',true);ok(s.ghosts.length===0,'R706 페르소나: 분신 없음',s.ghosts.length);}
 {const s=dance('slayer');ok(s.ghosts.length>=1,'R706 슬레이어(근거리): 분신 그대로(회귀)',s.ghosts.length);}
 {const s=dance('lauren',false);ok(s.ghosts.length>=1,'R706 형상 없는 라우렌: 분신 그대로',s.ghosts.length);}
}
console.log(bad?`R1497b CPU 검사 실패 ${bad}/${n}`:`R1497b CPU 검사 통과 ${n}`);process.exitCode=bad?1:0;
