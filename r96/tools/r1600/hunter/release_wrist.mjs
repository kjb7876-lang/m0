// R3101 셋째 화살을 놓은 뒤 오른손이 팔뚝 위로 뒤집히던 장면들을, 앞뒤 성한 장면의 손목(팔뚝 기준 회전)으로 이어 준다. 손목 하나의 장면 몇 개만 바꾸고 나머지는 한 바이트도 안 바꾼다.
//  node release_wrist.mjs <고치기 전 motion.bin> <새 motion.bin> [처음 장면=54] [끝 장면=62]
import fs from 'node:fs';
const [,,src,out,a0='54',a1='62']=process.argv,b=Buffer.from(fs.readFileSync(src)),n=b.readUInt32LE(4),h=JSON.parse(b.subarray(8,8+n)),A=+a0,B=+a1,K=h.bones.indexOf('Weapon_Socket_R')*4,at=i=>8+n+((h.clips.chain.at+i)*h.stride+K)*2,ease=u=>u*u*(3-2*u);
const get=i=>{const q=[0,1,2,3].map(k=>b.readInt16LE(at(i)+k*2)/32767),l=Math.hypot(...q);return q.map(v=>v/l);};
const p=get(A),q=get(B);let c=p.reduce((s,v,k)=>s+v*q[k],0);if(c<0){c=-c;q.forEach((v,k)=>{q[k]=-v;});}const w=Math.acos(Math.min(1,c));
for(let i=A+1;i<B;i++){const u=ease((i-A)/(B-A)),s=w<1e-4?[1-u,u]:[Math.sin((1-u)*w)/Math.sin(w),Math.sin(u*w)/Math.sin(w)];p.forEach((v,k)=>b.writeInt16LE(Math.round((v*s[0]+q[k]*s[1])*32767),at(i)+k*2));}
fs.writeFileSync(out,b);console.log('앞뒤 손목 사이',(w*360/Math.PI).toFixed(0)+'도, 바꾼 장면',B-A-1);
