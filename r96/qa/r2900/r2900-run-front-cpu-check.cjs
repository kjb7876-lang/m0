// R2900 기억사수: 화면 아래(카메라 쪽)로 달릴 때도 사람으로 읽힌다 — 계산 회귀(Node, 그래픽 없음)
//  사용자(12-26) "기억사수영웅위에서 아래로걸을때이미지가 좀 버그있는거 같은거지". 본편에서 다시 해 보니 네 가지가 겹쳐 있었다:
//  ① 긴 외투가 45도 넘게 뒤로 날려, 30도 위에서 내려다보는 카메라에는 옆구리의 하얀 조각만 남음 ② 두 발이 한 줄로 디뎌 다리가 하나로 보임
//  ③ 비스듬히 늘어뜨린 총열 넷이 다리를 가림 ④ 몸보다 밝고 굵은 흰 테가 먹선과 번갈아 얼룩말 무늬가 됨
//  ⑤ 멈추면 예전 자세 그대로 ⑥ 다른 영웅은 쓰지 않는다
const S=require('../r1610/sim.cjs'),{RIG,HE}=S,{hypot,abs,min,max,sin,cos,PI,atan2,round}=Math,D=180/PI;let fail=0,n=0;
const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ID='gunner',M=S.load(ID),B=HE[ID].body,UP=cos(30/D),AWAY=sin(30/D);// 카메라 30도: 화면 위 = 높이×cos30 + 카메라에서 멀어진 만큼×sin30
const screen=(p,o)=>[p[0]-o[0],(p[1]-o[1])*UP-(p[2]-o[2])*AWAY];// 영웅은 +z(카메라 쪽)로 달린다
// 달리기: go 에 출발, stop 에 멈춤. 쏘기는 shot
function run(fps,T,{go=.2,stop=9,shot=[],body=B}={}){const rig=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[0,.5,.866]},rows=[],at=(b,v=[0,0,0])=>{const o=[0,0,0];rig.at(rig.ix[b],v,o);return o;};
 for(let i=0;i<round(T*fps);i++){const t=i/fps;I.moving=t>=go-1e-9&&t<stop-1e-9;I.vel=I.moving?[0,1]:[0,0];if(I.moving)I.z+=M.speed/fps;const k=shot.findLast?shot.findLast(q=>q<=t+1e-9):shot.filter(q=>q<=t+1e-9).pop();if(k!==undefined&&(!I.attack||I.attack.id!==k*100))I.attack={id:k*100,lead:.012,cd:.5};
  rig.step(1/fps,I);const hip=at('Pelvis'),st={};for(const s of rig.cloth.st)st[s.id]=Array.from({length:s.b.length+1},(_,j)=>[s.p[j*3],s.p[j*3+1],s.p[j*3+2]]);
  rows.push({t,hip,st,ank:[at('Foot_L'),at('Foot_R')],knee:[at('Shin_L'),at('Shin_R')],toe:[at('Toe_L'),at('Toe_R')],mz:at('Weapon',HE[ID].gun.muzzle),bk:at('Weapon',HE[ID].gun.back)});}
 return rows;}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,r2=x=>+x.toFixed(2),SIDE=(r,o)=>Object.keys(r.st).filter(k=>k[0]===o&&'01'.includes(k[1]));
