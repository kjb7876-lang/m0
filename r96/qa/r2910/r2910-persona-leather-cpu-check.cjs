// R2910 페르소나 앞모습: 게임 크기(내려다보는 각 35도)에서 다리와 장화가 한 덩이 어둠으로 뭉개지던 것. 화면은 그리지 않고 모델의 그림을 앞에서 본 칸마다 읽는다
//  ① 바지: 앞에서 본 밝기와 밝고 어두움의 폭  ② 장화: 갈색이 아니라 검은 가죽, 은빛 버클과 빛줄기  ③ 눈빛: 위에서 봐도 앞머리 사이로 푸른 빛 둘이 새고, 뒤에서는 안 보인다
//  ④ 앞자락: 원화의 외투처럼 허리띠 아래로 찢긴 두 갈래가 허벅지를 덮는다. 앞은 열려 있고, 달리고 치는 동안 바지가 뚫고 나오지 않는다
//  ⑤ 그 밖의 모양(가슴 위, 무릎 아래, 옆과 뒤)은 그대로(was.json, R2909 의 모델에서 적음), 한도 안
//  고치기 전: GLB=<예전 모델 폴더> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다
const fs=require('fs'),path=require('path'),{load}=require('../r2902/body.cjs'),F=path.join(__dirname,'was.json'),{max,min}=Math;let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r3=x=>+(x??NaN).toFixed(3);
const L=c=>.3*c[0]+.59*c[1]+.11*c[2],q=(a,p)=>a.slice().sort((x,y)=>x-y)[min(a.length-1,Math.floor(p*a.length))],mean=a=>a.reduce((x,y)=>x+y,0)/max(1,a.length);
(async()=>{const b=await load('persona',process.env.GLB),Y=t=>b.mid(t)[1],sil=(use,yaw)=>{const w=b.view(b.X,yaw,0,[0,0,0],.005,240,460,use);let n=0;for(const f of w.F)if(f>=0)n++;return n;},now={joints:b.joints.length,top:[0,1.57,3.14,-1.57].map(y=>sil(t=>Y(t)>.97,y)),legs:[0,1.57,3.14,-1.57].map(y=>sil(t=>Y(t)<.47,y)),back:sil(()=>true,3.14)};if(process.env.WAS){fs.writeFileSync(F,JSON.stringify(now)+'\n');console.log('적음');return;}
 const EL=35,front=[0,.45,-.45],leg=b.tie(/^(Thigh|Shin|Knee|Foot|Toe)_/),all=[];
 for(const yaw of front){const w=b.view(b.X,yaw,EL,[0,0,0],.004,300,560),cell=(f)=>{const o=[];for(let i=0;i<w.F.length;i++)if(w.F[i]>=0&&f(w.F[i]))o.push(i);return o;};
  const thigh=b.colours(w,cell(t=>leg[t]>.6&&Y(t)>.40&&Y(t)<.78)),boot=b.colours(w,cell(t=>leg[t]>.6&&Y(t)<.33)),eyes=b.colours(w,cell(t=>Y(t)>1.45&&Y(t)<1.56),'emi');all.push({yaw,thigh,boot,eyes});}
 for(const {yaw,thigh,boot,eyes} of all){const T=thigh.map(L),B=boot.map(L),N=`${yaw?(yaw>0?'오른 앞':'왼 앞'):'정면'}: `;
  ok(T.length>400&&q(T,.5)>=.085,N+'바지가 검은 덩이로 묻히지 않음 [칸, 가운데 밝기]',[T.length,r3(q(T,.5))]);ok(q(T,.95)-q(T,.05)>=.13,N+'바지 주름과 무릎 결의 밝고 어두움의 폭',r3(q(T,.95)-q(T,.05)));
  ok(B.length>400&&q(B,.95)>=.24&&q(B,.25)<=.11,N+'장화는 바탕이 검고 빛줄기와 버클이 밝음 [칸, 밝은 데, 어두운 데]',[B.length,r3(q(B,.95)),r3(q(B,.25))]);ok(mean(boot.map(c=>c[0]-c[2]))<=.012,N+'장화가 갈색이 아님(붉은 값 - 푸른 값)',r3(mean(boot.map(c=>c[0]-c[2]))));
  const g=eyes.filter(c=>c[2]>.45&&c[2]>c[0]*1.3);ok(g.length>=(yaw?6:12),N+'내려다봐도 앞머리 사이로 푸른 눈빛이 샘 [칸]',g.length);ok(g.length<=130,N+'눈빛이 얼굴을 덮지 않음 [칸]',g.length);}
 {const w=b.view(b.X,Math.PI,EL,[0,0,0],.004,300,560),o=[];for(let i=0;i<w.F.length;i++)if(w.F[i]>=0&&Y(w.F[i])>1.3)o.push(i);const g=b.colours(w,o,'emi').filter(c=>max(...c)>.2).length;ok(o.length>300&&g===0,'뒤에서는 눈빛이 안 보임 [본 칸, 빛나는 칸]',[o.length,g]);}
 // ④ 앞자락 = 허리에서 무릎까지 걸친 닫힌 조각 둘. 제 앞만 그린 칸 가운데 바지에 가려지지 않은 몫을 움직임마다 잰다
 {const T=Object.entries(b.P).filter(([k,q])=>q.lo[1]>.45&&q.hi[1]>.90&&q.hi[1]<.96&&q.hi[1]-q.lo[1]>.3&&q.n>150&&q.n<700).map(([k])=>+k),low=T.map(k=>b.P[k]);
  ok(T.length===2&&low[0].lo[0]*low[1].lo[0]<0,'앞자락이 좌우로 한 갈래씩 있음 [위, 아래 m]',low.map(q=>[r3(q.hi[1]),r3(q.lo[1])]));
  if(T.length===2){const is=t=>T.includes(b.pc[t]),pants=t=>leg[t]>.5&&Y(t)>.42&&Y(t)<.93;{const w=b.view(b.X,0,0,[0,0,0],.004,300,560);let gap=0,n=0;const row=Math.round((.64+.3)/.004);for(let x=0;x<w.NX;x++){const t=w.F[row*w.NX+x],X=(x-w.NX/2)*.004;if(t>=0&&Math.abs(X)<.16){n++;if(!is(t))gap++;}}ok(gap*.004>.07&&gap/n<.6,'앞이 열려 다리가 보임 [열린 너비 m]',r3(gap*.004));}
   const ragged=T.map(k=>{const y=[];for(let t=0;t<b.T;t++)if(b.pc[t]===k)for(let v=0;v<3;v++){const p=b.X[b.I[t*3+v]*3+1];if(p<.62)y.push(p);}return max(...y)-min(...y);});ok(min(...ragged)>.05,'밑단이 자로 자른 듯하지 않고 찢겨 있음 [가장 높은 데와 낮은 데의 차 m]',ragged.map(r3));
   const see=(V,yaw,c)=>{const a=b.view(V,yaw,EL,c,.006,260,360,t=>is(t)||pants(t)),z=b.view(V,yaw,EL,c,.006,260,360,is);let p=0,q=0;for(let i=0;i<z.F.length;i++)if(z.F[i]>=0&&!z.K[i]){q++;if(a.F[i]>=0&&is(a.F[i]))p++;}return p/max(1,q);};
   const chain=[[0,{calm:false}],...[0,1,2,3].map(i=>[.4+i*.42,{attack:{id:i+1,lead:.16,cd:.42}}])];for(const [what,ev,times] of [['달리기',[[0,{moving:true}]],[.5,.58,.66,.74,.82,.90,.98]],['이어 치기',chain,[.4,.55,.7,.95,1.1,1.4,1.8]],...['Q','W','E','R'].map(k=>[k,[[0,{calm:false}],[.4,{skill:{id:1,name:k}}]],[.5,.65,.8,.95,1.1]])]){let lo=9,at='';b.pose(ev,times,(V,rig,t)=>{const c=[rig.GP[3],0,rig.GP[5]];for(const yaw of front){const q=see(V,yaw,c);if(q<lo){lo=q;at=r3(t)+'초 '+yaw;}}});ok(lo>=.80,what+': 바지가 앞자락을 뚫고 나오지 않음 [가장 적게 보인 몫, 때]',[r3(lo),at]);}
   const c=b.colours(b.view(b.X,0,EL,[0,0,0],.004,300,560,is),(()=>{const w=b.view(b.X,0,EL,[0,0,0],.004,300,560,is),o=[];for(let i=0;i<w.F.length;i++)if(w.F[i]>=0)o.push(i);return o;})()),red=c.filter(q=>q[0]>.2&&q[0]>q[1]*2.5).length/c.length;ok(red>.25&&red<.70,'위는 검고 밑단으로 갈수록 핏빛 [붉은 칸의 몫]',r3(red));}}
 const was=JSON.parse(fs.readFileSync(F)),far=(a,z)=>max(...[].concat(a).map((v,i)=>Math.abs(v-[].concat(z)[i])/[].concat(z)[i]));for(const [k,m,lim] of [['joints','뼈의 수',0],['top','허리띠 위의 윤곽',.004],['legs','무릎 아래의 윤곽',.006],['back','뒤에서 본 윤곽',.012]])ok(far(now[k],was[k])<=lim,'그대로: '+m+' [달라진 몫]',r3(far(now[k],was[k])));
 ok(b.T<=60000&&b.NV<65535&&b.bytes<=1600000,'한도(세모 6만, 꼭짓점 65535, 1.6MB)',[b.T,b.NV,b.bytes]);
 const R=path.join(__dirname,'../../..');ok(fs.readFileSync(path.join(R,'.github/workflows/pages.yml'),'utf8').includes('qa/r2910/r2910-persona-leather-cpu-check.cjs'),'배포 검사 목록에 있음');
 console.log(JSON.stringify({n,fail:bad}));process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
