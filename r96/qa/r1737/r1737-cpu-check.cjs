'use strict';
// R1737: 진행은 '깬 곳'인데 방이 새로 만들어진 구역(777 로 건너뛴 곳, 방 기록이 없는 옛 저장)을 걸어서 지날 때
//  다음 지역 문이 안 나와 길잡이가 제단 앞에서 멈추던 것. 병원은 문을 연 직후 옛 길 기억 때문에 '길 없음'이 굳던 것까지. 실제 엔진을 Node VM 에서 돌린다(그림·GPU 없음).
const {createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(name,v,d)=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+name+(v||d===undefined?'':' '+JSON.stringify(d)));};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
const SEE=`(()=>{const a=__STORYWORLD_ROUTES_R72__,d=Object.keys(regionById[zone].exits||{}).find(d=>a.status(d).role==='next'),s=d&&a.status(d),g=__STORYWORLD_GUIDE_R75__.currentGoal();return{zone,cleared:!!room.cleared,done:completed(zone),visible:!!s?.visible,open:!!s?.open,to:s?.destination||null,point:s?.point||null,goal:g?.kind||null};})()`;
(async()=>{
 const h=createHarness({timeoutMs:120000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");run(SKIP);
 await run("__STORYWORLD_CHEAT777__.activate('777')");run(SKIP);
 const order=run('JSON.parse(JSON.stringify(__STORYWORLD_STORY_PROFILE_R54__.campaignOrder))');
 const go=async z=>{const r=await run(`enterRegion('${z}',null,{layer:'STORY',difficultyR63:'normal',fastTravelR63:true})`);run(SKIP);run('player.invincible=9999;guide=false;auto=false;for(let i=0;i<3;i++)tick(1/30);');return r===true&&run('zone')===z;};
 const before=z=>run(`progress.STORY={};for(const id of ${JSON.stringify(order)}.slice(0,${order.indexOf(z)}))progress.STORY[id]=true;true`);
 const fresh=z=>run(`delete world['STORY:${z}'];true`);
 const locked=[],shut=[],goals=[],paths=[],wards=[];
 for(const z of order){const def=run(`({safe:!!regionById['${z}'].safe,rec:regionById['${z}'].records.length})`);if(def.safe||!def.rec)continue;const at=order.indexOf(z);if(at+1>=order.length)continue;
  // 아직 안 깬 곳: 다음 문은 전처럼 숨어 있어야 한다.
  before(z);fresh(z);if(!await go(z)){locked.push(z+':못 들어감');continue;}
  if(!run('!!room.exploration?.worldWardR81')&&z!=='ep1a08')continue;wards.push(z);
  let s=run(SEE);if(s.visible||s.point||s.cleared)locked.push(z);
  // 같은 방에서 진행만 '깬 곳'이 되면(캐시가 남아 있어도) 다음 문이 바로 나온다.
  run(`progress.STORY['${z}']=true;`);s=run(SEE);if(!s.visible||!s.open||s.to!==order[at+1])shut.push([z,s]);
  // 방이 새로 만들어진 경우
  run(`progress.STORY['${z}']=true;`);await go('hub');fresh(z);await go(z);s=run(SEE);if(s.cleared||!s.visible||!s.open||s.to!==order[at+1])shut.push([z,'새 방',s]);
  if(s.goal!=='portal')goals.push([z,s.goal]);
  // 구역 문을 열면(깬 곳에서는 문이 잠기지 않는다) 들어온 자리에서 다음 문까지 길이 이어진다.
  const len=s.point?run(`(()=>{for(const d of room.exploration.worldR74?.doors||room.exploration.hospitalDoorsB3||[]){player.x=d.x;player.y=d.y+1.2;if(!__STORYWORLD_WORLD_R74__.isOpen(room,d))__STORYWORLD_WORLD_R74__.use({id:d.id,kind:'door',point:{x:d.x,y:d.y},reach:d.reach});}const p=__STORYWORLD_ROUTES_R72__.points();player.x=p.previous.x;player.y=p.previous.y;return findPath(p.previous,p.next,room,.31).length;})()`):0;run(SKIP);
  if(!len)paths.push(z);
 }
 console.log('본 구역 '+wards.length+'곳: '+wards.join(' '));
 ok('구역 지도와 병원을 빠짐없이 봤다(48곳 이상)',wards.length>=48,wards.length);
 ok('안 깬 곳에서는 다음 문이 전처럼 숨어 있다',!locked.length,locked);
 ok('깬 곳이면 방을 새로 만들어도 다음 문이 보이고 열려 있다',!shut.length,shut.slice(0,3).concat(shut.length));
 ok('길잡이 목표가 다음 문이 된다',!goals.length,goals.slice(0,5).concat(goals.length));
 ok('들어온 자리에서 다음 문까지 걸어갈 수 있다',!paths.length,paths);

 // 실제로 길잡이를 켜고 걸어 본다: 문을 스스로 열고 다음 문 앞까지 간다.
 for(const z of ['dist00','ep1a08','u201']){before(z);run(`progress.STORY['${z}']=true;`);await go('hub');fresh(z);await go(z);
  const r=run(`(()=>{for(const e of room.enemies)if(e.spawnState==='active'){e.hp=0;e.deadRecorded=true;e.spawnState='dead';}guide=true;let t=0;const p=__STORYWORLD_ROUTES_R72__.points().next;if(!p)return{t:-1};for(;t<9000&&distance(player,p)>1.2&&zone==='${z}';t++){player.invincible=9999;player.hp=maxHP();tick(1/30);if(modal||storyScene){for(let i=0;i<50&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);}}guide=false;return{t,left:+distance(player,p).toFixed(2),zone};})()`);
  ok(z+' 길잡이가 다음 문 앞까지 걸어간다',r.t>0&&(r.zone!==z||r.left<=1.2),r);run(SKIP);}

 // 문을 연 바로 그 순간부터 길이 이어진다(칸 사이 길 기억 R217 이 문을 열기 전 결과를 1초 동안 들고 있던 것).
 //  문이 한 번도 안 열린 새 게임에서 본다.
 const h3=createHarness({timeoutMs:120000});await h3.boot();await h3.run("newGame('hwando')");h3.run(SKIP);await h3.run("__STORYWORLD_CHEAT777__.activate('777')");h3.run(SKIP);
 h3.run(`for(const id of ${JSON.stringify(order.slice(0,order.indexOf('ep1a08')+1))})progress.STORY[id]=true;`);await h3.run("enterRegion('ep1a08',null,{layer:'STORY',difficultyR63:'normal',fastTravelR63:true})");h3.run(SKIP);
 const d=h3.run(`(()=>{const o=room.exploration.hospitalDoorsB3.find(d=>d.id==='door-0'),b={x:19.5,y:17.5},n=()=>findPath({x:12.5,y:24.5},b,room,.31).length,shut=n();player.x=o.x;player.y=o.y+1.2;__STORYWORLD_WORLD_R74__.use({id:'door-0',kind:'door'});return{shut,isOpen:__STORYWORLD_WORLD_R74__.isOpen(room,room.exploration.hospitalDoorsB3.find(d=>d.id==='door-0')),open:n()};})()`);
 ok('병원 안쪽 문을 연 그 순간부터 길이 이어진다',d.shut===0&&d.isOpen&&d.open>0,d);

 // 저장하고 새 창에서 불러와도 같다. 정말로 깬 방(cleared)의 다음 문 자리는 바뀌지 않는다.
 before('dist02');run("progress.STORY.dist02=true;");await go('hub');fresh('dist02');await go('dist02');const a=run(SEE);
 const sv=run('JSON.stringify(serializeSave())'),h2=createHarness({timeoutMs:120000});await h2.boot();h2.context.r1737Save=sv;await h2.run('restoreSave(JSON.parse(r1737Save))');h2.run(SKIP);const b=h2.run(SEE);
 ok('새 창에서 불러와도 다음 문이 보인다',b.zone==='dist02'&&b.visible&&b.open,b);
 run('room.cleared=true;');const c=run(SEE);ok('정말로 깬 방과 다음 문 자리가 같다',!!a.point&&!!c.point&&a.point.x===c.point.x&&a.point.y===c.point.y,[a.point,c.point]);
 console.log((n-bad)+'/'+n+' 통과');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
