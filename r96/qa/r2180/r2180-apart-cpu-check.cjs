// R2180 — EGO 가 부른 영웅이 조종 영웅 위에 겹쳐 서던 것(실패 먼저).
//  부른 영웅은 적에게 사거리만큼 다가가 멈추는데, 그 자리가 조종 영웅 위인지 보지 않았다. 적이 조종 영웅 건너편이면 두 몸이 .08칸으로 포개진 채 7초를 싸웠다(브라우저 실측).
//  가짜 엔진은 qa/r1157 것을 그대로 쓴다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const SRC=fs.readFileSync(path.join(R,'client-source','ego-summon-r1157.js'),'utf8'),H=fs.readFileSync(path.join(R,'qa','r1157','r1157-cpu-check.cjs'),'utf8');
let pass=0,fail=0;const ok=(n,c,i)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,i===undefined?'':JSON.stringify(i).slice(0,300));}};
const a=H.indexOf('function env(opt={})'),b=H.indexOf('let g=env();');if(a<0||b<a)throw new Error('qa/r1157 엔진을 찾지 못함');
const {env,A,run,step}=new Function('vm','SRC','console',H.slice(a,b).replace(/if\(!SRC\)[^\n]*\n/,'')+'\nreturn {env,A,run,step};')(vm,SRC,console);
ok('배포 사본 = 원본',SRC===fs.readFileSync(path.join(R,'runtime-text','ego-summon-r1157.js'),'utf8'));
ok('CI 가 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r2180/r2180-apart-cpu-check.cjs'));
const RANGE={seoha:6,neon:5,michaela:5,lauren:5,hunter:7,slayer:2.4,gunner:6},stopOf=h=>h==='slayer'?1.4:RANGE[h]*.9;
// k 번째 후보를 부르고 몹을 (각도, 거리)에 세운다
function scene(k,ang,dist,{walls=null,mobs=true}={}){const g=env();g.k=k;run(g,`${walls?`wallAt=${walls};`:''}window.__STORYWORLD_EGO_SUMMON_R1157__.qaRandom(()=>(${k}+.5)/7);`);
 if(mobs)run(g,`room.enemies.push({id:'m',x:player.x+${Math.cos(ang)*dist},y:player.y+${Math.sin(ang)*dist},hp:1e9,maxHp:1e9,radius:.3})`);const s=A(g).qaSummon();return {g,s};}
// 화면에서 떨어져 보이는가: 비스듬한 화면이라 (x-y)=좌우, (x+y)/2=앞뒤다. 몸 폭(좌우 1.1) 이상 비키거나 몸 키 가까이(앞뒤 1.5) 떨어져야 몸이 안 가린다. 칸 거리 .8 로는 바로 앞뒤에 서서 가렸다(화면으로 확인).
const clear=(x,y)=>Math.max(Math.abs(x-y)/1.1,Math.abs(x+y)/2/1.5);/* 1 이상이면 안 가림 */
const S=g=>{const v=A(g).bodies()[0];return v?{hero:v.hero,x:v.x,y:v.y,d:Math.hypot(v.x-g.player.x,v.y-g.player.y),c:clear(v.x-g.player.x,v.y-g.player.y)}:null;};
// 비켜 설 때 몹 바로 뒤로 숨지 않는가: 몹보다 화면 위쪽(뒤)이면서 좌우 1.1칸·앞뒤 1.5칸 안이면 몹 몸에 가린다. 원래 길로 서도 조종 영웅을 가리지 않던 경우는 예전 자리 그대로라 세지 않는다.
const hidden=(q,m)=>(q.x+q.y)<(m.x+m.y)-.02&&clear(q.x-m.x,q.y-m.y)<1;
const natural=(p0,m,stop,o)=>{const dx=p0.x-m.x,dy=p0.y-m.y,d=Math.hypot(dx,dy)||1,k=Math.min(d,stop)/d;return clear(m.x+dx*k-o.x,m.y+dy*k-o.y);};
const hide=[];let turned=0;
const seen=new Set(),overlap=[],lost=[],shake=[],sp=[];let hitN=0;
for(let k=0;k<7;k++)for(let i=0;i<16;i++)for(const off of [-.8,-.3,0,.3,.8]){const probe=scene(k,0,3,{mobs:false}),hero=S(probe.g).hero;seen.add(hero);const ang=i*Math.PI/8,dist=stopOf(hero)+off,{g}=scene(k,ang,dist),p0=S(g);step(g,60);
 let min=9,mv=0,p=S(g);for(let n=0;n<30;n++){step(g,1);const q=S(g);min=Math.min(min,q.c);mv=Math.max(mv,Math.hypot(q.x-p.x,q.y-p.y));p=q;}
 const m=g.room.enemies[0],md=Math.hypot(p.x-m.x,p.y-m.y);if(min<1)overlap.push([hero,i,off,+min.toFixed(2)]);if(natural(p0,m,stopOf(hero),g.player)<.95){turned++;if(hidden(p,m))hide.push([hero,i,off]);}if(md>RANGE[hero])lost.push([hero,i,off,+md.toFixed(2)]);if(mv>.02)shake.push([hero,i,off,+mv.toFixed(3)]);if(g.log.basic.some(v=>v.endsWith(':body')))hitN++;if(A(g).inspect().stats.errors)sp.push([hero,i,off]);}
