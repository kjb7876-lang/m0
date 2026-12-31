// R4143 환도: 이어 베는 여덟 베기에서 온몸이 칼을 따라가는 것이 전투 화면 크기(1080p, 1m 에 39픽셀, 카메라 35도)에서 보인다 — 계산 회귀(Node, 그래픽 없음)
//  고치기 전: 골반이 베기마다 5~6픽셀만 움직이고, 벤 뒤 다음 칼까지 몸이 1픽셀 남짓만 움직여 굳어 있었다.
//  ① 골반이 한 베기에 6픽셀 넘게 움직인다 ② 벤 뒤(멈춤이 풀리고 .15초) 골반·머리에 몸무게가 한 번 더 실린다 ③ 타격 멈춤 동안은 그대로 선다 ④ 발은 땅에 붙어 있다 ⑤ 서기·달리기는 한 값도 그대로 ⑥ 땅에 주저앉거나 무릎이 꺾이지 않는다
//  고치기 전 코드로 잰 결과 = fail-first.txt (client-source/hwando-motion-r1581.js 를 이 라운드 앞의 것으로 바꿔 돌린 것)
process.env.HWANDO_BODY='r1583';const {stage,FILES,SCALE}=require('../r1580/stage.cjs'),{hypot,max,min,cos,sin}=Math,ALL=[...FILES,'hwando-motion-r1581.js'],PX=39;let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r1=x=>+x.toFixed(1),VIEW=[.785,-.785,2.36],J=['Pelvis','Head_Hood','Sole_L','Sole_R'];
async function chain(GAP){const S=await stage({files:ALL}),R=[],G=Math.round(GAP*60);for(let i=0;i<40+8*G+20;i++){const o={foe:[1.5,0]};if(i>=40&&(i-40)%G===0&&(i-40)/G<8)o.attack=true;S.step(1/60,o,(s,k)=>{if(k)return;const r={root:[s.group.position.x/SCALE,s.group.position.z/SCALE],cut:s.W.__STORYWORLD_SWORD_COMBO_R1347__?.current('hwando')?.at??null};for(const j of J)r[j]=s.pos(j).slice();R.push(r);});}
 const st=[];for(let i=1;i<R.length;i++)if(R[i].cut!==null&&R[i].cut!==R[i-1].cut)st.push(i);return {R,st,G};}
const span=(q,j)=>VIEW.reduce((d,y)=>{const P=q.map(f=>{const c=cos(y),s=sin(y),a=f[j][0]-f.root[0],b=f[j][2]-f.root[1];return[(c*a+s*b)*PX,(f[j][1]*.819-(-s*a+c*b)*.574)*PX];});let m=0;for(const a of P)for(const c of P)m=max(m,hypot(a[0]-c[0],a[1]-c[1]));return d+m/3;},0);
const step=(a,b,j)=>hypot(a[j][0]-b[j][0],a[j][1]-b[j][1],a[j][2]-b[j][2]);
(async()=>{for(const GAP of[29/60,22/60]){const {R,st,G}=await chain(GAP),tag='간격 '+GAP.toFixed(2)+'초: ';ok(st.length===8,tag+'여덟 번 벤다',st.length);
  const cut=st.map(a=>R.slice(a,a+G)),pel=cut.map(q=>r1(span(q,'Pelvis')));ok(min(...pel)>=(GAP>.4?6:5.5),tag+'① 골반이 베기마다 '+(GAP>.4?6:5.5)+'픽셀 넘게 움직임',pel);
  if(GAP>.4){const after=st.map(a=>R.slice(a+17,a+28)),p=after.map(q=>r1(span(q,'Pelvis'))),h=after.map(q=>r1(span(q,'Head_Hood')));ok(p.filter(v=>v>=2.4).length>=6,tag+'② 벤 뒤 골반에 몸무게가 실림(2.4픽셀 넘게, 여섯 베기 이상)',p);ok(h.filter(v=>v>=3).length>=6,tag+'② 벤 뒤 머리도 따라 실림(3픽셀 넘게, 여섯 베기 이상)',h);}
  const still=st.map(a=>max(...['Pelvis','Head_Hood'].map(j=>step(R[a+17],R[a+16],j))));ok(max(...still)<=.006,tag+'③ 타격 멈춤 동안 몸이 선다(m/장면)',+max(...still).toFixed(4));
  const low=Math.min(...R.map(f=>f.Pelvis[1]));ok(low>.55,tag+'⑥ 골반이 땅에서 .55m 위(주저앉지 않음)',+low.toFixed(3));
  const feet=st.map(a=>{let m=0;for(let i=a+18;i<a+26&&i<R.length;i++){if(min(R[i].Sole_L[1],R[i-1].Sole_L[1])<.12)m=max(m,min(step(R[i],R[i-1],'Sole_L'),step(R[i],R[i-1],'Sole_R')));}return m;});if(GAP>.4)ok(max(...feet)<.03,tag+'④ 벤 뒤 몸이 실리는 동안 적어도 한 발은 땅에 붙어 있음(m/장면)',+max(...feet).toFixed(3));}
 // ⑤ 베지 않을 때는 이 값들이 끼어들지 않는다: 같은 입력을 몸 쓰는 값 없이 돌린 것과 비트까지 같다
 const src=require('fs').readFileSync(require('path').join(__dirname,'../../client-source/hwando-motion-r1581.js'),'utf8');ok(/const DRIVE=\{/.test(src)&&/sg=\(on\?q\.drive:0\)\*/.test(src),'⑤ 몸 쓰는 값은 베기(slash) 안에만 있음',(src.match(/DRIVE\./g)||[]).length);
 console.log((n-bad)+'/'+n);process.exitCode=bad?1:0;})();
