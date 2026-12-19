// R1501 무한의 탑 완전 3D 난이도 낮춤(사용자 2026-12-19 "쉽게"). 실플레이(R1500)에서 보통 난이도가
//  보스 한 타 14~17%·영웅 한 타 1.2%(근접 약 80타)로 너무 어려웠다. 원래 표(BOSS_DMG·HERO_DMG)·난이도 배율(DIFF3D 보통=1)·
//  초당 상한(BOSS_DPS 6%)은 그대로 두고, 완전 3D 전용 '쉽게' 배율 EASE3D 를 실제 피해 계산(heroTake·bossTake)에 곱한다.
//  CPU 정적 검사 — 실제 GPU·사람 손 플레이는 보지 않는다(미검증).
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),F='tower-full3d-r1487.js',CS=ROOT+'/r96/client-source/'+F,RT=ROOT+'/r96/runtime-text/'+F;
let n=0;const ok=(c,m,x)=>{if(!c){console.error('실패:',m,x===undefined?'':JSON.stringify(x));process.exitCode=1;}else n++;};
const src=fs.readFileSync(CS,'utf8');ok(fs.readFileSync(RT,'utf8')===src,'runtime-text 사본 같음');
const win={};const ls={getItem:()=>null,setItem(){},removeItem(){}};
const ctx={window:win,navigator:{webdriver:false,maxTouchPoints:0},location:{search:''},localStorage:ls,console,performance:{now:()=>0},requestAnimationFrame:()=>0,cancelAnimationFrame(){},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},
 addEventListener(){},removeEventListener(){},document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){},addEventListener(){},classList:{add(){},remove(){},toggle(){}}}),addEventListener(){},removeEventListener(){},head:{appendChild(){}},body:{appendChild(){}}}};
Object.assign(win,ctx,{window:win});vm.runInNewContext(src,ctx);const P=win.__STORYWORLD_TOWER_FULL3D_R1487__.pure;
// ① 배율과 순수 함수 내보냄
ok(P.EASE3D&&P.EASE3D.boss>0&&P.EASE3D.hero>0,'EASE3D 내보냄',P.EASE3D);
ok(typeof P.heroTake==='function'&&typeof P.bossTake==='function','heroTake·bossTake 순수 함수');
if(!(P.EASE3D&&typeof P.heroTake==='function'&&typeof P.bossTake==='function')){console.log('R1501 CPU 실패(배율 없음)');process.exit(1);}
const D=P.diff3d,EM=P.ENRAGE.mul;
const take=(pat,o={})=>P.heroTake(P.BOSS_DMG[pat],{enr:!!o.enr,diff:D(o.diff||'normal'),kind:o.kind||'melee',gm:o.gm==null?1:o.gm});
// ② 보통·근거리: 보스 한 타 ≤ 8.5%, 휘두르기만 맞으면 12타 이상 버팀
ok(take('slam')<=.085+1e-9&&take('swing')<=.08,'보통 근거리 한 타 ≤ 8.5%',{swing:take('swing'),slam:take('slam')});
ok(Math.ceil(1/take('swing'))>=12,'보통 근거리: 휘두르기 12타 이상 버팀',Math.ceil(1/take('swing')));
// 원거리(방어율 1.25)도 9타 이상
ok(Math.ceil(1/take('swing',{kind:'ranged'}))>=9,'보통 원거리: 휘두르기 9타 이상',Math.ceil(1/take('swing',{kind:'ranged'})));
// ③ 회귀: 광폭화·난이도·방어 차이는 그대로(쉬움 < 보통 < 어려움 < 악몽, 광폭화 > 보통, 완벽 방어 0)
ok(take('swing',{diff:'easy'})<take('swing')&&take('swing')<take('swing',{diff:'hard'})&&take('swing',{diff:'hard'})<take('swing',{diff:'nightmare'}),'난이도 순서 유지');
ok(take('swing',{enr:true})>take('swing')&&Math.abs(take('swing',{enr:true})/take('swing')-EM)<1e-9,'광폭화 1.66배 유지');
ok(take('swing',{gm:0})===0&&take('swing',{gm:.3})<take('swing'),'방어 배율 유지');
ok(take('swing',{diff:'nightmare',kind:'ranged',enr:true})<=P.HIT_CAP+1e-9,'한 번 30% 상한 유지(가장 센 경우)');
// ④ 영웅 → 보스: 보통 근접 한 타 ≥ 2.4%(약 40타 안), 스킬 ≥ 10%, 경계: NaN·음수 0
const hb=(k,diff)=>P.bossTake(P.HERO_DMG[k],D(diff||'normal'));
ok(hb('melee')>=.024&&Math.ceil(1/hb('melee'))<=42,'보통 근접 한 타 ≥ 2.4%',hb('melee'));
ok(hb('shot')>=.018&&hb('skill')>=.1,'보통 원거리 ≥ 1.8%·스킬 ≥ 10%',{shot:hb('shot'),skill:hb('skill')});
ok(hb('melee','easy')>hb('melee')&&hb('melee','nightmare')<hb('melee'),'영웅 피해 난이도 순서 유지');
ok(P.bossTake(NaN,D('normal'))===0&&P.bossTake(-1,D('normal'))===0&&P.heroTake(NaN,{diff:D('normal')})===0,'NaN·음수 0');
// ⑤ 회귀: 원래 표·보통 1배·초당 6% 상한은 바꾸지 않음
ok(P.BOSS_DMG.swing===.14&&P.HERO_DMG.melee===.012&&D('normal').boss===1&&P.BOSS_DPS.cap===.06,'원래 표·보통 1배·6% 상한 그대로');
// ⑥ 실제 계산 길이 순수 함수를 탐(hurtHero·hurtBoss), lastHurtMul 은 예전대로 방어율×난이도×광폭화×방어
ok(/function hurtHero\([^)]*\)\{[^\n]*heroTake\(/.test(src),'hurtHero 가 heroTake 사용');
ok(/function hurtBoss\([^)]*\)\{[^\n]*bossTake\(/.test(src),'hurtBoss 가 bossTake 사용');
console.log(process.exitCode?'R1501 CPU 실패':'R1501 CPU 통과 '+n);
