'use strict';
// R3294 — 포인트 구슬 줍는 거리 1.35칸 → 2칸(사용자 2026-12-27). 적이 떨군 구슬(엔진)과 상자·궤짝 구슬(crates-r108)을 실제 코드로 돌려 본다. CPU 검사.
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.resolve(__dirname,'../../..'),R=p=>fs.readFileSync(path.join(ROOT,p),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('못 찾음 '+a);return s.slice(i,j);};
const idx=R('r96/runtime-text/index.html'),cr=R('r96/client-source/crates-r108.js');
const ENGINE=cut(idx," const POINT_ART='assets/vfx/v31315/spirit-orb.webp'",'\n')+'\n'+cut(idx,' function collectPointDrops(){','\n')+'\ncollectPointDrops';
const CRATE=cut(cr,' const RANGE=','\n')+'\n'+cut(cr,' function collect(){',' const live=')+'\ncollect';
function world(o={}){const claims={},got=[],c={Math,time:10,got,claims,stats:{collected:0,points:0,refused:0},player:{id:'me',x:0,y:0,hp:o.hp??100},toast(){},sound(){},updateHUD(){},saveGame(){},ensurePointState(){},syncPointDrops(){},withActor:(a,f)=>f(),coopMode:()=>o.mode||'off',claimed:id=>!!claims[id]};
 const P={state:()=>({pointDropClaimsR64:claims}),awardPointDrop:(a,id,p)=>{if(claims[id])return false;claims[id]=true;got.push([id,a,p.id]);return true;}};c.P=()=>P;c.window=c;c.__STORYWORLD_PROGRESSION_R62__=P;if(o.players)c.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host',players:()=>o.players};vm.createContext(c);return c;}
const kinds={'적이 떨군 구슬':(list,o)=>{const c=world(o);c.room={passivePointDropsR64:list.map(([id,x,y])=>({id,x,y,amount:3})),passivePointClaimsR64:[],passivePointRevisionR64:0,props:[]};const f=vm.runInContext(ENGINE,c);return{c,run:()=>f(),left:()=>c.room.passivePointDropsR64.length};},
 '상자 구슬':(list,o)=>{const c=world(o);c.room={props:list.map(([id,x,y])=>({x,y,r108Orb:{id,amount:3,at:o?.at??0,to:{x,y},landed:o?.landed??true}}))};const f=vm.runInContext(CRATE,c);return{c,run:()=>f(),left:()=>c.room.props.length};}};
for(const[k,mk]of Object.entries(kinds)){
 for(const[d,want]of[[0,1],[1.35,1],[1.36,1],[1.99,1],[2,1],[2.01,0],[2.5,0]]){const w=mk([['a',d,0]]);w.run();ok(w.c.got.length===want,k+': '+d+'칸 = '+(want?'줍는다':'안 줍는다'),w.c.got);}
 {const w=mk([['a',1.4,1.4]]);w.run();ok(w.c.got.length===1,k+': 대각선도 곧은 거리(1.98칸)로 잰다');const v=mk([['a',1.5,1.5]]);v.run();ok(!v.c.got.length,k+': 대각선 2.12칸은 안 줍는다');}
 {const w=mk([['a',1.8,0]]);w.run();w.run();w.run();ok(w.c.got.length===1&&w.c.got[0][1]===3&&!w.left(),k+': 한 번만, 점수는 그대로',w.c.got);}
 {const w=mk([['a',1.8,0]],{hp:0});w.run();ok(!w.c.got.length&&w.left()===1,k+': 쓰러진 영웅은 못 줍는다');}
}
{const w=kinds['상자 구슬']([['a',1.8,0]],{landed:false});w.run();ok(!w.c.got.length,'상자 구슬: 날아가는 동안은 아직 못 줍는다');const v=kinds['상자 구슬']([['a',1.8,0]],{at:9.6});v.run();ok(!v.c.got.length,'상자 구슬: 나온 지 0.55초 전에는 못 줍는다');}
{const w=kinds['적이 떨군 구슬']([['a',1.9,0]],{players:[{id:'p1',x:0,y:0,hp:9},{id:'p2',x:3,y:0,hp:9}]});w.run();ok(w.c.got[0]?.[2]==='p2','같이 하기: 둘 다 닿으면 가까운 쪽이 가진다',w.c.got);const g=kinds['적이 떨군 구슬']([['a',.5,0]],{mode:'guest'});g.run();ok(!g.c.got.length,'같이 하기: 손님은 스스로 줍지 않는다');}
// 넓히지 않은 것
ok(/RANGE=1\.7,ATTACK_RANGE=2\.1,/.test(cr),'상자를 여는·때리는 거리는 그대로');ok(/r108Orb:\{id,amount:1,/.test(cr),'상자 구슬 점수 그대로');
ok(R('r96/runtime-text/crates-r108.js')===cr,'사본 같음');ok(R('.github/workflows/pages.yml').includes('node r96/qa/r3294/r3294-cpu-check.cjs'),'CI 줄');
console.log(`\nR3294 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
