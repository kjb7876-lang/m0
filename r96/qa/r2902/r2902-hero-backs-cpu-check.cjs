// R2902 윤서하와 미카엘라의 뒷모습 — 계산 회귀(Node, 그래픽 없음). 사용자(12-26) "기억사수정면등 영웅들 품질 확연히 떨어지는것도 품질올려줘"
//  고치기 전: 두 영웅 모두 등이 민무늬 천 한 장이고 밑단이 일자였다. 미카엘라는 배낭이 왼쪽에 치우쳐 붙어 있었다. 2D 원화의 뒷모습(assets/r130)에는 등의 끈 조임과 별 장식, 검은 등 갑옷과 빛나는 분홍 십자가가 있다.
//  ① 등이 한 색 천이 아님 ② 밑단이 뾰족함 ③ 등에서 빛나는 것 ④ 등의 장식이 움직여도 옷에 묻히지 않음 ⑤ 미카엘라의 등이 좌우로 고르고 왼쪽 겨드랑이에 구멍이 없음 ⑥ 길어진 자락이 땅에 묻히지 않음 ⑦ 한도와 뼈
//  DIR=<예전 GLB 폴더> 를 주면 그 몸으로 잰다(먼저 실패하는지 볼 때)
const {load,S}=require('./body.cjs'),{abs,min,max,PI,floor}=Math;let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
const MOVES=[['서기',[],[1]],['달리기',[[.2,{moving:true,vel:[0,1]}]],[1.2,1.3,1.4,1.5,1.6]],['기본 공격',[[.4,{attack:{id:1,lead:.16,cd:.6}}]],[.5,.62,.8]],['W',[[.4,{skill:{id:2,name:'W'}}]],[.6,.9]],['E',[[.4,{skill:{id:3,name:'E'}}]],[.6,.9]],['R',[[.4,{skill:{id:4,name:'R'}}]],[.7,1.1]]];
(async()=>{for(const [hero,ko] of [['seoha','윤서하'],['michaela','미카엘라']]){const b=await load(hero,process.env.DIR),{X,I,T}=b,cloth=b.tie(/^(Skirt|Pelvis|Spine)/),back=b.view(X,PI,10),cell=[];
 const at=o=>[(back.NX/2-o%back.NX)*back.G,(floor(o/back.NX))*back.G-.3];
 for(let o=0;o<back.F.length;o++){const t=back.F[o];if(t<0||cloth[t]<.9)continue;const m=b.mid(t);if(m[2]<.03&&m[1]>.30&&m[1]<1.32&&abs(m[0])<.30)cell.push(o);}
 {const L=b.colours(back,cell).map(lum),s=[...L].sort((a,z)=>a-z),md=s[floor(s.length*.62)],same=L.filter(v=>abs(v-md)<.10).length/L.length;ok(same<=.62,`${ko} ① 등과 자락이 한 색 천이 아님 [한 색으로 보이는 몫]`,r2(same));}
 {const sk=b.tie(/^Skirt/),lo={};for(let t=0;t<T;t++)if(sk[t]>.6)for(let v=0;v<3;v++){const i=I[t*3+v]*3,a=floor(Math.atan2(abs(X[i]),X[i+2])/PI*180/6);lo[a]=min(lo[a]??9,X[i+1]);}const h=Object.entries(lo).filter(([a])=>a*6>=84&&a*6<=162).map(x=>x[1]),d=max(...h)-min(...h);ok(d>=.09,`${ko} ② 뒤쪽 밑단이 뾰족한 갈래 [가장 긴 끝과 짧은 곳의 차이 m]`,r2(d));}
 {const own=b.tie(hero==='seoha'?/^Halo/:/^Spine/),c=[];for(let o=0;o<back.F.length;o++)if(back.F[o]>=0&&own[back.F[o]]>.9)c.push(o);const g=c.length?b.colours(back,c,'emi').filter(e=>max(...e)>.35).length*back.G*back.G*1e4:0;ok(g>=5,`${ko} ③ 뒤에서 빛나는 ${hero==='seoha'?'후광의 돌':'십자가'} [cm²]`,r2(g));}
 // 등 한가운데에 붙은 작은 조각들: 등 뒤에서 본 넓이가 움직여도 남아 있나
 const orn=new Set(Object.entries(b.P).filter(([,q])=>q.n<400&&q.hi[2]<.02&&q.lo[1]>.55&&q.hi[1]<1.34&&abs(q.lo[0]+q.hi[0])<.05&&q.hi[0]-q.lo[0]<.26).map(x=>+x[0]));
 const area=(V,rig)=>{const p=rig.ix.Spine_Chest,g=k=>rig.GP[rig.ix.Pelvis*3+k],q=rig.GQ,o=p*4,f=[2*(q[o]*q[o+2]+q[o+3]*q[o+1]),1-2*(q[o]*q[o]+q[o+1]*q[o+1])],y=Math.atan2(f[0],f[1])+PI,w=b.view(V,y,10,[g(0),0,g(2)],.005,220,420,t=>orn.has(b.pc[t])||cloth[t]>.9);let s=0;for(const t of w.F)if(t>=0&&orn.has(b.pc[t]))s++;return s*.25;};
 let stand=0,low=9,hole=[0,''],least=[9,''];const arm=b.tie(/^(Arm_L|Spine|Clavicle_L)/);
 for(const [name,ev,ts] of MOVES)b.pose(ev,ts,(V,rig,t)=>{const a=area(V,rig);if(name==='서기')stand=a;else if(stand&&a/stand<least[0])least=[a/stand,name+' '+t];for(let t=0;t<T;t++)if(cloth[t]>.9)low=min(low,V[I[t*3]*3+1]);
  if(hero==='michaela'){const e=rig.ix.Arm_L*3,s=rig.ix.Spine_Chest*3,c=[0,1,2].map(k=>(rig.GP[e+k]+rig.GP[s+k])/2),q=rig.GQ,o=rig.ix.Spine_Chest*4,y=Math.atan2(2*(q[o]*q[o+2]+q[o+3]*q[o+1]),1-2*(q[o]*q[o]+q[o+1]*q[o+1]));for(const g of [2.3,2.9]){const w=b.view(V,y+g,25,[c[0],c[1]-.10,c[2]],.004,70,110);let h=0;for(let o=0;o<w.F.length;o++)if(w.F[o]>=0&&w.K[o]&&arm[w.F[o]]>.8)h++;h*=.16;if(h>hole[0])hole=[h,name+' '+t];}}});
 ok(stand>=60&&least[0]>=.55,`${ko} ④ 등의 장식이 넉넉하고(서 있을 때 cm²) 움직여도 옷에 안 묻힘 [넓이, 가장 가려졌을 때의 몫]`,[r2(stand),r2(least[0]),least[1]]);
 ok(low>=.02,`${ko} ⑥ 길어진 자락이 땅에 안 묻힘 [가장 낮은 천 m]`,r2(low));
 if(hero==='michaela'){let l=0,r=0;for(let o=0;o<back.F.length;o++){const t=back.F[o];if(t<0||cloth[t]<.9)continue;const m=b.mid(t);if(m[2]<-.01&&m[1]>1.06&&m[1]<1.26){if(m[0]>0)l=max(l,-m[2]);else r=max(r,-m[2]);}}ok(abs(l-r)<.012,'미카엘라 ⑤ 등이 좌우로 고름(한쪽에 치우친 배낭 없음) [왼쪽, 오른쪽 두께 m]',[r2(l),r2(r)]);ok(hole[0]<=5,'미카엘라 ⑤ 왼쪽 겨드랑이에 속이 비치는 구멍이 없음 [cm²]',[r2(hole[0]),hole[1]]);}
 ok(b.tris<=60000&&b.NV<65535&&b.bytes<=1.6e6&&b.joints.length===b.nm.length&&b.joints.every((x,i)=>x===b.nm[i]),`${ko} ⑦ 한도(세모 6만, 꼭짓점 65535, 1.6MB)와 뼈 차례`,[b.tris,b.NV,b.bytes,b.joints.length]);}
console.log(bad?`실패 ${bad}/${n}`:`통과 ${n}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
