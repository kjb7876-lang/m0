// R4154 슬레이어 E(피의 대시): 피해와 붉은 반월은 누른 뒤 .125초에 가장 크게 터지는데 대검은 .24초에야 앞으로 나와, 반월이 터질 때 칼은 등 뒤에 있었다(R4330 조사표).
//  칼이 적 앞을 지나는 때를 반월에 맞춘다. 판정·피해·대기 시간·이펙트는 그대로다. 예전 동작으로 견주기: MOTION=slayer:<예전 slayer-motion.bin>
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
(async()=>{const {T,stage,r1,fs,path,R}=await require('../r4153/stage.cjs')(),{max,min,PI,hypot,cos,sin}=Math,WAS=JSON.parse(fs.readFileSync(path.join(__dirname,'was.json')));
// 몸에서 본 칼끝(앞 z, 왼 x). run = 달리다가 씀
async function go(fps,o={}){const s=await stage('slayer'),p=s.w.player,foe={id:'e1',x:p.x,y:p.y+1.6,hp:100,radius:.4};s.w.room.enemies=[foe];s.goal=0;for(let i=0;i<fps*.7;i++)s.frame(1/fps,o.run?[0,6]:null);
 const at=s.w.time+1/fps;p.skillAnim=.34;p.storyWER.ready['slayer:e']=at+9;s.acts.push({hero:'slayer',state:'skill',at,origin:{x:p.x,y:p.y},target:{x:foe.x,y:p.y+3}});const rows=[];let q=null;
 for(let i=0;i<fps*1.1;i++){s.frame(1/fps,o.run&&i/fps<.2?[0,6]:null);p.skillAnim=max(0,p.skillAnim-1/fps);const v=new T.Vector3(0,1.2,0).applyMatrix4(s.bone('Weapon').matrixWorld),y=s.g.rotation.y,x=v.x-p.x,z=v.z-p.y,t=(i+1)/fps,w=[cos(y)*x-sin(y)*z,v.y,sin(y)*x+cos(y)*z];rows.push({t,m:t-.5/fps/* 빠르기는 두 장면 사이의 값 */,x:w[0],y:w[1],z:w[2],sp:q?hypot(w[0]-q[0],w[1]-q[1],w[2]-q[2])*fps:0});q=w;}
 return{rows,err:s.HM.inspect().errors};}
const near=(r,t)=>r.rows.reduce((a,x)=>Math.abs(x.t-t)<Math.abs(a.t-t)?x:a);
for(const fps of [60,30,24,144])for(const run of [false,true]){const r=await go(fps,{run}),tag=`초당 ${fps}장${run?', 달리다가':''}`,front=r.rows.find(x=>x.t>.05&&x.z>.75),pk=r.rows.filter(x=>x.t<.35).reduce((a,x)=>x.sp>a.sp?x:a);
 ok(front&&front.t>=.10&&front.t<=.17+1/fps,tag+': 대검이 적 앞으로 나오는 때가 붉은 반월(.125초)과 맞음',front&&+front.t.toFixed(3));
 ok(pk.m>=.09&&pk.m<=.16+1/fps&&pk.sp>=WAS.peak[fps+(run?'r':'')]*.9,tag+': 가장 빠른 때도 그 언저리이고 빠르기가 줄지 않음',[+pk.m.toFixed(3),r1(pk.sp)]);
 const e=r.rows.at(-1),a=WAS.rest;ok(hypot(e.x-a[0],e.y-a[1],e.z-a[2])<=.06&&!r.err,tag+': 끝나면 예전과 같은 자세로 돌아옴',[r1(e.x),r1(e.y),r1(e.z)]);}
{const r=await go(60);ok(near(r,.05).z<0,'칼을 뒤에 둔 채 몸이 먼저 낮아짐(당김이 남아 있음)',r1(near(r,.05).z));ok(max(...r.rows.filter(x=>x.t>.17&&x.t<.45).map(x=>-x.x))>=.9||max(...r.rows.filter(x=>x.t>.17&&x.t<.45).map(x=>Math.abs(x.x)))>=1.1,'벤 칼이 멈추지 않고 옆으로 끝까지 나감');}
{const crypto=require('crypto'),b=fs.readFileSync(process.env.MOTION?process.env.MOTION.split(':')[1]:path.join(R,'runtime-text/assets/r1600/slayer-motion.bin')),n=b.readUInt32LE(4),H=JSON.parse(b.subarray(8,8+n)),D=b.subarray(8+n),bad=[];for(const [k,h] of Object.entries(H.clips)){const x=crypto.createHash('sha1').update(D.subarray(h.at*H.stride*2,(h.at+h.n+1)*H.stride*2)).digest('hex').slice(0,12);if(process.env.WAS){WAS.clips[k]=[h.T,x];continue;}if(k==='E'?h.T!==WAS.clips.E[0]:x!==WAS.clips[k][1])bad.push(k);}
 if(process.env.WAS){WAS.peak={};for(const f of [60,30,24,144])for(const run of [false,true])WAS.peak[f+(run?'r':'')]=+max(...(await go(f,{run})).rows.filter(x=>x.t<.35).map(x=>x.sp)).toFixed(2);const r=await go(60),e=r.rows.at(-1);WAS.rest=[e.x,e.y,e.z].map(v=>+v.toFixed(3));fs.writeFileSync(path.join(__dirname,'was.json'),JSON.stringify(WAS));console.log(WAS);}
 ok(!bad.length,'E 의 길이와 다른 동작은 그대로',bad);}
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r4154/r4154-slayer-e-cut-cpu-check.cjs'),'배포 검사 목록에 있음');
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
