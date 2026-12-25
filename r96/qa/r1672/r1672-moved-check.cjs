// R1672 고침(R1696): 분대를 대형으로 세우는 일은 한 틱에 한 분대씩 차례로 한다. 차례를 기다리는 사이 움직였거나 다친 적은 대형 자리로 순간이동시키지 않는다.
//  느린 기기에서 매번 뒤쪽 차례까지 몇 초가 걸린다(CI r1806 shots mage 3d: 영웅 곁의 수렁 주문사 둘이 58칸 밖으로 되돌아갔다). 진짜 게임을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
const {openGame,hyp}=require('./real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 const G=await openGame(),{run,go,step,hero,free}=G,T=()=>run('window.__STORYWORLD_PRESS_R1672__');await G.settle();
 G.h.context.__hk=1e-6;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅이 곁의 적을 쓰러뜨려 자리를 못 재는 일이 없게(r1672-play 와 같은 방법) */
 const squads=()=>T().inspect().squads.filter(q=>!String(q.id).startsWith('rally')),of=id=>run('room.enemies').filter(e=>e.squadR373===id&&e.hp>0);
 // 아직 차례가 안 온 분대가 남은 순간까지만 돌린다
 const enter=async z=>{await go('dist01');await step(.6);await go(z);for(let i=0;i<30;i++){await step(1/30);const l=squads();if(l.length&&l.some(q=>!q.placed))return l.filter(q=>!q.placed&&of(q.id).length>=4);}return [];};
 const near=()=>{const h=hero(),out=[];for(let r=1.6;r<5&&out.length<3;r+=.5)for(let k=0;k<12&&out.length<3;k++){const p={x:h.x+Math.cos(k*Math.PI/6)*r,y:h.y+Math.sin(k*Math.PI/6)*r};if(free(p.x,p.y,.5)&&out.every(o=>hyp(o,p)>1.2))out.push(p);}return out;};
 {const wait=await enter('dist02');ok('① dist02: 차례를 기다리는 분대가 있을 때를 잡았다',wait.length>=1,wait.length);
  if(wait.length){const q=wait[wait.length-1],l=of(q.id),pts=near(),two=l.slice(0,2),rest=l.slice(2);two.forEach((e,i)=>{Object.assign(e,{x:pts[i].x,y:pts[i].y,homeX:pts[i].x,homeY:pts[i].y,speed:0,nav:[]});});
   await step(.6);const now=squads().find(s=>s.id===q.id);
   ok('① 영웅 곁으로 온 둘은 그 자리에 있다(대형 자리로 순간이동하지 않는다)',two.every((e,i)=>hyp(e,pts[i])<1),two.map((e,i)=>+hyp(e,pts[i]).toFixed(1)));
   /* dist02 는 '뒤에서 나타남' 대형이라, 둘이 영웅을 만나 분대가 깨면 숨은 셋은 영웅 곁에 나타난다 */const h=hero();ok('① 나머지는 대형으로 서거나(뒤에서 나타나는 셋은) 영웅 곁에 나온다',now?.placed===true&&rest.length>=2&&rest.every(e=>(hyp(e,now)<7||hyp(e,h)<7)&&free(e.x,e.y,.27))&&rest.some(e=>hyp(e,now)<7),rest.map(e=>now&&[+hyp(e,now).toFixed(1),+hyp(e,h).toFixed(1)]));
   ok('① 옮겨 온 적도 싸울 수 있다(숨거나 사라지지 않는다)',two.every(e=>e.spawnState==='active'&&e.hp>0));}}
 {const wait=await enter('kair01');const q=wait[wait.length-1];if(!q)ok('② 기다리는 분대',false);else{const l=of(q.id),e=l[l.length-1],at={x:e.x,y:e.y};e.hp=e.maxHp*.6;e.speed=0;await step(.6);ok('② 차례 전에 맞아 다친 적은 제자리에 있다',hyp(e,at)<1,+hyp(e,at).toFixed(1));}}
 {const wait=await enter('cult02');const q=wait[wait.length-1];if(!q)ok('③ 기다리는 분대',false);else{const l=of(q.id),pts=near(),h=hero();l.forEach((e,i)=>{const p={x:h.x+1.7+i*.01,y:h.y};Object.assign(e,{x:p.x,y:p.y,homeX:p.x,homeY:p.y,speed:0});});await step(.6);ok('③ 경계: 분대가 통째로 옮겨졌으면 아무도 되돌리지 않고 오류도 없다',l.every(e=>hyp(e,h)<6)&&squads().find(s=>s.id===q.id)?.placed===true&&!T().inspect().stats.errors,{d:l.map(e=>+hyp(e,h).toFixed(1)),e:T().inspect().lastError});}}
 // 회귀: 아무도 안 움직였으면 예전처럼 모두 대형으로 선다
 {await enter('kair07');await step(.6);const l=squads().filter(q=>of(q.id).length>=4);ok('④ 회귀 kair07: 손대지 않으면 모든 분대가 대형으로 선다',l.length>=3&&l.every(q=>q.placed&&of(q.id).every(e=>hyp(e,q)<7)),l.map(q=>[q.placed,Math.max(...of(q.id).map(e=>+hyp(e,q).toFixed(1)))]));}
 const p=checks.filter(Boolean).length;console.log(`R1672 moved ${p}/${checks.length} 통과`);process.exit(p===checks.length?0:1);
})().catch(e=>{console.error(e);process.exit(1);});
