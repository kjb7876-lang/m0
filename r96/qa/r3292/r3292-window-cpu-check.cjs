'use strict';
// R3292 — 벽에 가려진 몹을 비추는 창(R3291)의 심사 권고: 가장자리 알갱이 띠를 얇게, 창을 서서히 열고 닫기, 벽 모서리의 검은 쐐기.
// CPU 검사(화면 검증 아님). focusList 와 셰이더의 창 식을 그대로 떼어 돌린다.
const fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'../../..'),src=fs.readFileSync(path.join(ROOT,'r96/client-source/world-retro-r89.js'),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('없음 '+a);return src.slice(i,j);};
const body=cut(' const BACK_REACH','\n // Native cutaways'),consts=src.match(/const FOCUS_R172=\d+;/)[0]+src.match(/MAX_FOCUS=\d+/)[0].replace('MAX','const MAX')+';',NB=src.match(/NO_BACK\s*=\s*[^,;]+/)[0],MAX=+src.match(/MAX_FOCUS=(\d+)/)[1];
const mk=()=>new Function('window','prefs','seesThrough','stats','lastError','smooth',(body.includes('NO_BACK=')?'':'const '+NB+';')+consts+body+';return focusList;')({},{dither:true},()=>true,{focusMax:0,errors:0},null,(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);});
const cells=[];for(let x=0;x<20;x++)for(let y=0;y<20;y++)cells.push([x,y]);const L={floorCells:cells},L2={floorCells:cells.slice()};
const R={projection:{zoom:1,worldToScreen:(x,y)=>({x:(x-y)*32,y:(x+y)*16})}},mob=(id,x,y,o={})=>({id,enemy:true,alive:true,height:80,x,y,...o}),hero=(x,y)=>({hero:true,id:'hero',height:66,x,y});
const run=f=>{let t=10;return{at:(dt,h,...m)=>{t+=dt;return f(R,{time:t,exploration:L,entities:[h,...m]});},to:(v,LL,h,...m)=>{t=v;return f(R,{time:t,exploration:LL,entities:[h,...m]});}};};
const H=hero(12,16),FULL=80;
{const g=run(mk());const l=g.at(0,H,mob('a',14.5,18.6));ok(l.length===2&&l[1].rx===FULL,'지역에 들어선 첫 장면은 처음부터 다 열려 있다',l[1]?.rx);}
{const g=run(mk());g.at(0,H,mob('a',12,12));const sizes=[];for(let i=0;i<12;i++)sizes.push(g.at(1/60,H,mob('a',14.5,18.6))[1]?.rx||0);
 ok(sizes[0]<FULL*.35,'벽 뒤로 들어선 첫 장면에 창이 한 번에 켜지지 않는다',sizes[0]);ok(sizes.every((v,i)=>!i||v>=sizes[i-1]),'창은 줄지 않고 커지기만 한다',sizes);ok(sizes.every((v,i)=>!i||v-sizes[i-1]<FULL*.3),'한 장면에 3할 넘게 뛰지 않는다');ok(sizes[11]===FULL,'0.2초 안에 다 열린다',sizes[11]);}
{const g=run(mk());g.at(0,H,mob('a',14.5,18.6));const sizes=[];for(let i=0;i<14;i++)sizes.push(g.at(1/60,H,mob('a',12,12))[1]?.rx||0);ok(sizes[0]>FULL*.6,'가려지지 않게 된 첫 장면에 창이 한 번에 꺼지지 않는다',sizes[0]);ok(sizes.every((v,i)=>!i||v<=sizes[i-1]),'닫힐 때는 줄기만 한다');ok(sizes[13]===0,'0.23초 뒤에는 자리를 비운다(셰이더 일이 남지 않음)',sizes);}
{const g=run(mk());g.at(0,H,mob('a',14.5,18.6));const l=g.at(1/60,H);ok(l.length===2&&l[1].rx>FULL*.6&&Number.isFinite(l[1].x+l[1].y),'사라진 몹의 창도 있던 자리에서 닫힌다',l.length);let last;for(let i=0;i<14;i++)last=g.at(1/60,H);ok(last.length===1,'사라진 몹은 곧 비워진다');}
{const g=run(mk());g.at(0,H,mob('a',14.5,18.6));const l=g.at(1/60,H,mob('a',14.5,18.6,{alive:false}));ok(l.length===2&&l[1].rx>FULL*.6,'쓰러지는 순간 창이 한 번에 꺼지지 않는다');}
{const g=run(mk()),five=k=>['a','b','c','d','e'].map((id,i)=>mob(id,12+(i-2)*.8+(id==='e'?k:id==='d'?-k:0),18.7));g.at(0,H,...five(0));let jump=0,prev=null,max=0;for(let i=0;i<60;i++){const l=g.at(1/60,H,...five(i%2?.03:-.03));max=Math.max(max,l.length);const m=new Map(l.slice(1).map(q=>[Math.round(q.x),q.rx]));if(prev)for(const[k,v]of m)jump=Math.max(jump,Math.abs(v-([...prev].find(p=>Math.abs(p[0]-k)<=3)?.[1]??v)));if(prev&&[...m.keys()].some(k=>![...prev.keys()].some(q=>Math.abs(q-k)<=3)))jump=FULL;prev=m;}
 ok(jump<1,'넷째·다섯째 몹의 거리가 엎치락뒤치락해도 창이 깜빡이지 않는다',jump);ok(max<=MAX,'셰이더 자리 수를 넘지 않는다',max);}
{const g=run(mk());const a=Array.from({length:8},(_,i)=>mob('a'+i,8+i*.9,18.7)),b=Array.from({length:8},(_,i)=>mob('b'+i,8+i*.9,18.7));let max=0;g.at(0,H,...a);for(let i=0;i<30;i++)max=Math.max(max,g.at(1/60,H,...(i%6<3?a:b)).length);ok(max<=MAX,'떼가 통째로 바뀌어도 자리 수 안',max);let l;for(let i=0;i<30;i++)l=g.at(1/60,H,...b);ok(l.length===5&&l.slice(1).every(q=>q.rx===FULL),'바뀐 뒤에는 가까운 넷이 다 열린다',l.length);}
{const g=run(mk());g.at(0,H,mob('a',14.5,18.6));const l=g.to(10.02,L2,H,mob('z',14.5,18.6));ok(l.length===2&&l[1].rx===FULL,'지역이 바뀌면 옛 창을 끌고 오지 않고 바로 다 연다',l.map(q=>q.rx));ok(g.to(3,L2,H,mob('q',14.5,18.6))[1].rx===FULL,'시계가 되돌아가도(불러오기) 바로 다 연다');const s=g.to(3,L2,H,mob('q',14.5,18.6));ok(s[1].rx===FULL,'시간이 멈춘 동안(창 열림)은 그대로');}
{const f=mk(),e=mob(undefined,14.5,18.6),l=f(R,{exploration:L,entities:[H,e]});ok(l.length===2&&l[1].rx===FULL,'시계·이름표가 없는 장면도 던지지 않고 다 연다');}
{const g=run(mk());const l=[g.at(0,H),g.at(1/60,H),g.at(1/60,hero(13,16))];ok(l.every(q=>q.length===1&&q[0].rx===66*1.8&&q[0].ry===66*1.4),'회귀: 영웅 창은 늘 그대로');}
const D=/const DITHER=`([\s\S]*?)`;/.exec(src)[1],keep=new Function('i','rr','smoothstep','return '+/float keep=([^;]+);/.exec(D)[1]),sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const rim=i=>{let c=0;for(let k=0;k<=1000;k++){const v=keep(i,k/1000,sm);if(v>.02&&v<.98)c++;}return c/1000;};
ok(rim(1)<=.22,'몹 창의 알갱이 띠가 전(.4)의 절반쯤으로 얇다',rim(1));ok(rim(1)>=.08,'그래도 칼로 자른 듯한 테는 아니다');ok(Math.abs(rim(0)-.15)<.03,'회귀: 영웅 창의 띠는 그대로',rim(0));
ok(/&&\(i>0\|\|r89WorldNormal\.y<\.5\|\|!r89OnFloor\(r89g\)\)\)continue/.test(D),'회귀: 몸 뒤 벽은 뚫지 않는다(R2167 규칙 그대로)');
ok(fs.readFileSync(path.join(ROOT,'r96/runtime-text/world-retro-r89.js'),'utf8')===src,'사본 같음');
console.log(`\nR3292 창 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