ok('부를 수 있는 영웅을 모두 본다',seen.size>=6,[...seen]);
ok('적이 어느 쪽·어느 거리에 있어도 화면에서 조종 영웅 몸을 가리지 않는 자리에서 싸운다(560가지)',overlap.length===0,[overlap.length,overlap.slice(0,6)]);
ok('비켜 설 때 몹 뒤로 숨지 않는다',turned>40&&hide.length===0,[turned,hide.length,hide.slice(0,8)]);ok('비켜 서도 적이 사거리 안에 있다',lost.length===0,[lost.length,lost.slice(0,6)]);ok('비켜 선 자리에서 떨지 않는다',shake.length===0,[shake.length,shake.slice(0,6)]);ok('모든 경우에 계속 공격한다',hitN===560,hitN);ok('오류 없음',sp.length===0,sp.slice(0,5));
{/* 회귀: 겹치지 않는 자리는 예전과 똑같이 사거리에서 멈춘다 */const bad=[];for(let k=0;k<7;k++)for(const far of [2.5,4]){const h=S(scene(k,0,3,{mobs:false}).g).hero,ang=Math.PI*.75,{g}=scene(k,ang,stopOf(h)+far);step(g,80);const q=S(g),m=g.room.enemies[0];const md=Math.hypot(q.x-m.x,q.y-m.y);if(q.c>1.4&&Math.abs(md-stopOf(h))>.02&&md>stopOf(h))bad.push([h,far,+md.toFixed(2),+q.d.toFixed(2)]);}ok('겹치지 않으면 예전 자리(사거리에서 멈춤) 그대로',bad.length===0,bad);}
{const {g}=scene(0,0,3,{mobs:false}),p0=S(g);step(g,40);const p=S(g);ok('적이 없으면 처음 자리에 그대로 선다',Math.hypot(p.x-p0.x,p.y-p0.y)<.13,[p0,p]);}
{/* 조종 영웅이 싸우는 소환 영웅 쪽으로 걸어 들어가 멈춤 */const {g}=scene(2,0,7);step(g,60);const q=S(g);run(g,`player.x=${q.x};player.y=${q.y}`);step(g,40);const r=S(g);ok('조종 영웅이 그 자리로 걸어 들어오면 비켜 선다',r.c>=1,[q,r]);}
{/* 한쪽이 벽 */const bad=[];for(let i=0;i<8;i++){const h=S(scene(3,0,3,{mobs:false}).g).hero,{g}=scene(3,i*Math.PI/4,stopOf(h),{walls:'function(x,y){return x>player.x+.4;}'});step(g,60);const q=S(g);if(q.c<1)bad.push([i,q.c]);if(q.x>g.player.x+.4&&q.d<1.3)bad.push([i,'벽 속']);if(!Number.isFinite(q.x))bad.push([i,'NaN']);}ok('한쪽이 벽이면 다른 쪽으로 비킨다',bad.length===0,bad);}
{const {g}=scene(3,0,4.5,{walls:'function(){return true;}'});step(g,60);const q=S(g);ok('사방이 벽이면 오류 없이 예전대로(막힌 자리로 밀어 넣지 않음)',q&&Number.isFinite(q.x)&&A(g).inspect().stats.errors===0,q);}
{const {g}=scene(3,0,0);step(g,60);const q=S(g);ok('적이 조종 영웅과 같은 자리여도 숫자가 깨지지 않고 떨어져 선다',q&&Number.isFinite(q.x)&&q.c>=1&&A(g).inspect().stats.errors===0,q);}
{/* 조종 영웅이 걷는 동안(2칸 갔다가 되돌아옴): 비켜 서는 자리를 매 칸 다시 고르면 멈췄다 걷기를 되풀이한다(첫 판 40칸에 19번) */
 const bad=[];let worst=[0,0,0];for(let k=0;k<7;k++)for(let i=0;i<8;i++)for(let w=0;w<8;w++){const h=S(scene(k,0,3,{mobs:false}).g).hero,{g}=scene(k,i*Math.PI/4,h==='slayer'?1.4:4.5);step(g,30);let p=S(g),pv=null,pm=null,rev=0,tog=0,cov=0;const wx=Math.cos(w*Math.PI/4)*.1,wy=Math.sin(w*Math.PI/4)*.1;
  for(let n=0;n<40;n++){const f=n<20?1:-1;run(g,`player.x+=${wx*f};player.y+=${wy*f}`);step(g,1);const q=S(g),vx=q.x-p.x,vy=q.y-p.y,l=Math.hypot(vx,vy),mv=l>.01;if(pm!==null&&mv!==pm)tog++;pm=mv;if(mv){if(pv&&(vx*pv[0]+vy*pv[1])/(l*pv[2])<-.3)rev++;pv=[vx,vy,l];}if(q.c<1)cov++;p=q;}
  worst=[Math.max(worst[0],tog),Math.max(worst[1],rev),Math.max(worst[2],cov)];if(tog>6||rev>2||cov>12)bad.push([h,i,w,tog,rev,cov]);}
 ok('조종 영웅이 걸어도 부른 영웅이 잔걸음 치지 않는다(멈췄다 걷기 6번·되돌아서기 2번 이하, 가림 12칸 이하, 448가지)',bad.length===0,[bad.length,worst,bad.slice(0,6)]);console.log('  걷기 최악 [멈췄다 걷기, 되돌아서기, 가린 칸]',worst.join(', '));}
console.log(`${pass}/${pass+fail}`);process.exit(fail?1:0);
