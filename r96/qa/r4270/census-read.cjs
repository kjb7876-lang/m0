// R4270 census.mjs 결과를 읽어 영웅·몹 방향 왕복·깜빡임·한 바퀴를 적는다
const fs=require('fs'),D=180/Math.PI,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),CAM=Math.PI/4;
const {zig,flick,spin}=require('./turns.cjs');
for(const f of process.argv.slice(2))for(const r of JSON.parse(fs.readFileSync(f))){const F=r.F,sec=F.at(-1).t;const g=F.filter(f=>f.g!=null).map(f=>[f.t,f.g]),s=F.filter(f=>f.s!=null).map(f=>[f.t,f.s]);
 let back=0,mvn=0;for(const q of F)if(q.mv&&q.s!=null&&Math.hypot(q.vx,q.vy)>.5){mvn++;if(Math.abs(W(q.s-Math.atan2(q.vx,q.vy)))>1.75)back++;}
 console.log(`${r.z} ${r.w} ${r.hero} ${sec.toFixed(1)}s 영웅[몸방향 왕복 ${zig(g).n} 한바퀴 ${spin(g).n} | 보이는 몸 왕복 ${zig(s).n} 한바퀴 ${spin(s).n} ${spin(s).L.join()}] 뒷걸음 ${back}/${mvn}`);
 const M=new Map();for(const q of F)for(const e of q.e){if(e[3]==null)continue;if(!M.has(e[0]))M.set(e[0],{k:e[8],S:[],nav:[]});const m=M.get(e[0]);if(m.S.length&&q.t-m.S.at(-1)[0]>.3)m.S.push();m.S.push([q.t,e[3],e]);}
 let Z=0,K=0,T=0,by={};for(const [id,m] of M){const z=zig(m.S),k=flick(m.S);Z+=z.n;K+=k.n;T+=m.S.at(-1)[0]-m.S[0][0];const b=by[m.k]||(by[m.k]=[0,0,0]);b[0]+=z.n;b[1]+=k.n;b[2]++;m.z=z;m.kk=k;}
 console.log(`   몹 ${M.size}마리 ${T.toFixed(0)}마리초 왕복 ${Z} (${(Z/T*60).toFixed(1)}/분) 좌우깜빡 ${K} (${(K/T*60).toFixed(1)}/분)`,JSON.stringify(by));
 if(process.env.V){const id=[...M].sort((a,b)=>b[1].kk.n+b[1].z.n-a[1].kk.n-a[1].z.n)[0];if(id){console.log(id[0],id[1].k,id[1].z.L.join(),'|',id[1].kk.L.join());}}}
