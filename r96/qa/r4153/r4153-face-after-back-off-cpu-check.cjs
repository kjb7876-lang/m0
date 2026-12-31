// R4153 물러난 뒤에는 적을 봄: 윤서하·헌터의 E 는 적 반대쪽으로 3.8칸 물러나는 기술인데, 몸은 뛴 쪽(적의 반대쪽)을 본 채로 멈춰 서 있었다(R4330 조사표의 '서하·헌터 E').
//  뛰는 동안은 뛴 쪽을 보고(예전 그대로), 몸짓이 풀리는 .34초부터 발을 디디며 돌아 적을 본다. 무기·판정·거리·시간은 그대로다.
//  무대는 r2584 의 것을 쓴다(진짜 hero-rig·hero-look·hero-motion + 게임이 적는 시전 기록·얼굴 방향).
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
(async()=>{const {T,stage,r1,fs,path,R}=await require('./stage.cjs')(),{max,PI,hypot,cos,sin}=Math;
const DEG=180/PI,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;},angle=(a,b)=>Math.abs(wrap(a-b))*DEG;
// 적이 ang 쪽 1.6칸에 있을 때 E. opt: foe 적이 있는가, run 뒤이어 달릴 쪽, slot 기술, away 뛰는 쪽(1 = 적 반대)
async function go(id,ang,fps,o={}){const s=await stage(id),p=s.w.player,dir=[sin(ang),cos(ang)],foe={id:'e1',x:p.x+dir[0]*1.6,y:p.y+dir[1]*1.6,hp:100,radius:.4};s.w.room.enemies=o.foe===false?[]:[foe];s.goal=ang;
 for(let i=0;i<fps*.7;i++)s.frame(1/fps);const from={x:p.x,y:p.y},slot=o.slot||'e',k=o.away??-1,jump=slot==='e'&&!o.stay?3.8:0,at=s.w.time+1/fps;p.x+=dir[0]*jump*k;p.y+=dir[1]*jump*k;p.dashAnim=jump?.18:0;p.skillAnim=.34;p.storyWER.ready[p.hero+':'+slot]=at+9;
 const to=jump?{x:p.x,y:p.y}:{x:foe.x,y:foe.y};s.acts.push({hero:p.hero,state:'skill',at,origin:from,target:to});if(jump)s.goal=Math.atan2(to.x-from.x,to.y-from.y);if(o.put){p.x=from.x;p.y=from.y;}/* 판정과 기록은 뛴 자리로, 몸은 제자리로(R1022) */
 const rows=[],F=['Foot_L','Foot_R'].map(n=>s.bone(n)).filter(Boolean);let prev=null;for(let i=0;i<fps*1.5;i++){const t=i/fps;p.dashAnim=max(0,p.dashAnim-1/fps);p.skillAnim=max(0,p.skillAnim-1/fps);if(o.die&&t>=.3)foe.hp=0;
  s.frame(1/fps,o.run&&t>=.2?[o.run[0]*6,o.run[1]*6]:null);const y=s.g.rotation.y,q=F.map(b=>{const v=b.getWorldPosition(new T.Vector3());return[v.x,v.y,v.z];});
  const slip=prev?q.map((v,j)=>v[1]<.1&&prev.q[j][1]<.1/* 디딘 발목 높이 .084 */?hypot(v[0]-prev.q[j][0],v[2]-prev.q[j][2]):0):[0,0];rows.push({t,y,off:angle(y,Math.atan2(foe.x-p.x,foe.y-p.y)),w:prev?angle(y,prev.y)*fps:0,slip});prev={y,q};}
 return{rows,err:s.HM.inspect().errors,clip:s.HM.inspect().actor?.clip};}
const at=(r,t)=>r.rows.reduce((a,x)=>Math.abs(x.t-t)<Math.abs(a.t-t)?x:a),NAME={seoha:'윤서하',hunter:'헌터',slayer:'슬레이어',lauren:'라우렌'};
for(const id of ['seoha','hunter']){for(const [ang,fps] of [[.3,60],[1.9,60],[-2.6,60],[-1.1,60],[.3,30],[1.9,24],[-2.6,144]]){const r=await go(id,ang,fps),tag=`${NAME[id]}: 적이 ${Math.round(ang*DEG)}도 쪽, 초당 ${fps}장`,a=at(r,.2),b=at(r,.75),c=r.rows.at(-1),fast=max(...r.rows.filter(x=>x.t>.24).map(x=>x.w)),sl=[0,1].map(j=>r.rows.filter(x=>x.t>.24).reduce((q,x)=>q+x.slip[j],0));
  ok(a.off>=150,tag+' · 뛰는 동안은 뛴 쪽을 봄(예전 그대로)',r1(a.off));ok(b.off<=20&&c.off<=6,tag+' · .75초에는 적을 거의 보고, 그 뒤로 적을 봄',[r1(b.off),r1(c.off)]);
  ok(fast>=200&&fast<=1100,tag+' · 한 장면에 홱 뒤집히지 않고 돎(초당 1100도 안)',Math.round(fast));ok(max(...sl)<=.14&&!r.err,tag+' · 도는 동안 디딘 발이 땅에서 미끄러지지 않음(m)',sl.map(x=>+x.toFixed(3)));}
 {const r=await go(id,.3,60,{foe:false});ok(at(r,.2).off>=150&&r.rows.at(-1).off>=150,`${NAME[id]}: 적이 없으면 뛴 쪽을 그대로 봄(회귀)`,r1(r.rows.at(-1).off));}
 {const r=await go(id,.3,60,{run:[-1,0]});ok(angle(at(r,.6).y,-PI/2)<=8&&angle(r.rows.at(-1).y,-PI/2)<=8,`${NAME[id]}: 이어서 달리면 달리는 쪽을 봄(회귀)`,r1(angle(at(r,.6).y,-PI/2)));}
 {const r=await go(id,.3,60,{die:true}),q=r.rows.filter(x=>x.t>.36);ok(q.every(x=>Number.isFinite(x.y))&&max(...q.map(x=>x.w))<=1100&&!r.err,`${NAME[id]}: 도는 도중에 적이 쓰러져도 홱 돌지 않음`,Math.round(max(...q.map(x=>x.w))));}
 {const r=await go(id,.3,60,{put:true});ok(at(r,.2).off>=150&&at(r,.75).off<=20&&r.rows.at(-1).off<=6,`${NAME[id]}: 기술이 영웅을 옮기지 않는 설정(R1022, 기본)에서도 끝나면 적을 봄`,[r1(at(r,.2).off),r1(at(r,.75).off)]);}
 {const r=await go(id,.3,60,{away:1});ok(at(r,.2).off>=150&&r.rows.at(-1).off<=6,`${NAME[id]}: 방향키로 적을 지나쳐 뛰어도 끝나면 적을 봄`,r1(r.rows.at(-1).off));}
 {const r=await go(id,.3,60,{slot:'w'});ok(max(...r.rows.map(x=>x.off))<=8,`${NAME[id]}: W 는 처음부터 끝까지 적을 봄(회귀)`,r1(max(...r.rows.map(x=>x.off))));}}
for(const id of ['slayer','lauren']){const r=await go(id,.3,60,{away:-1});ok(r.rows.at(-1).off>=150,`${NAME[id]}: 파고드는 E 를 쓰는 영웅은 손대지 않음(회귀)`,r1(r.rows.at(-1).off));}
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r4153/r4153-face-after-back-off-cpu-check.cjs'),'배포 검사 목록에 있음');
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
