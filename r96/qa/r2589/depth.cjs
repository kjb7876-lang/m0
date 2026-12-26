// 무기가 제 몸속으로 들어간 깊이(cm). 무기의 꼭짓점이 닫힌 몸 덩어리 안에 있으면(감긴 수 > 0) 가장 가까운 몸 꼭짓점까지의 거리를 잰다. 두 손 둘레 17cm(쥔 자리)와 손가락은 뺀다
//  qa/r2588/weapon.cjs 는 스치기만 해도 세므로, 얼마나 깊은지는 이것으로 본다. MOT=<동작 파일>, SRC=<폴더>
const {load,rigid,NODE}=require('../r2588/weapon.cjs'),{hypot,min,max,floor,abs}=Math;
const got=new Map(),pair=async(hero,dir)=>{const k=hero+'|'+(dir||'');if(!got.has(k))got.set(k,[await load(hero,dir),await(hero==='hunter'?load:rigid)(hero,dir,NODE[hero])]);return got.get(k);};
// skip = 빼고 잴 몸의 이름(정규식). 두 점 아래로 걸린 것과 30cm 넘는 것은 재는 줄이 겉면 틈으로 샌 것이라 뺀다(skip 을 준 때만)
module.exports=async(hero,ev,times,dir,skip)=>{const [B,W]=await pair(hero,dir),nm=B.nm;
const G=.05,rows=[],hs=['Weapon_Socket_L','Weapon_Socket_R'].map(n=>nm.indexOf(n));
const pts=[...new Set(W.I)].filter((_,i)=>i%2===0||W.I.length<9000);
B.pose(ev,times,(V,rig,t)=>{const U=W.skin(rig),I=B.I,col=new Map(),key=(y,z)=>(y+400)*1000+z+400;
 for(let q=0;q<B.T;q++){let ly=9,hy=-9,lz=9,hz=-9;for(let v=0;v<3;v++){const i=I[q*3+v]*3;ly=min(ly,V[i+1]);hy=max(hy,V[i+1]);lz=min(lz,V[i+2]);hz=max(hz,V[i+2]);}for(let y=floor(ly/G);y<=floor(hy/G);y++)for(let z=floor(lz/G);z<=floor(hz/G);z++){const k=key(y,z);let c=col.get(k);if(!c)col.set(k,c=[]);c.push(q);}}
 const gs=hs.map(h=>[0,1,2].map(k=>rig.GP[h*3+k]));let D=0,at='',n=0;
 for(const v of pts){const x=U[v*3],y=U[v*3+1]+1.3e-5,z=U[v*3+2]+1.7e-5;if(gs.some(g=>hypot(x-g[0],y-g[1],z-g[2])<.17))continue;const c=col.get(key(floor(y/G),floor(z/G)));if(!c)continue;let w=0;
  for(const q of c){const a=I[q*3]*3,b=I[q*3+1]*3,d=I[q*3+2]*3,ay=V[a+1]-y,az=V[a+2]-z,by=V[b+1]-y,bz=V[b+2]-z,cy=V[d+1]-y,cz=V[d+2]-z,A=by*cz-bz*cy,Bb=cy*az-cz*ay,C=ay*bz-az*by,S=A+Bb+C;if((A>0&&Bb>0&&C>0)||(A<0&&Bb<0&&C<0)){const X=(A*V[a]+Bb*V[b]+C*V[d])/S;if(X>x)w+=S>0?1:-1;}}
  if(w<=0)continue;let m=9,mq=0;for(let i=0;i<V.length;i+=3){const e=abs(V[i]-x);if(e>=m)continue;const r=hypot(e,V[i+1]-y,V[i+2]-z);if(r<m){m=r;mq=i/3;}}
  let bb=0,ww=-1;for(let e=0;e<4;e++)if(B.WT[mq*4+e]>ww){ww=B.WT[mq*4+e];bb=B.JT[mq*4+e];}
  if(/Hand|Finger|Thumb|Weapon_Socket/.test(nm[bb])||skip&&(skip.test(nm[bb])||m>.3))continue;n++;if(m>D){D=m;at=nm[bb];}}
 rows.push({t:+t.toFixed(3),cm:skip&&n<3?0:D*100,at,n});});return rows;};
