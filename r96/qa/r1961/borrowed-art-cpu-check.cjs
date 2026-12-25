'use strict';// R1961b 다른 지역에서 그림을 빌려 오는 몹(되살아난 수호기사 등)이 지역에 처음 들어갔을 때 보이는지.
//  엔진 enterRegion 은 지역 그림을 먼저 다 받고(ensureImages) 나서 방을 만든다(makeRoom). R385 는 방을 만들 때에야 빌려 올 그림을 지역 목록에 적어서
//  그 그림은 아무도 받지 않았고, 서 있는 몸 그림이 없어 2D·3D 모두 안 보이고 쓰러질 때도 새 3D 가 나오지 않았다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
const src=fs.readFileSync(path.join(R,'client-source','mob-moves-r385.js'),'utf8');
ok(fs.readFileSync(path.join(R,'runtime-text','mob-moves-r385.js'),'utf8')===src,'runtime-text 사본 = client-source');
const mk=(z,name,nid)=>({id:z+':'+name,name,nativeId:nid,path:'p/'+nid,profile:{frames:{idle:{path:'f/'+nid+'-idle'},attack:{path:'f/'+nid+'-atk'}}},hp:9,maxHp:9});
function world({throws=false,noLoader=false}={}){const DATA={dist04:()=>[mk('dist04','보라검 부활자 1','dist04-c2'),mk('dist04','이름 잃은 전우 1','dist04-s1')],ep1b08:()=>[mk('ep1b08','전극을 두른 좀비 수호기사 1','b08-c1')],dist00:()=>[mk('dist00','뿌리 추적자 1','dist00-s1')],u203:()=>['u203-e1','u203-e2','u203-e3'].map(k=>mk('u203',k,k)),hando02:()=>[{...mk('hando02','뿌리 추적자','h102-s1'),id:'hando02:r74-patrol:0'}]};
 const cache=new Map(),asked=[],log=[];const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,console,regionById:{},register:p=>log.push(p),zone:null,drawEnemy(){},spawnBurnDeath3(){},
  makeRoom:(id)=>({id,enemies:(DATA[id]||(()=>[]))()})};if(!noLoader)ctx.addImage=p=>{asked.push(p);if(throws)throw Error('그림 읽기 실패');cache.set(p,1);return {promise:Promise.resolve()};};
 for(const z of Object.keys(DATA))ctx.regionById[z]={paths:['map/'+z]};ctx.window.window=ctx.window;vm.createContext(ctx);vm.runInContext('var window=this.window;'+src,ctx);
 // 엔진 enterRegion 과 같은 차례: 지역 목록 그림 받기 → zone 바꾸기 → 방 만들기
 const enter=(id,l='STORY')=>{for(const p of ctx.regionById[id].paths)cache.set(p,1);asked.length=0;ctx.zone=id;return ctx.makeRoom(id,l);};return {ctx,cache,asked,enter,A:ctx.window.__STORYWORLD_MOB_MOVES_R385__};}
const NEED=['p/b08-c1','f/b08-c1-idle','f/b08-c1-atk'];
{const w=world(),r=w.enter('dist04');ok(r.enemies[0].name==='되살아난 수호기사 1','이름이 바뀐 몹');for(const p of NEED)ok(w.cache.has(p),'처음 들어가도 빌려 온 그림을 받음: '+p);
 ok(!w.cache.has('p/u203-e1'),'다른 지역 그림은 받지 않음');ok(w.ctx.regionById.dist04.paths.filter(p=>p==='p/b08-c1').length===1,'지역 목록에는 한 번만');
 w.enter('dist04');ok(w.asked.length===0,'다시 들어가면 또 묻지 않음(지역 목록으로 이미 받음) '+w.asked.length);ok(NEED.every(p=>w.cache.has(p)),'다시 들어가도 있음');}
{const w=world();w.enter('dist00');ok(w.asked.length===0,'빌려 오는 몹이 없는 지역은 그대로');}
{const w=world();w.enter('hando02');ok(w.cache.has('p/u203-e2')&&!w.cache.has('p/u203-e1'),'두 사람의 성 순찰도 자기 몫만');}
{const w=world();w.ctx.zone='dist00';w.ctx.makeRoom('dist04','STORY');ok(w.asked.length===0,'다른 지역 방을 미리 만들어 볼 때는 받지 않음');w.enter('dist04');ok(NEED.every(p=>w.cache.has(p)),'그 뒤 정말 들어가면 있음');}
{const w=world({throws:true});let r=null;try{r=w.enter('dist04');}catch(_){}ok(r&&r.enemies[0].name==='되살아난 수호기사 1','그림 읽기가 실패해도 방은 만들어짐');}
{const w=world({noLoader:true});let r=null;try{r=w.enter('dist04');}catch(_){}ok(r&&r.enemies[0].name==='되살아난 수호기사 1'&&!w.A.inspect().lastError,'그림 받는 함수가 없는 곳(단독 검사)에서도 그대로');}
console.log(`R1961b CPU ${n-bad}/${n}`);if(bad)process.exit(1);
