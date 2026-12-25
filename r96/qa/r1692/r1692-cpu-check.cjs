/* R1692 슬레이어 회오리 다듬기(심사 권고 셋) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  ① 본편·탑: 앞의 두 파동 회오리는 셋째보다 .1초 먼저 사라진다(셋째는 그대로)
 *  ② 본편: 적의 몸 위를 지나는 회오리는 더 옅고, 적이 없으면 그대로이며, 다가가며 부드럽게 바뀐다
 *  ③ 탑: 화면 옆 가장자리로 갈수록 회오리가 일찍 옅어지고, 가운데는 그대로다
 *  피해·판정·방향·개수는 R1812·R1813 검사가 그대로 지킨다. 가짜 엔진은 그 두 검사의 앞부분을 그대로 쓴다.
 */
const fs=require('fs'),path=require('path'),Q=path.join(__dirname,'..');
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const part=(f,end)=>{const s=fs.readFileSync(path.join(Q,f),'utf8'),i=s.indexOf(end);if(i<0)throw Error('앞부분을 못 찾음 '+f);return s.slice(0,i);};
const load=(f,end,out)=>new Function('require','__dirname','process','console',part(f,end)+`\nreturn ${out};`)(require,path.join(__dirname,'..',path.dirname(f)),{argv:['','']},{log(){},error(){},warn(){}});
const {engine}=load('r1812/r1812-cpu-check.cjs','// ── R: 세 번','{engine}'),W=load('r1813/r1813-cpu-check.cjs','T(\'⑥ 판마다 값이','{world,cam,rule}');
const near=(a,b,e)=>Math.abs(a-b)<=e;
// 본편: 회오리 하나하나를 시간대로 적는다
function film(set){const E=engine();set&&set(E);const log=[];E.R();E.run(2.6,()=>{const S=new Map((E.W().inspect().shots||[]).map(s=>['r1812:whirl:'+s.id%256,s]));for(const c of E.paint())if(/^r1812:whirl/.test(c.owner.id)&&c.op!=='lighter'){const s=S.get(c.owner.id);log.push({t:E.time-E.t0,id:c.owner.id,v:s?.volley,a:c.alpha,x:c.owner.x,y:c.owner.y});}});return{E,log};}
{const {E,log}=film(),at=E.W().rule.r.at,life=E.W().rule.r.tornadoLife,end=v=>Math.max(...log.filter(l=>l.v===v).map(l=>l.t))-at[v],top=v=>Math.max(...log.filter(l=>l.v===v).map(l=>l.a)),e=[0,1,2].map(end);
 ok('① 앞의 두 파동 회오리는 셋째보다 .1초 먼저 사라진다',near(e[2]-e[0],.1,.025)&&near(e[2]-e[1],.1,.025),e);ok('① 셋째 파동은 제 수명을 다 쓴다',near(e[2],life,.03),[e[2],life]);
 ok('① 가장 진한 때의 짙기는 세 파동이 같다(.55~.62)',[0,1,2].every(v=>top(v)>=.55&&top(v)<=.62),[0,1,2].map(top));
 ok('① 한 장면 사이에 .2 넘게 뚝 끊기지 않는다',(()=>{const m=new Map();let j=0;for(const l of log){const k=l.v+l.id,p=m.get(k);if(p&&l.t-p.t<.03)j=Math.max(j,p.a-l.a);m.set(k,l);}return j<=.2;})());}
{// 첫 파동 첫 회오리가 가는 길 위에 적을 세운다
 const base=film(),one=base.log.filter(l=>l.v===0),id=one[0].id,way=one.filter(l=>l.id===id),mid=way.reduce((p,l)=>Math.abs(Math.hypot(l.x-20,l.y-20)-4.5)<Math.abs(Math.hypot(p.x-20,p.y-20)-4.5)?l:p),with1=film(E=>{E.foe(mid.x-20,mid.y-20);}),b=with1.log.filter(l=>l.v===0&&l.id===id),at=(L,t)=>L.reduce((p,l)=>Math.abs(l.t-t)<Math.abs(p.t-t)?l:p);
 const r=at(b,mid.t).a/mid.a;ok('② 적의 몸 위에서는 원래의 .5~.75 로 옅다',r>=.5&&r<=.75,r);
 const far=b.filter(l=>Math.hypot(l.x-mid.x,l.y-mid.y)>1.8).map(l=>l.a/at(way,l.t).a);ok('② 1.8칸 넘게 떨어지면 그대로다',far.length>5&&far.every(v=>near(v,1,1e-6)),far.slice(0,5));
 const seq=b.map(l=>l.a/at(way,l.t).a);ok('② 다가가고 멀어질 때 한 장면에 .2 넘게 뛰지 않는다',seq.every((v,i)=>!i||Math.abs(v-seq[i-1])<=.2),seq.map(v=>+v.toFixed(2)));
 const dead=film(E=>{const e=E.foe(mid.x-20,mid.y-20);e.hp=0;});ok('② 쓰러진 적은 세지 않는다',near(at(dead.log.filter(l=>l.v===0&&l.id===id),mid.t).a,mid.a,1e-6));
 const nan=film(E=>{E.foe(1,1,{x:NaN});E.room.enemies.push(null);});ok('② 자리가 이상한 적이 있어도 그대로 그린다',nan.log.length===base.log.length&&nan.log.every(l=>Number.isFinite(l.a)),[nan.log.length,base.log.length]);
 const wave=E=>{const m=[];E.R();E.run(1.2,()=>{for(const c of E.paint())if(/^r1812:wave/.test(c.owner.id)&&c.op!=='lighter')m.push(c.alpha);});return m;},A=engine(),B=engine();B.foe(mid.x-20,mid.y-20);ok('② 피의 검기는 건드리지 않는다',JSON.stringify(wave(A))===JSON.stringify(wave(B)));}
{const c=W.cam(),w=W.world(),L=[];w.S.cast();w.run(2.4,1/60,()=>{for(const q of w.S.quads(c))if(q.k==='tornado')L.push({t:w.S.clock(),i:q.i,a:q.a,over:q.over,side:Math.abs(q.c[0]-c.x)/Math.max(.2,c.z-q.c[2]),z:c.z-q.c[2],d:q.d,r:q.r});});
 const at=W.rule.r.at,e=[0,1,2].map(i=>Math.max(...L.filter(q=>q.i===i).map(q=>q.t))-at[i]);ok('① 탑: 앞의 두 파동 회오리가 .1초 먼저 사라진다',near(e[2]-e[0],.1,.025)&&near(e[2]-e[1],.1,.025),e);
 const full=L.filter(q=>q.r>2.9&&q.d>4.7&&q.over===0),inn=full.filter(q=>q.side<.7),out=full.filter(q=>q.side>1.2),top=l=>Math.max(0,...l.map(q=>q.a));
 ok('③ 탑: 화면 가운데의 회오리는 그대로 또렷하다(.5 넘음)',inn.length>10&&top(inn)>=.5,[inn.length,top(inn)]);ok('③ 탑: 화면 가장자리(1.2 밖)의 회오리는 .25 아래',out.length>5&&top(out)<=.25&&top(out)>0,[out.length,top(out)]);
 const mid=full.filter(q=>q.side>.88&&q.side<1.08);ok('③ 탑: 그 사이는 가운데와 가장자리의 중간이다',mid.length>2&&top(mid)<top(inn)&&top(mid)>top(out),[mid.length,top(mid)]);
 let lo=9;for(const k of ['wave'])for(let y=0;y<6.3;y+=.7){const w2=W.world();w2.S.cast();w2.run(.6,1/60,()=>{for(const q of w2.S.quads(W.cam(y)))if(q.k===k&&q.r>4)lo=Math.min(lo,q.a);});}ok('③ 탑: 피의 검기는 어느 방향에서도 계산이 유한하다',Number.isFinite(lo)&&lo>0,lo);}
const R=path.join(Q,'..'),yml=fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8');ok('pages.yml 이 이 검사를 돌린다',yml.includes('r96/qa/r1692/r1692-cpu-check.cjs'));
for(const f of ['slayer-waves-r1812.js','tower-slayer-r1813.js'])ok(f+' 배포 사본이 원본과 같다',fs.readFileSync(path.join(R,'client-source',f),'utf8')===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'));
const n=rows.filter(Boolean).length;console.log(`R1692 ${n}/${rows.length}`);process.exit(n===rows.length?0:1);
