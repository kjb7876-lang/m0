// pace.cjs 이름표 pace… : 디딘 발 미끄러짐을 pace 값마다 잰다(r1591 ④ 와 같은 셈)
const fs=require('fs'),{stage,SRC}=require('/tmp/wt/r96/qa/r1590/stage.cjs');const [kid,...P]=process.argv.slice(2),src=fs.readFileSync(SRC,'utf8'),dt=1/60;
const {[kid]:k}=require('/tmp/wt/r96/qa/r1591/kinds/b.cjs');
(async()=>{for(const p of P){const S=await stage({kid,room:{id:k.zones[0],layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'},src:`{const q=[].concat(window.__STORYWORLD_BOSS3D_KINDS__).find(q=>q.${kid});q.${kid}.pace=${p};}\n`+src}),e=S.boss({name:k.name});const d=S.draw;S.draw=(q,x,y={})=>d(q,x,{path:k.art,...y});await S.ready(e);
 const v=1.5,F=[];e.moving=true;e.state='chase';for(let i=0;i<260;i++){const s=v*dt/Math.SQRT2;S.W.player.x=e.x+30;S.W.player.y=e.y-30;e.x+=s;e.y-=s;e.moveDX=s;e.moveDY=-s;S.draw(dt,e);if(i>90)F.push(['L','R'].map(q=>S.bone('ft'+q)));}
 const sl=[];for(let q=0;q<2;q++){const lo=Math.min(...F.map(f=>f[q].y));for(let i=1;i<F.length;i++)if(F[i][q].y<lo+.03*S.live().scale)sl.push(Math.hypot(F[i][q].x-F[i-1][q].x,F[i][q].z-F[i-1][q].z)/dt);}console.log(p,(sl.reduce((a,b)=>a+b,0)/sl.length/v).toFixed(3),sl.length,S.live().pose);}})();
