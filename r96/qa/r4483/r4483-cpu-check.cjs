'use strict';
/* R4483 둘째 국면의 병사·소환수: 하나씩 달려들던 것이 사방에서 한꺼번에 덮친다. R3053 검사의 무대(진짜 장면·공격 파일)를 그대로 빌린다. 그림은 여기서 못 본다. */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../r3053'),s=fs.readFileSync(path.join(dir,'r3053-cpu-check.cjs'),'utf8').split('\nfunction zone(')[0].replace("'use strict';",'');
const{world,calm}=new Function('require','__dirname','process',s+'\nreturn{world,calm};')(require,dir,{argv:[]}),DT=1/60;
let n=0,bad=0;const T=(c,m)=>{n++;if(!c)bad++;console.log((c?'✓ ':'✗ ')+m);};
const ROWS=[['last305','늑대 몰이',4],['last301','여섯 줄기의 검격',6],['last302','끌려온 주민',3]];
const go=(z,name,hp,o={},move)=>{const w=world(z,o);if(o.fury!==false)w.c.__STORYWORLD_BOSS_FURY_R4480__={inspect:()=>({on:true}),stage:()=>hp>650?0:1};calm(w,hp);w.N.cast(name);const a0=w.c.__q;let id=null,hits=null,near=0,most=0,t0=w.c.time,at=null;
 w.run(3.4,t=>{const a=w.A();if(a&&!hits)hits=a.hits.map(h=>h.t??h);if(move&&t-t0>.3&&a)move(w);/* 처음 닿는 순간 둘레의 형상이 몇이나, 몇 방향에서 와 있는가 */
  if(Math.abs(t-t0-.9)<DT){const L=w.look().things.filter(q=>/^(wolf|form|puppet|r3053-run)$/.test(q.kind)&&(q.a??1)>.3&&Math.hypot(q.x-w.p.x,q.y-w.p.y)<4);near=L.length;const S=new Set(L.map(q=>Math.floor((Math.atan2(q.y-w.p.y,q.x-w.p.x)+Math.PI)/(Math.PI/2))%4));most=S.size;}});
 return{w,times:w.hits.map(h=>+(h.t-t0).toFixed(2)),sum:w.hits.reduce((v,h)=>v+h.d,0),near,sides:most,err:w.N.inspect().stats.errors+(w.N.inspect().lastError||''),left:w.look().things.filter(q=>/^r305/.test(q.kind)).length};};
for(const[z,name,num]of ROWS){const a=go(z,name,1000),b=go(z,name,640);console.log('  ',z,name,JSON.stringify({전:[a.times,a.near,a.sides,+a.sum.toFixed(2)],뒤:[b.times,b.near,b.sides,+b.sum.toFixed(2)]}));
 T(b.near>=Math.min(6,num+2)-1&&b.near>=a.near,name+': 둘째 국면에는 더 많이 둘러싼다 '+a.near+'→'+b.near);T(b.sides>=4,name+': 네 방향 모두에서 온다 '+b.sides);
 T(b.times.length===1&&Math.abs(b.times[0]-1.1)<.1,name+': 한순간에 함께 닿는다 '+b.times);T(b.sum<=1.4+1e-6&&b.sum>=.35,name+': 피해는 한 번 시전의 상한 안 '+b.sum.toFixed(2));
 let free=99;for(let d=0;d<8;d++){const q=go(z,name,640,{},w=>{w.p.x+=Math.cos(d*Math.PI/4)*4.2*DT;w.p.y+=Math.sin(d*Math.PI/4)*4.2*DT;});free=Math.min(free,q.times.length);}T(free===0,name+': 보고 움직이면 피할 수 있다');
 T(!parseInt(b.err)&&b.left===0,name+': 오류가 없고 남기는 것이 없다 '+b.err);
 const c=go(z,name,640,{fury:false}),d=go(z,name,640,{low:true});T(c.times.length>=1&&c.near<=a.near+1,name+': 분노(R4480)를 끄면 예전 그대로 '+c.near);T(d.times.length===1&&!parseInt(d.err),name+': 이펙트를 줄여도 판정은 같다');}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
