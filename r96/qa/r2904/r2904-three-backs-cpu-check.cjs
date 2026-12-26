// R2904 네온·라우렌·헌터의 뒷모습 — 계산 회귀(Node, 그래픽 없음). 사용자(12-26) "기억사수정면등 영웅들 품질 확연히 떨어지는것도 품질올려줘"
//  고치기 전: 네온은 갈색 민무늬 치마, 라우렌은 자주색 민무늬 외투와 아무것도 없는 등, 헌터는 붉은 통옷 한 벌과 오른쪽 옆에만 걸린 천이었다. 2D 원화의 뒷모습(assets/r130)과 선택 창 초상에는
//  네온 = 검은 쇠빛 자락에 빛나는 녹색 문양, 라우렌 = 짙은 보라 외투와 V 자 은빛 등판, 헌터 = 검은 가죽과 붉은 어깨판, 목에 두른 검은 두건, 등 가운데까지 오는 찢긴 붉은 천이 있다.
//  DIR=<예전 GLB 폴더> 를 주면 그 몸으로 잰다(먼저 실패하는지 볼 때)
const {load}=require('../r2902/body.cjs'),{abs,min,max,PI,floor}=Math;let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),lum=c=>.3*c[0]+.59*c[1]+.11*c[2],mid=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
const RUN=['달리기',[[.2,{moving:true,vel:[0,1]}]],[1.2,1.25,1.3,1.35,1.4,1.45,1.5,1.55,1.6]],MOVES=[['서기',[],[1]],RUN,['기본 공격',[[.4,{attack:{id:1,lead:.16,cd:.6}}]],[.5,.62,.8]],['W',[[.4,{skill:{id:2,name:'W'}}]],[.6,.9]],['E',[[.4,{skill:{id:3,name:'E'}}]],[.6,.9]],['R',[[.4,{skill:{id:4,name:'R'}}]],[.7,1.1]]];
(async()=>{for(const [hero,ko] of [['neon','네온'],['lauren','라우렌'],['hunter','헌터']]){const b=await load(hero,process.env.DIR),{X,I,T}=b,cloth=b.tie(/^(Skirt|Pelvis|Spine)/),sk=b.tie(/^Skirt/),hair=b.tie(/^(Tail|Hair|Head)/),back=b.view(X,PI,10,[0,0,0],.005,220,420,t=>hair[t]<.5),cm=c=>c.length*back.G*back.G*1e4;
 const pick=f=>{const c=[];for(let o=0;o<back.F.length;o++){const t=back.F[o];if(t>=0&&f(b.mid(t),t))c.push(o);}return c;},skirt=pick((m,t)=>sk[t]>.5&&m[2]<.03),spine=pick((m,t)=>cloth[t]>.9&&m[1]>1.0&&m[1]<1.33&&abs(m[0])<.13&&m[2]<0);
 if(hero!=='hunter'){const C=b.colours(back,skirt),E=b.colours(back,skirt,'emi');
  if(hero==='neon'){const br=C.filter(c=>c[0]>c[1]*1.12&&lum(c)<.4).length/C.length;ok(br<=.10,'네온 ① 치마가 갈색 천이 아님 [갈색으로 보이는 몫]',r2(br));}
  else{const v=mid(C.map(c=>c[2]/(c[0]+.01)));ok(v>=1.25,'라우렌 ① 외투가 자주색이 아니라 짙은 보라 [파랑/빨강]',r2(v));}
  ok(cm(skirt.filter((_,i)=>max(...E[i])>.35))>=60,`${ko} ② 자락에 빛나는 문양 [cm²]`,r2(cm(skirt.filter((_,i)=>max(...E[i])>.35))));
  const lo={};for(let t=0;t<T;t++)if(sk[t]>.6)for(let v=0;v<3;v++){const i=I[t*3+v]*3,a=floor(Math.atan2(abs(X[i]),X[i+2])/PI*180/6);lo[a]=min(lo[a]??9,X[i+1]);}const h=Object.entries(lo).filter(([a])=>a*6>=96).map(x=>x[1]),d=max(...h)-min(...h);ok(d>=.09,`${ko} ③ 뒤쪽 밑단이 뾰족한 갈래 [가장 긴 끝과 짧은 곳의 차이 m]`,r2(d));}
 else{const C=b.colours(back,spine),dark=C.filter(c=>lum(c)<.16&&c[0]<c[1]*1.9).length/C.length,red=C.filter(c=>c[0]>c[1]*2.4&&c[0]>.09).length/C.length;ok(dark>=.3&&red>=.15,'헌터 ① 등이 검은 가죽과 붉은 어깨판으로 나뉨 [검은 몫, 붉은 몫]',[r2(dark),r2(red)]);
  const c=pick((m,t)=>sk[t]>.5&&abs(m[0])<.045&&m[1]>.45&&m[1]<.9);ok(cm(c)>=150,'헌터 ② 찢긴 천이 등 가운데까지 옴 [가운데 9cm 폭의 넓이 cm²]',r2(cm(c)));
  const hd=Object.values(b.P).filter(q=>q.lo[0]<-.09&&q.hi[0]>.09&&q.lo[2]<-.09&&q.hi[2]>.05&&q.lo[1]>1.20&&q.hi[1]<1.46);ok(hd.length>0,'헌터 ③ 목을 한 바퀴 두른 두건 [조각 수]',hd.length);}
 // 등에 덧댄 작은 조각들(허리 장식, 등판): 뒤에서 본 넓이가 움직여도 남아 있나
 const orn=new Set(Object.entries(b.P).filter(([,q])=>q.n<400&&q.hi[2]<.03&&q.lo[1]>.75&&q.hi[1]<1.36&&q.hi[0]-q.lo[0]<.30&&abs(q.lo[0]+q.hi[0])<.17).filter(([p])=>{for(let t=0;t<T;t++)if(b.pc[t]==p)return cloth[t]>.6;}).map(x=>+x[0]));
 const legs=b.tie(/^Thigh/),rear=Array.from({length:T},(_,t)=>sk[t]>.5&&b.mid(t)[2]<-.05),area=(V,rig)=>{const p=rig.ix.Spine_Chest,g=k=>rig.GP[rig.ix.Pelvis*3+k],q=rig.GQ,o=p*4,f=[2*(q[o]*q[o+2]+q[o+3]*q[o+1]),1-2*(q[o]*q[o]+q[o+1]*q[o+1])],y=Math.atan2(f[0],f[1])+PI,w=b.view(V,y,10,[g(0),0,g(2)],.005,220,420,t=>orn.has(b.pc[t])||cloth[t]>.9);let s=0;for(const t of w.F)if(t>=0&&orn.has(b.pc[t]))s++;return s*.25;};
 let stand=0,low=[9,''],least=[9,''],poke=[0,''];
 for(const [name,ev,ts] of MOVES)b.pose(ev,ts,(V,rig,t0)=>{const a=area(V,rig);if(name==='서기')stand=a;else if(stand&&a/stand<least[0])least=[a/stand,name+' '+t0];for(let t=0;t<T;t++)if(cloth[t]>.9&&V[I[t*3]*3+1]<low[0])low=[V[I[t*3]*3+1],name+' '+t0];
  // 달릴 때 허벅지가 뒤 자락을 뚫고 나오나: 뒤에서 본 자락보다 1.5cm 넘게 앞에 보이는 허벅지
  if(name==='달리기'){const c=[rig.GP[rig.ix.Pelvis*3],0,rig.GP[rig.ix.Pelvis*3+2]],u=b.view(V,PI,10,c,.005,220,420,t=>rear[t]),w=b.view(V,PI,10,c,.005,220,420,t=>legs[t]>.6);let s=0;for(let o=0;o<u.F.length;o++)if(u.F[o]>=0&&w.F[o]>=0&&w.Z[o]<u.Z[o]-.015)s++;s*=.25;if(s>poke[0])poke=[s,name+' '+t0];}});
 ok(stand>=60&&least[0]>=.55,`${ko} ④ 등의 장식이 넉넉하고(서 있을 때 cm²) 움직여도 옷에 안 묻힘 [넓이, 가장 가려졌을 때의 몫]`,[r2(stand),r2(least[0]),least[1]]);
 ok(poke[0]<=12,`${ko} ⑤ 달릴 때 허벅지가 뒤 자락을 뚫지 않음 [cm²]`,[r2(poke[0]),poke[1]]);
 ok(low[0]>=-.02,`${ko} ⑥ 길어진 자락이 땅에 안 묻힘 [가장 낮은 천 m]`,[r2(low[0]),low[1]]);
 ok(T<=60000&&b.NV<65535&&b.bytes<=1.6e6&&b.joints.length===b.nm.length&&b.joints.every((x,i)=>x===b.nm[i]),`${ko} ⑦ 한도(몸 세모 6만, 꼭짓점 65535, 1.6MB)와 뼈 차례`,[T,b.NV,b.bytes,b.joints.length]);}
console.log(bad?`실패 ${bad}/${n}`:`통과 ${n}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
