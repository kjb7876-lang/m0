// R1674 길 위의 장치 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  ① 41개 지역에 정상 입장해 장치가 실제 지도에 하나씩, 걸어서 닿고 길을 막지 않는 자리에 서는지 본다.
//  ② 손으로: 진짜 기본 공격(무기가 닿는 순간에 맞춘 R1552 포함)으로 세 번 치면 풀리고, 멎음·꾐·풀림이 진짜 적에게 듣는다.
//  ③ 길잡이: 스스로 장치에 들러 치고 문까지 간다(막히지 않는다). ④ 회귀: 없어야 할 곳에 없고, 끄면 사라진다.
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));};
const r1=v=>v==null?v:+(+v).toFixed(1);
(async()=>{
 const G=await openGame(),{h,run,go,step,hero,warp,free,reach}=G;
 const N=()=>run('window.__STORYWORLD_MAP_NODE_R1674__'),P=()=>run('window.__STORYWORLD_PRESS_R1672__'),A=()=>run('window.__STORYWORLD_GIMMICK_NAV_R1670__');
 ok('빌드된 게임에 모듈이 실려 있다',!!N()&&!!P()&&!!A());if(!N()){console.log('R1674 play 0/'+checks.length);process.exit(1);}
 await G.settle();
 const S=run('window.__STORYWORLD_REGION_SCORE_R1670__'),NODES=Object.keys(S.zones).filter(id=>S.zones[id].node);
 const dev=()=>run('room.props.filter(p=>p.r1674Node)');
 // ① 자리
 const bad={none:[],wall:[],far:[],near:[],rest:[],lane:[],path:[],arrow:[]},table=[];
 for(const z of NODES){const got=await go(z);await step(1);const i=N().inspect(),d=dev(),p=d[0];if(got!==z||i.state!=='up'||d.length!==1){bad.none.push([z,got,i.state,d.length,i.lastError]);continue;}
  const en=run('room.exploration.entry'),g=run('room.exploration.worldWardR81.gatherAnchor'),wide=run('room.exploration.worldR74.doors').map(v=>hyp(v,p));
  const foes=run('room.enemies').filter(e=>e.hp>0&&!e.boss&&e.spawnState!=='hidden').map(e=>hyp(e,p)),props=run('room.props').filter(q=>q!==p&&Number.isFinite(q.x)&&q.solid).map(q=>hyp(q,p));
  const ahead=run(`(()=>{const L=room.exploration,p=[L.entry,...findPath({x:L.entry.x,y:L.entry.y},{x:L.worldWardR81.gatherAnchor.x,y:L.worldWardR81.gatherAnchor.y},room,.31)],w=__STORYWORLD_MAP_NODE_R1674__.pure.trail(p),d=room.props.find(q=>q.r1674Node);let m=99;for(const e of room.enemies){if(!(e.hp>0)||e.boss||e.spawnState!=='active')continue;let b=1e9,s=0;for(const v of w){const q=Math.hypot(v.x-e.x,v.y-e.y);if(q<b){b=q;s=v.s;}}if(s>${i.s})m=Math.min(m,Math.hypot(e.x-d.x,e.y-d.y));}return m;})()`);
  const row={z,s:r1(i.s),ahead:r1(ahead),L:r1(i.length),foe:r1(Math.min(99,...foes)),prop:r1(Math.min(99,...props)),door:r1(Math.min(99,...wide)),gather:r1(hyp(p,g)),entry:r1(hyp(p,en)),fx:run('__STORYWORLD_REGION_SCORE_R1670__').zones[z].node.effect};table.push(row);
  if(!free(p.x,p.y,.3))bad.wall.push(row);if(!reach(p))bad.far.push(row);if(row.foe<4)bad.near.push(row);if(row.prop<1.2||row.door<3||row.gather<4)bad.rest.push(row);
  const way=[en,...run(`findPath({x:${en.x},y:${en.y}},{x:${g.x},y:${g.y}},room,.31)`)];let off=99;for(let k=1;k<way.length;k++){const a=way[k-1],b=way[k],l=hyp(a,b)||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/(l*l)));off=Math.min(off,Math.hypot(a.x+(b.x-a.x)*t-p.x,a.y+(b.y-a.y)*t-p.y));}if(off>1.9||off<.3)bad.lane.push([z,r1(off)]);
  if(!run(`(()=>{const p=findPath({x:${en.x},y:${en.y}},{x:${g.x},y:${g.y}},room,.31);return !!(p&&p.length);})()`))bad.path.push(z);const q=A().goal();if(!q||hyp(q,p)>.1||q.label!==i.act)bad.arrow.push([z,q&&q.label]);}
 ok('① 41곳 모두 장치가 하나씩 선다',NODES.length===41&&!bad.none.length,bad.none);ok('① 벽에 박히지 않는다',!bad.wall.length,bad.wall);ok('① 입구에서 걸어서 닿는다',!bad.far.length,bad.far);
 ok('① 잠든 적 코앞(4칸)에 놓이지 않는다',!bad.near.length,bad.near);ok('① 막는 조형물(1.2칸)·문(3칸)·집결실(4칸)과 겹치지 않는다',!bad.rest.length,bad.rest);ok('① 집결실로 가는 길 곁(1.9칸 안)이다',!bad.lane.length,bad.lane);ok('① 장치가 있어도 집결실까지 길이 이어진다',!bad.path.length,bad.path);ok('① 화살표가 장치를 가리키고 할 일을 적는다',!bad.arrow.length,bad.arrow);
 const calmFoe=table.filter(r=>r.foe>=6.5).length;console.log('   자리 표: 길이 '+table.map(r=>`${r.z} ${r.s}/${r.L} 적${r.foe} 앞${r.ahead}`).join(' · '));ok('① 열에 여덟은 분대를 깨우지 않고 칠 수 있다(6.5칸 밖)',calmFoe>=33,[calmFoe,table.filter(r=>r.foe<6.5)]);
 const need=table.filter(r=>r.fx!=='calm'),use=need.filter(r=>r.ahead<=15);ok('① 멎음·꾐은 앞쪽 분대가 듣는 거리(15칸) 안에 있는 자리다(열에 아홉, 꾐은 모두 14칸 안)',use.length>=need.length*.9&&need.filter(r=>r.fx==='lure').every(r=>r.ahead<=14),need.filter(r=>r.ahead>14));
 // ② 손으로 치기: 진짜 기본 공격. 닿는 순간에 맞춰 늦게 들어오므로 한 번 누를 때마다 0.7초를 준다
 h.context.__hk=1e-6;h.context.__mute=false;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){if(__mute)return;return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅은 한 방에 다 쓰러뜨리므로, 적의 반응을 볼 때만 영웅 피해를 거의 0 으로. __mute: 이어지는 자동 연타가 적을 깨우거나 밀지 않게(그것은 '때리면 싸운다'라서 따로 본다) */
 const swing=async(n,p)=>{for(let k=0;k<n;k++){for(let i=0;i<60&&run('player.attackCD')>0;i++)await step(1/30);/* 앞 장면의 연타가 끝난 뒤에 누른다 */if(hyp(hero(),p)>1.7)await warp(p.x+1,p.y);/* 앞 장면의 군무(R706)가 끝나며 영웅을 제자리로 되돌려 놓았으면 다시 선다 */run('basicAttack(true)');await step(.7);}};
 {const z='dist00';await go(z);await step(1);const p=dev()[0];await warp(p.x+1,p.y);const b=N().inspect().hits;await swing(1,p);const a=N().inspect().hits;await swing(1,p);const c=N().inspect().hits;ok('② 진짜 기본 공격 한 번에 한 번씩 센다(두 번 세지 않는다)',b===0&&a===1&&c===2,[b,a,c]);
  h.context.__toasts=[];run('if(!window.__t0){window.__t0=toast;toast=function(t){__toasts.push(String(t));return window.__t0.apply(this,arguments);};}');await swing(1,p);const i=N().inspect();ok('② 세 번째에 풀리고 안내 글은 한 줄이며 화살표가 원래 목표로 돌아간다',i.state==='spent'&&h.context.__toasts.filter(t=>/등을 돌렸습니다|멎|몰려옵니다/.test(t)).length===1&&!A().goal(),[i.state,h.context.__toasts,A().goal()]);
  // 풀림: 남은 분대 곁(4칸)을 지나가도 덤비지 않는다
  const sq=P().inspect().squads.filter(q=>!q.awake&&!String(q.id).startsWith('rally'))[0],l=sq?run('room.enemies').filter(e=>e.squadR373===sq.id&&e.hp>0&&e.spawnState==='active'):[],at=l.map(e=>[e.x,e.y]);let spot=null;if(l.length)for(let k=0;k<16&&!spot;k++){const a=k*Math.PI/8,c=l[0],q={x:c.x+Math.cos(a)*3.8,y:c.y+Math.sin(a)*3.8};if(free(q.x,q.y)&&l.every(e=>hyp(e,q)>=3))spot=q;}
  h.context.__mute=true;if(spot)await warp(spot.x,spot.y);await step(4);ok('② 풀림: 남은 분대 곁(3.8칸)에 4초 서 있어도 먼저 덤비지 않는다',!!spot&&l.length>=3&&l.every((e,k)=>Math.hypot(e.x-at[k][0],e.y-at[k][1])<.35&&!e.attack),{spot,m:l.map((e,k)=>r1(Math.hypot(e.x-at[k][0],e.y-at[k][1])))});
  h.context.__mute=false;if(l[0]){h.context.__hk=1;run(`hitEnemy(room.enemies.find(e=>e.id===${JSON.stringify(l[0].id)}),1)`);h.context.__hk=1e-6;}h.context.__mute=true;await step(3);ok('② 풀림: 때린 분대는 싸운다',l.filter((e,k)=>Math.hypot(e.x-at[k][0],e.y-at[k][1])>.8||e.attack).length>=2,l.map((e,k)=>r1(Math.hypot(e.x-at[k][0],e.y-at[k][1]))));h.context.__mute=false;}
 {const z='dist03';await go(z);await step(1);const p=dev()[0],q=P().inspect().squads.filter(q=>!String(q.id).startsWith('rally')).sort((a,b)=>hyp(a,p)-hyp(b,p))[0];await warp(p.x+1,p.y);await swing(2,p);
  // 분대를 깨워 데려온 뒤 마지막 한 번
  run(`(()=>{let k=0;for(const e of room.enemies)if(e.squadR373==='${q.id}'&&e.hp>0){for(let a=0;a<24;a++){const r=3.2+(a>>3)*.8,x=${p.x}+Math.cos(a*.785+k)*r,y=${p.y}+Math.sin(a*.785+k)*r;if(!blocked(x,y,.3,room)){e.x=x;e.y=y;break;}}e.spawnState='active';hitEnemy(e,1);k++;}})()`);await step(.3);await step(4,()=>{if(run('player.attackCD')<=0)run('basicAttack(true)');return N().inspect().state!=='spent';});/* 곁에 적이 있으면 영웅이 스스로 치기도 한다. 세 번째가 들어간 순간부터 잰다 */const l=run('room.enemies').filter(e=>e.squadR373===q.id&&e.hp>0),at=l.map(e=>[e.x,e.y]);let starts=0;const seen=new Set(l.filter(e=>e.attack));const st=N().inspect().state;h.context.__mute=true;
  await step(3,()=>{for(const e of l)if(e.attack&&!e.attack.storyWorldPose5&&!seen.has(e)){seen.add(e);starts++;}});const m=l.map((e,k)=>Math.hypot(e.x-at[k][0],e.y-at[k][1]));ok('② 멎음: 깨어 덤비던 진짜 분대가 3초 동안 그 자리에 멈추고 새로 치지 않는다',st==='spent'&&l.length>=3&&m.every(v=>v<.3)&&starts===0,{st,m:m.map(r1),starts});
  let again=0;const s2=new Set();await step(6,()=>{for(const e of l){if(e.hp>0)e.hp=e.maxHp;if(e.attack&&!e.attack.storyWorldPose5&&!s2.has(e)){s2.add(e);again++;}}});ok('② 멎음: 풀리면 다시 친다(영영 멈춘 적이 없다)',again>=2,again);h.context.__mute=false;}
 {const z='dist01';await go(z);await step(1);const p=dev()[0],q=P().inspect().squads.filter(q=>!q.awake&&!String(q.id).startsWith('rally')).sort((a,b)=>hyp(a,p)-hyp(b,p))[0],l=run('room.enemies').filter(e=>e.squadR373===q.id&&e.hp>0),d0=l.map(e=>hyp(e,p));await warp(p.x+1,p.y);await swing(3,p);const st=N().inspect().state;h.context.__mute=true;const far=[];for(let a=0;a<32;a++){const c={x:p.x+Math.cos(a*Math.PI/16)*7,y:p.y+Math.sin(a*Math.PI/16)*7};if(free(c.x,c.y)&&reach(c))far.push({...c,d:Math.min(...l.map(e=>hyp(e,c)))});}far.sort((a,b)=>b.d-a.d);if(far[0])await warp(far[0].x,far[0].y);let starts=0;const seen=new Set();await step(5.5,()=>{for(const e of l)if(e.attack&&!e.attack.storyWorldPose5&&!seen.has(e)){seen.add(e);starts++;}});const d1=l.map(e=>hyp(e,p));ok('② 꾐: 영웅이 일곱 칸 비켜서도 가까운 분대는 장치로 모이고 그동안 치지 않는다',st==='spent'&&Math.min(...d0)<=15&&d1.filter((d,k)=>d<d0[k]-3||d<3).length>=Math.ceil(l.length*.7)&&starts===0,{st,hits:N().inspect().hits,d0:d0.map(r1),d1:d1.map(r1),starts,far:far[0]});h.context.__mute=false;}
 h.context.__hk=1;
 // ③ 길잡이: 장치에 들러 치고 문 단계까지 간다
 for(const z of ['dist05','ep1b02','ep1b03','u204','kair08','murder04','cult06']){await go(z);await step(1);run('guide=true');let hits=0,at=null,phase=null,rally=null;const n=await step(170,i=>{if(!run('guide'))run('guide=true');if(i%6===0){const s=N().inspect();hits=Math.max(hits,s.hits);if(s.state==='spent'&&at===null)at=i/30;phase=run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase');if(phase==='rally'&&rally===null)rally=i/30;return !(phase==='door'||phase==='boss');}});
  ok(`③ ${z}: 길잡이가 장치를 세 번 치고 문까지 간다`,hits===3&&at!==null&&(phase==='door'||phase==='boss'),{hits,at:r1(at),rally:r1(rally),phase,secs:r1(n/30),I:N().inspect(),nav:A().inspect().stats});run('guide=false');}
 // ④ 회귀
 for(const z of ['ep1b06','last302','ep1a08']){await go(z);await step(1);ok(`④ ${z}: 장치를 놓지 않는다`,!dev().length&&N().inspect().zone===null,N().inspect());}
 {await go('kair05');await step(1);const a=dev().length;N().set({on:false});await step(.3);const b=dev().length,c=A().goal();N().set({on:true});await step(1);ok('④ 끄면 사라지고 다시 켜면 돌아온다',a===1&&b===0&&!c&&dev().length===1,[a,b,c]);await go('kair06');await step(.5);await go('kair05');await step(1);ok('④ 나갔다 와도 장치는 하나다',dev().length===1);}
 const I=N().inspect();ok('⑤ 도는 동안 모듈 오류 0',I.stats.errors===0&&P().inspect().stats.errors===0,[I.lastError,P().inspect().lastError]);
 const log=h.logs.filter(l=>/map-node-r1674|MAP_NODE_R1674/.test(JSON.stringify(l)));ok('⑤ 게임 기록에도 이 파일의 오류가 없다',!log.length,log.slice(0,2));
 const f=checks.filter(c=>!c.p).length;console.log(`R1674 play ${checks.length-f}/${checks.length} 통과`);process.exit(f?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
