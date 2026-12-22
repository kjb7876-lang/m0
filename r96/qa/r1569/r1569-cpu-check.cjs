// R1569 CPU 검사: 무한생존 멀티에서 '출현 둥지' 우두머리 체력도 인원수 배수를 따른다(다른 몹·보스는 mpScale 로 이미 따름).
//  원인: nestGuard 가 소환(mpScale 적용) 뒤 maxHp 를 혼자 값으로 덮어써 2~4명이 싸워도 혼자 할 때 체력이었다. 진짜 nestGuard 코드를 떼어 가짜 소환기로 돌린다.
'use strict';const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(c,m)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m);}};
const F='survival-wings-r1430.js',src=rd('client-source/'+F);ok(src===rd('runtime-text/'+F),'원본과 실행본이 같음');
ok(/r96\/qa\/r1569\/r1569-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
const i=src.indexOf('function nestGuard('),j=src.indexOf('\nfunction nestWander(',i);ok(i>0&&j>i,'nestGuard 를 찾음');const code=src.slice(i,j);
function nest(scale,{wave=0,boss=5000,elite=324}={}){const caps=[];const b={spawn:()=>({x:1,y:1,speed:2,damage:5,hp:100,maxHp:100,name:'몹'}),swarm:e=>{e.maxHp=e.hp=elite;e.r1149BaseHp=elite;if(scale!==undefined){e.r1149Scale=scale;if(scale>1)e.maxHp=e.hp=Math.round(elite*scale);}},baseAtk:()=>40,guard:(e,f)=>caps.push([e.maxHp,f])};
 const env={X:{S:{i:0,loop:0,diff:'easy'},w:{done:wave}},B:()=>b,rosterNow:()=>({normal:[{}]}),arena:()=>({}),SIDES:['E','S','W','N'],near:n=>n,RP:()=>({bossStats:()=>boss?{hp:boss,dmg:9}:null,mobHp:()=>elite}),G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},nestHp:(h,d)=>Math.round(h*Math.min(24,4+.5*d)),C:{NEST_DPS_CAP:.12,NEST_WANDER:3},stats:{nestsUp:0},fin:(v,d)=>Number.isFinite(+v)?+v:d,clamp:(v,a,z)=>Math.max(a,Math.min(z,v)),T:()=>0};
 return {e:new Function(...Object.keys(env),code+';return nestGuard({side:"E",x:3,y:3});')(...Object.values(env)),caps};}
const solo=nest(1).e;ok(solo.maxHp===5000&&solo.hp===5000,'혼자: 체력 그대로 '+solo.maxHp);
for(const k of [2,3,4]){const {e,caps}=nest(k);ok(e.maxHp===5000*k&&e.hp===e.maxHp,k+'명: 혼자 값 × '+k+' = '+e.maxHp);ok(caps.length===1&&caps[0][0]===e.maxHp&&caps[0][1]===.12,k+'명: 초당 피해 상한은 늘어난 체력 기준');ok(e.damage===9&&e.midboss===true&&e.boss===false,k+'명: 피해·중간보스 표시는 그대로');}
{const a=nest(1,{wave:40,boss:0}).e,b=nest(2,{wave:40,boss:0}).e;ok(a.maxHp===324*24&&b.maxHp===a.maxHp*2,'물결이 늘어 둥지 체력식이 이길 때도 ×2: '+a.maxHp+' → '+b.maxHp);}
for(const k of [undefined,0,NaN,-1])ok(nest(k).e.maxHp===5000,'깨진 배수 '+k+' 는 ×1');
console.log(bad?`FAILED ${bad} / ${n+bad}`:`ALL PASS ${n}`);process.exit(bad?1:0);
