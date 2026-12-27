'use strict';
// R3291 — 벽 뒤에 선 몹이 '검은 벽 지붕 위에 올라탄' 것처럼 보이던 것(제미나이 663번 지적, 무너진 성 dist03 에서 재현).
// 몹은 바닥에 서 있지만 카메라 쪽 벽 지붕이 그 바닥을 덮고, 몹 그림만 지붕 위에 그려진다. 가려진 몹 발밑도 영웅처럼 비춰 바닥이 보이게 한다.
// CPU 검사(화면 검증 아님). focusList 와 투시 셰이더의 창 계산을 그대로 떼어 돌린다.
const fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'../../..'),src=fs.readFileSync(path.join(ROOT,'r96/client-source/world-retro-r89.js'),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('없음 '+a);return src.slice(i,j);};
const body=cut(' const BACK_REACH','\n // Native cutaways'),consts=src.match(/const FOCUS_R172=\d+;/)[0]+src.match(/MAX_FOCUS=\d+/)[0].replace('MAX','const MAX')+';';
const NB=src.match(/NO_BACK\s*=\s*[^,;]+/)[0];
const mk=()=>new Function('window','prefs','seesThrough','stats','lastError',(body.includes('NO_BACK=')?'':'const '+NB+';')+consts+body+';return focusList;')({}, {dither:true},()=>true,{focusMax:0,errors:0},null);
// 0..20 × 0..20 바닥, 그 바깥(카메라 쪽 = x·y 가 큰 쪽)은 벽 지붕
const cells=[];for(let x=0;x<20;x++)for(let y=0;y<20;y++)cells.push([x,y]);const L={floorCells:cells};
const R={projection:{zoom:1,worldToScreen:(x,y)=>({x:(x-y)*32,y:(x+y)*16})}},mob=(x,y,o={})=>({enemy:true,alive:true,height:80,x,y,...o}),hero=(x,y)=>({hero:true,height:66,x,y});
const list=(h,...m)=>mk()(R,{exploration:L,entities:[h,...m]});
{const l=list(hero(12,18.5),mob(12.6,18.5),mob(13.2,18.5),mob(14.5,18.6));ok(l.length===4,'벽 뒤에 가려진 몹 셋 모두 발밑이 열린다(전에는 가까운 둘만)',l.length);}
{const l=list(hero(12,17),mob(10,8),mob(9,9),mob(11,9),mob(14.5,18.6));ok(l.length===2,'트인 곳의 가까운 몹은 자리를 차지하지 않는다',l.length);const p=R.projection.worldToScreen(14.5,18.6);ok(l[1]&&Math.abs(l[1].x-p.x)<1,'가려진 몹이 자리를 얻는다');}
{const l=list(hero(10,10),mob(8,8),mob(9,8));ok(l.length===1,'아무도 안 가려졌으면 영웅만(셰이더 일이 늘지 않음)');}
{const many=Array.from({length:12},(_,i)=>mob(6+i*.9,18.7));const l=list(hero(12,18),...many),max=+src.match(/MAX_FOCUS=(\d+)/)[1];ok(l.length>=4&&l.length<=max,'몹이 몰려도 셰이더 자리 수를 넘지 않는다',l.length);}
{const l=list(hero(5,5),mob(18.5,18.5));ok(l.length===1,'멀리 있는 몹은 빼고');ok(list(hero(12,18),mob(13,18.6,{alive:false})).length===1,'쓰러진 몹은 빼고');}
for(const [x,y,w] of [[19.5,10,'x 쪽 벽'],[10,19.5,'y 쪽 벽'],[19.5,19.5,'모서리'],[17.2,10,'벽에서 두 칸 남짓']])ok(list(hero(x-1,y-1),mob(x,y)).length===2,w+' 뒤 몹도 열린다');
ok(list(hero(15.2,10),mob(15.4,10)).length===1,'경계: 지붕이 발을 덮지 못하는 거리(네 칸 넘게)면 열지 않는다');
{let e=0;try{ok(mk()(R,{entities:[hero(1,1),mob(2,2)]}).length>=1,'지도 자료가 없어도 던지지 않는다');}catch(_){e=1;}ok(!e,'지도 자료 없음 = 예외 없음');}
// 창의 모양: 셰이더 안 계산을 옮겨 발밑 바닥을 재 본다
const D=/const DITHER=`([\s\S]*?)`;/.exec(src)[1];
const keepSrc=/float keep=([^;]+);/.exec(D)[1],voidIf=/if\(([^{]*?)!r89OnFloor\(r89g\)\)\{vec2 qb=q\*vec2\(3\.2,1\.55\)/.exec(D);
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},keep=new Function('i','rr','smoothstep','mix','return '+keepSrc);
const mix=(a,b,t)=>a+(b-a)*t;
{const h=80,l=list(hero(12,17),mob(14.5,18.6))[1],s=R.projection.worldToScreen(14.5,18.6),at=(dx,dy)=>{const x=(s.x+dx*h-l.x)/l.rx,y=(s.y+dy*h-l.y)/l.ry,rr=x*x+y*y;return rr<1?keep(1,rr,sm,mix):1;};
 ok(at(0,0)<.05,'몹 발밑 지붕은 다 걷힌다(전에는 38% 이상이 남아 까맣게 보였음)',at(0,0));ok(at(.35,.05)<.05&&at(-.35,.05)<.05,'두 발 너비만큼 바닥이 보인다',[at(.35,.05),at(-.35,.05)]);ok(at(0,.25)<.6,'발 아래로도 바닥이 조금 이어진다',at(0,.25));ok(at(1.5,0)===1&&at(0,1.1)===1,'몹 둘레만 연다(벽이 통째로 사라지지 않음)');}
ok(voidIf&&!/i==0/.test(voidIf[1]),'지운 자리에 바닥이 없으면 몹 창도 몸 크기로 줄인다(검은 원판 방지)',voidIf&&voidIf[1]);
{const l=list(hero(12,17))[0];ok(l.rx===66*1.8&&l.ry===66*1.4&&keep(0,.5,sm,mix)===0&&keep(0,1,sm,mix)===1,'회귀: 영웅 창은 그대로');}
const run=fs.readFileSync(path.join(ROOT,'r96/runtime-text/world-retro-r89.js'),'utf8');ok(run===src,'사본 같음');ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3290/r3291-cpu-check.cjs'),'CI 줄');
console.log(`\nR3291 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
