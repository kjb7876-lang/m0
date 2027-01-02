/* R4115 보스 뒤에 선 영웅이 보스 앞에 선 것처럼 진하던 것(심사 12-31, 발록 65~75초). 3D 보스는 제 몸에 영웅이 비치는 창(R1849, 가장 셀 때 .80)을 이미 내는데, 그 위에 R3581 이 영웅을 .62 로 또 그려 .92 가 됐다.
 * 창이 이미 열린 만큼은 덧그리지 않는다. 창이 닫힌 보스(숙인 문지기, R4095)와 일반 몹은 예전 그대로. 진짜 파일을 vm 에서 돌린다. 그려진 화면은 아니다. */
const fs=require('fs'),path=require('path');const F=path.join(__dirname,'../r4095/r4095-cpu-check.cjs'),src=fs.readFileSync(F,'utf8');
/* 무대(make·boss·bow)는 R4095 검사 것을 그대로 쓴다 */const kit=new Function('require','__dirname',src.slice(0,src.indexOf('{const w=make();boss(w,stand)'))+';return {make,boss,stand,bow};')(require,path.dirname(F));
let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
function play(n,o={}){const w=kit.make(),e=kit.boss(w,o.bones||kit.bow,o.o||{});e.id='z:b1';const B=w.win.__STORYWORLD_BOSS3D_R1590__;B.kinds={other:'',b:''};const L={eid:'z:b1',quad:{visible:true,material:{uniforms:{uWn:{value:n}}}}};B.live=o.live||(id=>id==='b'?L:null);if(o.mob){const m={id:'m',hp:5,x:10.6,y:10.6};w.sb.room.enemies.push(m);const q=w.sb.project(m.x,m.y);w.box.set(m,{cx:q.x,top:q.y-60,bottom:q.y,h:60,w:40});}const calls=w.run(1).length,i=w.api.inspect();return {a:i.alpha,calls,err:i.stats.errors,L,w};}
const total=(a,n)=>1-(1-a)*(1-n),was=play(0).a;
{const r=play(.8);T(r.a===0&&r.calls===3,'창이 다 열렸으면 덧그리지 않음 '+r.a);}
{const r=play(0);T(r.a>=.4&&r.calls===6,'창이 닫혔으면 예전처럼 비침 '+r.a);}
for(const n of[.1,.3,.5]){const r=play(n);T(Math.abs(total(r.a,n)-Math.max(was,n))<=.02,`창 ${n}: 합친 세기가 창 없을 때와 같음 ${total(r.a,n).toFixed(2)} / ${was.toFixed(2)}`);}
{const r=play(.8,{mob:true});T(r.a>=.4,'일반 몹도 앞을 막으면 창이 있어도 비침 '+r.a);}
{const r=play(.8);r.L.quad.material.uniforms.uWn.value=0;r.w.run(1);T(r.w.api.inspect().alpha>=.4,'창이 닫히면 다시 비침');}
for(const [nm,live] of[['몸을 못 찾음',()=>null],['오류',()=>{throw new Error('x');}],['깨진 값',()=>({eid:'z:b1',quad:{visible:true,material:{uniforms:{uWn:{value:NaN}}}}})],['창이 없는 몸',()=>({eid:'z:b1',quad:{visible:true,material:{uniforms:{}}}})],['다른 적의 몸',()=>({eid:'z:other',quad:{visible:true,material:{uniforms:{uWn:{value:.8}}}}})]]){const r=play(0,{live});T(r.a>=.4&&r.err===0,nm+': 예전 그대로 '+r.a);}
T(play(.8,{bones:kit.stand}).a===0,'덮이지 않으면 예전처럼 0');
T(fs.readFileSync(path.join(__dirname,'../../client-source/hero-through-r3581.js'),'utf8')===fs.readFileSync(path.join(__dirname,'../../runtime-text/hero-through-r3581.js'),'utf8'),'원본 = 사본');
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
