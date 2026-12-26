// 손 안에서 무기가 제 길이 축을 도는 각(도)을 장면마다 잰다: 손에서 본 무기 회전의 변화에서 길이(Y) 축 몫만 뽑는다
//  MOT=<동작 파일> 이면 그 동작으로, SRC=<폴더> 면 그 폴더의 코드로 잰다(고치기 전과 견줄 때)
const fs=require('fs'),{load,S:SS}=require('../r2902/body.cjs'),{atan2,abs,hypot,acos,min,PI}=Math;
if(process.env.MOT){const b=fs.readFileSync(process.env.MOT);SS.load=()=>SS.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));}
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],inv=q=>[-q[0],-q[1],-q[2],q[3]],rot=(q,v)=>{const r=mul(mul(q,[...v,0]),inv(q));return r.slice(0,3);};
const bodies=new Map();
// 한 줄 = {t, spin: 지난 장면부터 손 안에서 돈 각, kind, clip, 칼끝·칼자루·두 손·칼날 방향(모델 기준)}
module.exports=async(hero,ev,a,b,tip=1.48,end=-.31)=>{if(!bodies.has(hero))bodies.set(hero,await load(hero));const B=bodies.get(hero),T=[],R=[];for(let f=Math.round(a*60);f<=Math.round(b*60);f++)T.push(f/60);let p=null;
 B.pose(ev,T,(V,rig,t)=>{const at=(M,i,n)=>[...M.slice(i*n,i*n+n)],w=rig.ix.Weapon,h=rig.ix.Weapon_Socket_R,l=rig.ix.Weapon_Socket_L,W=at(rig.GQ,w,4),H=at(rig.GQ,h,4),P=at(rig.GP,w,3),q=mul(inv(H),W);let spin=0;if(p){let d=mul(inv(p),q);if(d[3]<0)d=d.map(v=>-v);spin=2*atan2(d[1],d[3])*180/PI;}p=q;const pt=k=>rot(W,[0,k,0]).map((v,i)=>v+P[i]);R.push({t,spin,kind:rig.state.kind,clip:rig.state.clip,tip:pt(tip),end:pt(end),R:at(rig.GP,h,3),L:at(rig.GP,l,3),face:rot(W,[0,0,1]),head:at(rig.GP,rig.ix.Head,3)});});return R;};
