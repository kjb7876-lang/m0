// R2324: 지역을 불러오는 동안 그려진 장면이 '갓 만든 분대'라고 적어 둔 것이 낡아, 그 뒤 옮겨지거나 다친 적까지 대형 자리로 순간이동하던 것(R1672·R1696 의 남은 틈).
//  느린 기기에서는 불러오기 마지막 장면과 첫 게임 장면 사이가 몇 초다(CI r1806 shots mage 3d: 수렁 주문사 둘이 58칸 밖으로). 진짜 게임을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 const G=await openGame(),{run,go,step,hero,free}=G,T=()=>run('window.__STORYWORLD_PRESS_R1672__');
 G.h.context.__hk=1e-6;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅이 곁의 적을 쓰러뜨려 자리를 못 재는 일이 없게 */
 const squads=()=>T().inspect().squads.filter(q=>!String(q.id).startsWith('rally')),of=id=>run('room.enemies').filter(e=>e.squadR373===id&&e.hp>0),ids=()=>[...new Set(run('room.enemies').filter(e=>e.squadR373&&e.hp>0).map(e=>e.squadR373))];
 // 지역에 처음 막 들어선 순간(지역마다 한 번뿐): 첫 게임 장면(R373 이 분대를 모으는 틱) 전. n 은 불러오는 동안 그려진 장면 수
 const enter=async(z,n)=>{await go(z);if(n)run(`loading=true;for(let i=0;i<${n};i++)tick(1/60);loading=false;`);return run('room.r373MovePending')===true;};
 const near=()=>{const h=hero(),out=[];for(let r=1.6;r<5&&out.length<3;r+=.5)for(let k=0;k<12&&out.length<3;k++){const p={x:h.x+Math.cos(k*Math.PI/6)*r,y:h.y+Math.sin(k*Math.PI/6)*r};if(free(p.x,p.y,.5)&&out.every(o=>hyp(o,p)>1.2))out.push(p);}return out;};
 // CI 와 같은 배치·같은 차례(게임을 켜고 곧장 dist02): 수렁 주문사 셋을 영웅 곁에 세우고 둘레의 다른 적은 30칸 치운다(r1806-shots.mjs 와 같은 순서)
 {const fresh=await enter('dist02',20);ok('⓪ CI 재현 dist02: 분대를 모으기 전이다',fresh);
  const three=run("room.enemies").filter(e=>e.hp>0&&!e.boss&&!e.midboss&&String(e.name).startsWith('수렁 주문사')).slice(0,3),h=hero(),at=[[-1.6,-.6],[1.3,-1.4],[-.4,1.7]];
  for(const o of run('room.enemies'))if(!three.includes(o)){o.damage=0;if(hyp(o,h)<9){o.x+=30;o.homeX=o.x;}}
  three.forEach((e,i)=>Object.assign(e,{hp:1e7,maxHp:1e7,damage:0,speed:0,spawnState:'active',x:h.x+at[i][0],y:h.y+at[i][1],homeX:h.x+at[i][0],homeY:h.y+at[i][1],nav:[]}));await step(2);
  ok('⓪ CI 재현 dist02: 셋 다 영웅 곁에 있다',three.length===3&&three.every(e=>hyp(e,h)<5),three.map(e=>[e.id,+hyp(e,h).toFixed(1)]));}
 await go('dist00');for(let i=0;i<120;i++)G.pump(.25);await step(.5);/* settle() 는 dist02 를 또 밟으므로 쓰지 않는다 */
 for(const [z,n] of [['kair01',40],['dist01',1],['cult02',0]]){const fresh=await enter(z,n),name=`① ${z}(불러오는 동안 장면 ${n}번)`;ok(name+': 분대를 모으기 전이다',fresh);const h=hero(),far=ids().filter(id=>of(id).length>=4).map(id=>({id,l:of(id)})).sort((a,b)=>hyp(b.l[0],h)-hyp(a.l[0],h))[0],pts=near();if(!far||pts.length<2){ok(name+': 잴 분대와 자리',false,{far:!!far,p:pts.length});continue;}
  const two=far.l.slice(0,2);two.forEach((e,i)=>Object.assign(e,{x:pts[i].x,y:pts[i].y,homeX:pts[i].x,homeY:pts[i].y,speed:0,nav:[]}));await step(1);
  ok(name+': 영웅 곁으로 온 둘은 그 자리에 있다',two.every((e,i)=>hyp(e,pts[i])<3)/* 몸끼리 밀리거나 벽에서 비켜나는 걸음은 두 칸 안쪽, 순간이동은 수십 칸 */,two.map((e,i)=>+hyp(e,pts[i]).toFixed(1)));ok(name+': 싸울 수 있다(숨거나 사라지지 않는다)',two.every(e=>e.spawnState==='active'&&e.hp>0));ok(name+': 오류 없음',!T().inspect().stats.errors,T().inspect().lastError);}
 // 경계: 첫 장면 전에 다친 적
 {await enter('kair07',2);const h=hero(),q=ids().map(of).filter(l=>l.length>=4).sort((a,b)=>hyp(b[0],h)-hyp(a[0],h))[0],e=q[q.length-1];e.hp=e.maxHp*.5;e.speed=0;await step(.03);const at={x:e.x,y:e.y};await step(1);ok('② 첫 장면 전에 다친 적은 모인 뒤 대형 자리로 다시 튀지 않는다',hyp(e,at)<1.2,+hyp(e,at).toFixed(1));}
 // 회귀: 아무도 안 건드렸으면 불러오는 동안 장면이 있었든 없었든 모든 분대가 대형으로 선다
 for(const [z,n] of [['kair03',0],['kair04',40]]){await enter(z,n);await step(1);const l=squads().filter(q=>of(q.id).length>=4);ok(`③ 회귀 ${z}(장면 ${n}번): 손대지 않으면 모두 대형으로 선다`,l.length>=3&&l.every(q=>q.placed&&q.form!=='near'&&of(q.id).every(e=>hyp(e,q)<7)),l.map(q=>[q.placed,q.form,Math.max(...of(q.id).map(e=>+hyp(e,q).toFixed(1)))]));}
 const p=checks.filter(Boolean).length;console.log(`R2324 ${p}/${checks.length} 통과`);process.exit(p===checks.length?0:1);
})().catch(e=>{console.error(e);process.exit(1);});
