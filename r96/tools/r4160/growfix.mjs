// growfix.mjs 모델.glb 새모델.glb [옛모델.glb] : 동작 표(clips.grow)가 크기를 바꾸는 뼈를 모두 card.grow 목록에 넣고,
//  새로 지은 동작에 그 뼈의 표가 없으면 서 있을 때 크기로 눌러 둔다(R4638). 치는 동작이고 옛모델의 같은 공격에 빛나는 몫이 있었으면 닿는 순간 그만큼 빛났다가 돌아온다.
import fs from 'node:fs';
const [src,out,old]=process.argv.slice(2),rd=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12);return [b,n,JSON.parse(b.subarray(20,20+n).toString('utf8'))];},ext=j=>[...(j.scenes||[]),...(j.nodes||[])].map(h=>h.extras).filter(e=>e&&e.clips&&e.card);
const [b,n,j]=rd(src),O=old?ext(rd(old)[2])[0]:null,mx=t=>Math.max(...t.map(x=>x[1]));let add=[],fill=0;
for(const e of ext(j)){const C=e.clips,L=new Set(e.card.grow||[]);for(const k of O?.card.grow||[])if(!L.has(k)&&(j.nodes||[]).some(x=>x.name===k)){L.add(k);}
 for(const c in C)for(const k in C[c].grow||{})L.add(k);add=[...L].filter(k=>!(e.card.grow||[]).includes(k));e.card.grow=[...L];
 for(const c in C){const v=c.slice(-1),m=c.slice(0,-1),I=C['idle'+v]?.grow||{},M=C[c];if(m==='duel')continue;for(const k in I){if(M.grow?.[k])continue;const r=I[k][0][1],base=O?.clips[(m==='atk1'?'atk1':'atk2')+v]?.grow?.[k],p=M.hit&&base?mx(base):r,h=M.hit;(M.grow??={})[k]=p>r+.02?[[0,r],[+(h-.22).toFixed(4),r],[h,p],[+(h+.18).toFixed(4),p],[+(h+.5).toFixed(4),r]]:[[0,r]];fill++;}}}
let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const rest=b.subarray(20+n),h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(20+s.length+rest.length,8);h.writeUInt32LE(s.length,12);fs.writeFileSync(out,Buffer.concat([h,s,rest]));console.log(src.split('/').pop(),'목록에 더함',add.join()||'없음','표를 채움',fill,'크기',b.length,'→',20+s.length+rest.length);
