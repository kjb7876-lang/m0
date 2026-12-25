/* R1691 부른 영웅이 벽에 비스듬히 밀릴 때 제자리에서 걷는 자세를 하지 않는다 — CPU 검사(화면·GPU 미검증).
 *  가짜 엔진은 qa/r1157 것에 벽과 '축마다 따로 막히는' 엔진 걸음을 더해 쓴다. */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const SRC=fs.readFileSync(path.join(R,'client-source','ego-summon-r1157.js'),'utf8'),H=fs.readFileSync(path.join(R,'qa','r1157','r1157-cpu-check.cjs'),'utf8');
let pass=0,fail=0;const ok=(n,c,i)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,i===undefined?'':JSON.stringify(i).slice(0,400));}};
const a=H.indexOf('function env(opt={})'),b=H.indexOf('let g=env();');if(a<0||b<a)throw new Error('qa/r1157 엔진을 찾지 못함');
const {env,A,run,step}=new Function('vm','SRC','console',H.slice(a,b).replace(/if\(!SRC\)[^\n]*\n/,'')+'\nreturn {env,A,run,step};')(vm,SRC,console);
ok('배포 사본 = 원본',SRC===fs.readFileSync(path.join(R,'runtime-text','ego-summon-r1157.js'),'utf8'));
ok('CI 가 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1691/r1691-cpu-check.cjs'));
const RANGE={seoha:6,neon:5,michaela:5,lauren:5,hunter:7,slayer:2.4,gunner:6};
const WALK='moveActor=function(a,dx,dy,r){const X=a.x+dx,Y=a.y+dy;if(!wallAt(X,a.y,r))a.x=X;if(!wallAt(a.x,Y,r))a.y=Y;};';
function scene(k,ang,dist,wall){const g=env();g.k=k;run(g,`const WX=player.x,WY=player.y;${wall?`wallAt=${wall};`:''}${WALK}window.__STORYWORLD_EGO_SUMMON_R1157__.qaRandom(()=>(${k}+.5)/7);`);A(g).qaSummon();if(dist)run(g,`room.enemies.push({id:'m',x:WX+${Math.cos(ang)*dist},y:WY+${Math.sin(ang)*dist},hp:1e9,maxHp:1e9,radius:.3})`);return g;}
const S=g=>A(g).bodies()[0],heroOf=k=>S(scene(k,0,0)).hero;
const strip=(an,L)=>{const c=Math.cos(an),s=Math.sin(an);return `function(x,y){const u=(x-WX)*${c}+(y-WY)*${s},v=-(x-WX)*${s}+(y-WY)*${c};return u>1.5&&u<1.9&&Math.abs(v)<2.2${L?'||u>.4&&u<1.9&&Math.abs(Math.abs(v)-2.2)<.2':''};}`;};
{const bad=[],seen=new Set(),err=[];let n=0,atk=0;for(let k=0;k<7;k++){const h=heroOf(k);seen.add(h);for(let i=0;i<16;i++)for(const L of [0,1]){n++;const an=i*Math.PI/8,g=scene(k,an,h==='slayer'?3.6:RANGE[h]*.95+.8,strip(an,L));step(g,40);let p={...S(g)},still=0;for(let q=0;q<60;q++){step(g,1);const v=S(g);if(v.moving&&Math.hypot(v.x-p.x,v.y-p.y)<.01)still++;p={x:v.x,y:v.y};}
  if(still>3)bad.push([h,i,L,still]);if(g.log.basic.some(v=>v.endsWith(':body')))atk++;if(A(g).inspect().stats.errors)err.push([h,i]);}}
 ok('부를 수 있는 영웅을 모두 본다',seen.size>=6,[...seen]);ok(`벽에 밀려 거의 안 움직이면 걷는 자세를 하지 않는다(${n}가지)`,bad.length===0,[bad.length,bad.slice(0,8)]);ok('그 자리에서 계속 싸운다',atk===n,[atk,n]);ok('오류 없음',err.length===0,err);}
{const bad=[];for(let k=0;k<7;k++){const h=heroOf(k),g=scene(k,2.4,RANGE[h]+4,null);let p={x:S(g).x,y:S(g).y},walked=0,posed=0;for(let q=0;q<30;q++){step(g,1);const v=S(g);if(Math.hypot(v.x-p.x,v.y-p.y)>.05){walked++;if(v.moving)posed++;}p={x:v.x,y:v.y};}if(walked<3||posed!==walked)bad.push([h,walked,posed]);}ok('트인 곳에서 걸을 때는 늘 걷는 자세다',bad.length===0,bad);}
{const bad=[];for(const sp of [.03,.06,.1]){const g=scene(2,0,0,null);step(g,20);let mv=0,ps=0,p={x:S(g).x,y:S(g).y};for(let q=0;q<60;q++){run(g,`player.x+=${sp}`);step(g,1);const v=S(g);if(Math.hypot(v.x-p.x,v.y-p.y)>sp*.5){mv++;if(v.moving)ps++;}p={x:v.x,y:v.y};}if(mv<20||ps<mv*.95)bad.push([sp,mv,ps]);}ok('조종 영웅을 천천히 따라 걸을 때도 걷는 자세다(칸마다 .03·.06·.1)',bad.length===0,bad);}
{const g=scene(3,0,0,'function(){return true;}');step(g,40);ok('사방이 벽이면 선 자세',S(g).moving===false,S(g).moving);}
console.log(`R1691 ${pass}/${pass+fail}`);process.exit(fail?1:0);
