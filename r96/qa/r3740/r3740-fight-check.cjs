// R3740 켠 판의 싸움 — 셋만 서도 그 지역의 대형이 보이는지, 몹이 줄어도 갈팡질팡이 늘지 않는지. 여섯을 전제로 한 기존 검사(R1672·R1683·R1740·R2440)는 R3740 을 끈 채로 돌므로 켠 판은 여기서 본다.
//  빌드된 진짜 게임을 Node 안에서 돌린다. 그림·GPU·손맛 검증은 아니다.
const path=require('path'),{spawn}=require('child_process'),{openGame,hyp}=require('../r1672/real-engine.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+name+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
const span=(l,k)=>Math.max(...l.map(p=>p[k]))-Math.min(...l.map(p=>p[k])),far=(q,r)=>q.ab.every(p=>Math.hypot(p.a,p.b)>r);
/* 나서 있는 셋(나누지 않는 분대도 셋)의 모양 */
const SHAPE={ring:q=>far(q,1.5),noose:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>2.6).length>=2,pincer:q=>q.ab.some(p=>p.b<-1)&&q.ab.some(p=>p.b>1),front:q=>span(q.ab,'b')>=1.4&&span(q.ab,'b')>span(q.ab,'a'),file:q=>span(q.ab,'a')>=1.6&&span(q.ab,'b')<=1.3};
const census=(seed,off)=>new Promise((res,rej)=>{let s='';const c=spawn(process.execPath,[path.join(__dirname,'../r2440/census.cjs'),'dist00,dist03,ep1b05,u201,kair07','stand','10',off?'MOB_DENSITY_R3740':''],{env:{...process.env,SEED:String(seed)}});c.stdout.on('data',d=>s+=d);c.on('close',()=>{const l=s.split('\n').filter(v=>/ n ?\d+ /.test(v)&&!v.startsWith('합'));if(l.length!==5)return rej(Error('재기 실패 '+s.slice(-300)));res(l.reduce((a,v)=>{a.rev+=[...v.matchAll(/\|[Ms]:(\d+)/g)].reduce((x,m)=>x+ +m[1],0);a.atk+=+v.match(/공격 +(\d+)/)[1];return a;},{rev:0,atk:0}));});});
(async()=>{
 const G=await openGame(),{run,go,step}=G;await G.settle();
 for(const [z,form] of [['dist01','ring'],['kair07','noose'],['ep1b06','noose'],['dist03','pincer'],['dist05','front'],['cult02','file']]){await go(z);await step(.6);const I=run('window.__STORYWORLD_PRESS_R1672__').inspect(),all=run('room.enemies');
  const q=I.squads.filter(q=>q.form===form&&q.placed).map(q=>({...q,ab:all.filter(e=>e.squadR373===q.id&&e.hp>0&&e.spawnState==='active').map(e=>({a:(e.x-q.x)*q.tx+(e.y-q.y)*q.ty,b:-(e.x-q.x)*q.ty+(e.y-q.y)*q.tx}))})).filter(q=>q.ab.length>=3),hit=q.filter(SHAPE[form]);
  ok(`${z}: 먼저 나선 셋이 '${form}' 모양으로 선다`,run('room.id')===z&&q.length>=2&&hit.length>=Math.ceil(q.length/2),hit.length+'/'+q.length);}
 ok('도는 동안 오류 0',run('window.__STORYWORLD_MOB_DENSITY_R3740__').inspect().stats.errors===0&&!run('window.__STORYWORLD_PRESS_R1672__').inspect().lastError);
 const seeds=[3,42],R=await Promise.all(seeds.flatMap(s=>[census(s,false),census(s,true)])),sum=k=>R.filter((_,i)=>i%2===k).reduce((a,r)=>({rev:a.rev+r.rev,atk:a.atk+r.atk}),{rev:0,atk:0}),on=sum(0),off=sum(1);
 ok('서서 싸울 때 되돌아서는 걸음의 합이 여섯이 싸울 때보다 늘지 않는다(1.1배까지)',on.rev<=off.rev*1.1,{켬:on.rev,끔:off.rev});
 ok('첫 셋만으로도 치는 횟수가 여섯일 때의 열에 일곱은 된다',on.atk>=off.atk*.7,{켬:on.atk,끔:off.atk});
 console.log(`R3740 fight: ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