// 한쪽(L·R) 앞 두 갈래의 끝이 골반 아래로 얼마나(m), 몸 가운데에서 옆으로 얼마나 나와 보이나
const tail=(r,o)=>{const e=SIDE(r,o).map(k=>screen(r.st[k][r.st[k].length-1],r.hip));return{drop:max(...e.map(q=>-q[1])),out:max(...e.map(q=>abs(q[0])))};};
const lean=(r,k)=>{const p=r.st[k],a=p[0],b=p[p.length-1];return atan2(a[2]-b[2],a[1]-b[1])*D;};// 뒤로 날린 각(0 = 곧게 늘어짐)
for(const fps of [60,30,20]){const R=run(fps,3.2),S1=R.filter(r=>r.t>1.0),up=R.filter(r=>r.t>.45&&r.t<=1.0);
 for(const o of ['L','R']){const q=S1.map(r=>tail(r,o)),u=up.map(r=>tail(r,o)),d=avg(q.map(x=>x.drop)),w=avg(q.map(x=>x.out)),bad=q.filter(x=>x.drop<.10).length/q.length;
  ok(d>=.24,'① '+fps+'장·'+o+': 앞에서 본 자락이 골반 아래로 드리움(평균 m, 24cm 넘게)',r2(d));ok(bad<=.08,'① '+fps+'장·'+o+': 자락이 조각만 남는 장면(10cm 아래)이 드묾(비율)',r2(bad));ok(w>=.20,'① '+fps+'장·'+o+': 다리 옆으로 벌어져 보임(평균 m, 20cm 넘게)',r2(w));
  ok(avg(u.map(x=>x.drop))>=.16,'① '+fps+'장·'+o+': 막 뛰기 시작한 반 초에도 드리움(평균 m)',r2(avg(u.map(x=>x.drop))));}
 const L=Object.keys(S1[0].st).filter(k=>/^[LR][01]$/.test(k)).map(k=>avg(S1.map(r=>lean(r,k))));ok(L.every(a=>a>=8&&a<=42),'① '+fps+'장: 그래도 달리는 바람에 뒤로 흐름(8~42도)',L.map(round));
 const f=avg(S1.map(r=>abs(r.ank[0][0]-r.ank[1][0])));ok(f>=.17&&f<=.26,'② '+fps+'장: 두 발목이 옆으로 벌어져 두 다리로 보임(평균 m, .17~.26)',r2(f));
 const g=S1.map(r=>-screen(r.mz,r.hip)[1]),kn=S1.map(r=>-max(...r.knee.map(k=>screen(k,r.hip)[1])));ok(avg(g)<=avg(kn),'③ '+fps+'장: 총구가 앞에서 본 무릎보다 위(골반 아래 m, [총구, 무릎])',[r2(avg(g)),r2(avg(kn))]);
 ok(S1.every(r=>{const y=(r.mz[1]-r.bk[1])/hypot(r.mz[0]-r.bk[0],r.mz[1]-r.bk[1],r.mz[2]-r.bk[2]);return y>-.34&&y<.82;}),'③ '+fps+'장: 총구가 다리 앞으로 늘어지지 않는다(아래로 20도 안. 위로는 R2917 부터 가슴 앞에 세워 안으므로 55도까지)');}
// ④ 테: 흰 외투보다 어둡고 푸르며, 몸보다 굵지 않게
{const L=HE[ID].line||{},p=HE[ID].pale||[1,1,1],y=.2126*p[0]+.7152*p[1]+.0722*p[2];ok(y<=.60&&p[2]>p[0]*1.5,'④ 테의 밝기 0.60 아래, 푸른빛(흰 외투와 갈라짐)',[r2(y),p]);ok(L.wide<=2.55,'④ 테가 예전(2.65)보다 굵지 않음',L.wide);}
// ⑤ 멈추면: 달릴 때만 다른 무게를 뺀 몸과 견줘, 1.2초 뒤 자락이 같은 자리
{const b={...B,coat:{...B.coat,stride:undefined}},a=run(60,4.2,{stop:2.2}),o=run(60,4.2,{stop:2.2,body:b}),d=t=>{const i=round(t*60),x=a[i],y=o[i];return 100*max(...Object.keys(x.st).flatMap(k=>x.st[k].map((p,j)=>hypot(p[0]-y.st[k][j][0]-(x.hip[0]-y.hip[0]),p[1]-y.st[k][j][1],p[2]-y.st[k][j][2]-(x.hip[2]-y.hip[2])))));};
 ok(d(.1)<1e-6,'⑤ 서 있을 때의 외투는 그대로(cm)',r2(d(.1)));ok(d(3.9)<=2.5,'⑤ 멈춘 지 1.7초 뒤 예전 자리로 돌아옴(cm)',r2(d(3.9)));
 let v=0,at=0;for(let i=1;i<a.length;i++)for(const k in a[i].st)a[i].st[k].forEach((p,j)=>{const q=a[i-1].st[k][j],e=hypot(p[0]-q[0]-(a[i].hip[0]-a[i-1].hip[0]),p[1]-q[1],p[2]-q[2]-(a[i].hip[2]-a[i-1].hip[2]));if(e>v){v=e;at=a[i].t;}});ok(v<=.16,'⑤ 출발하고 멈출 때 자락이 한 장면에 튀지 않음(골반에 견줘 m, .16 아래)',[r2(v),r2(at)]);}
// 달리다 쏘고 다시 달려도 자락이 튀지 않음
{const a=run(60,3,{shot:[1,1.5]});let v=0;for(let i=1;i<a.length;i++)for(const k in a[i].st)a[i].st[k].forEach((p,j)=>{const q=a[i-1].st[k][j];v=max(v,hypot(p[0]-q[0]-(a[i].hip[0]-a[i-1].hip[0]),p[1]-q[1],p[2]-q[2]-(a[i].hip[2]-a[i-1].hip[2])));});ok(v<=.20,'⑤ 달리며 쏴도 자락이 튀지 않음(m)',r2(v));}
// ⑥
ok(Object.entries(HE).filter(([k,h])=>h.body&&h.body.coat&&h.body.coat.stride).map(x=>x[0]).join()===ID,'⑥ 달릴 때만 무거운 외투는 기억사수만',Object.entries(HE).filter(([k,h])=>h.body&&h.body.coat&&h.body.coat.stride).map(x=>x[0]));
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
