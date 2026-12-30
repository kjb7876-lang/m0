// R3716 무한생존 휴대폰 시야: 좁게 보고(화면 안 3D 몹이 준다), 화면 밖에서 오는 적은 가장자리 표시로 알린다. 모의 화면 검사(GPU·실기기 미검증)
const fs=require('fs'),path=require('path'),vm=require('vm');const S=fs.readFileSync(path.join(__dirname,'../../client-source/view-r217.js'),'utf8');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
function world(o={}){const made=[],store=o.saved!==undefined?{'storyworld.r217.view':JSON.stringify({f:o.saved})}:{};
 const el=t=>{const e={tag:t,style:{},children:[],className:'',append(...k){e.children.push(...k);},appendChild(k){e.children.push(k);return k;},setAttribute(){},classList:{toggle(){}}};made.push(e);return e;};
 const w={console,Math,JSON,Number,Object,Set,Map,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},matchMedia:q=>({matches:/coarse/.test(q)&&o.touch!==false}),zoom:1,W:o.W||844,H:o.H||390,TILE:34,time:0,started:true,modal:false,loading:false,player:{x:50,y:50,hp:1},room:o.story?{enemies:[]}:{enemies:[],survivalR600:{}},store};
 w.window=w;w.document={createElement:el,getElementById:()=>null,querySelector:()=>null};w.$=()=>w.stage||(w.stage=el('stage'));w.duel=null;w.__STORYWORLD_SURVIVAL_WINGS_R1430__={duelSide:()=>w.duel};
 w.project=(x,y)=>({x:w.W/2+(x-50)*34*w.zoom,y:w.H/2+(y-50)*34*w.zoom});vm.createContext(w);vm.runInContext('function cameraTick(){}function draw(){}',w);vm.runInContext(S,w);w.V=w.__STORYWORLD_VIEW_R217__;
 w.go=(k=1)=>{for(let i=0;i<k;i++){w.time+=.2;vm.runInContext('cameraTick(.2);draw();',w);}return w;};w.marks=()=>(w.V.marks?.()||[]);return w;}
const F=.85,near=(a,b)=>Math.abs(a-b)<1e-9;
{const w=world().go(5);ok('휴대폰 무한생존은 처음부터 시야를 15% 좁힌다(값이 쌓이지 않음)',near(w.zoom,1/F),w.zoom);w.duel='E';w.go();ok('일기토 방은 그대로 넓게',near(w.zoom,1),w.zoom);w.duel=null;w.go();w.room={enemies:[]};w.go();ok('이야기 방으로 가면 바로 원래 시야',near(w.zoom,1),w.zoom);}
ok('PC 무한생존은 그대로',near(world({touch:false}).go(3).zoom,1));ok('휴대폰 이야기 모드는 그대로',near(world({story:true}).go(3).zoom,1));
ok('직접 고른 시야가 먼저다(넓게 1배)',near(world({saved:1}).go(3).zoom,1));ok('직접 고른 시야가 먼저다(0.7배)',near(world({saved:.7}).go(3).zoom,1/.7));
{const w=world().go(2);ok('설정 창에는 지금 쓰는 값이 보인다',near(w.V.factor(),F),w.V.factor());ok('자동으로 좁힌 값은 저장하지 않는다',w.store['storyworld.r217.view']===undefined);w.V.set(1);w.go();ok('설정에서 1배를 고르면 바로 넓어지고 기억한다',near(w.zoom,1)&&JSON.parse(w.store['storyworld.r217.view']).f===1);}
const foe=(x,y,q={})=>({x,y,hp:10,...q});
{const w=world();w.room.enemies=[foe(50+16,50),foe(50+17,50.5),foe(50,50-9),foe(51,51)];w.go(3);const m=w.marks();
 ok('화면 밖 두 방향에만 표시(화면 안 몹은 없음)',m.length===2,m);const r=m.find(q=>q.x>600),u=m.find(q=>q.y<195&&Math.abs(q.x-422)<40);ok('오른쪽 무리 하나로 묶고 수를 센다',r&&r.n===2&&Math.abs(r.angle)<.3,r);ok('위쪽 표시는 위를 가리킨다',u&&Math.abs(u.angle+Math.PI/2)<.3,u);
 ok('표시는 화면 안에 있고 오른쪽 단추 줄과 위쪽 글을 피한다',m.every(q=>q.x>=12&&q.x<=844-70&&q.y>=90&&q.y<=390-26),m);}
{const w=world();w.room.enemies=[foe(50+60,50)];w.go(3);ok('아주 먼 몹은 알리지 않는다',w.marks().length===0,w.marks());w.room.enemies=[foe(66,50,{hp:0})];w.go(3);ok('죽은 몹은 알리지 않는다',w.marks().length===0);
 w.room.enemies=[foe(66,50)];w.go(3);ok('몹이 오면 켜진다',w.marks().length===1);w.modal=true;w.go(3);ok('창이 열리면 꺼진다',w.marks().length===0);w.modal=false;w.go(3);w.room={enemies:[foe(66,50)]};w.go(3);ok('무한생존 밖에서는 꺼진다',w.marks().length===0);}
{const w=world({touch:false});w.room.enemies=[foe(66,50)];w.go(3);ok('PC 에는 표시를 만들지 않는다',w.marks().length===0);}
{const w=world();w.room.enemies=Array.from({length:400},(_,i)=>foe(50+15*Math.cos(i),50+15*Math.sin(i)));w.go(30);ok('방향은 여덟까지, 표시 요소는 다시 쓴다',w.marks().length<=8&&w.stage.children.length<=1&&w.stage.children[0].children.length<=8,[w.marks().length]);
 w.room.enemies=[foe(NaN,3),null,foe(66,50)];w.go(3);ok('자리가 깨진 몹이 있어도 멈추지 않는다',w.marks().length===1&&w.V.inspect().stats.errors===0,w.V.inspect());}
{const w=world({W:390,H:844});w.room.enemies=[foe(50+10,50),foe(50,50+14)];w.go(3);const m=w.marks();ok('세로 화면에서도 화면 안에 둔다',m.length===2&&m.every(q=>q.x>=12&&q.x<=390-12&&q.y>=60&&q.y<=844-26),m);}
// 심사(8.30) 지적: 왼쪽 표시가 빙글 도는 것, 체력 구슬·단추·안내 글과 겹치는 것, 어두운 바닥에서 옅은 것
{const w=world(),seen=[];for(let i=0;i<12;i++){w.room.enemies=[foe(50-16,50+(i%2?.6:-.6))];w.go();const e=(w.stage?.children[0]?.children||[]).find(e=>+e.style.opacity>0);seen.push(+/rotate\((-?[\d.]+)rad/.exec(e?.style.transform||'')?.[1]);}
 const jump=Math.max(...seen.slice(1).map((v,i)=>Math.abs(v-seen[i])));ok('왼쪽 표시가 위아래로 흔들려도 반 바퀴 돌지 않는다',jump<.5,[jump,seen.slice(0,4)]);
 ok('돌린 각이 실제 방향을 가리킨다',seen.every(v=>Math.cos(v)<-.95),seen.slice(0,4));}
const HALF=16*1.35,boxes={'844x390':{구슬:[0,248,168,390],단추:[776,166,836,292],안내:[260,369,584,390],물결글:[272,0,572,92]},'390x844':{구슬:[0,713,152,844],단추:[322,600,382,726],설정:[312,0,390,104]}};
for(const [v,B] of Object.entries(boxes)){const [W,H]=v.split('x').map(Number),w=world({W,H}),hit=[];let n=0,out=0;for(let i=0;i<180;i++){const a=i*Math.PI/90,d=Math.min((W/2+40)/34*F/Math.max(1e-6,Math.abs(Math.cos(a))),(H/2+40)/34*F/Math.max(1e-6,Math.abs(Math.sin(a))));w.room.enemies=[foe(50+d*Math.cos(a),50+d*Math.sin(a))];w.go();
  for(const m of w.marks()){n++;if(m.x<12||m.x>W-12||m.y<12||m.y>H-12)out++;for(const [k,[l,t,r,b]] of Object.entries(B))if(m.x+HALF>l&&m.x-HALF<r&&m.y+HALF>t&&m.y-HALF<b)hit.push([k,i*2,Math.round(m.x),Math.round(m.y)]);}}
 ok(v+' 어느 방향에서 와도 구슬·단추·글과 겹치지 않는다',n>170&&!hit.length&&!out,[n,out,hit.length,hit.slice(0,5)]);}
{const w=world();w.room.enemies=[foe(50+19,50)];w.go(3);const e=(w.stage?.children[0]?.children||[]).find(e=>+e.style.opacity>0);ok('가장 멀 때도 또렷하다(0.65 이상)',e&&+e.style.opacity>=.65,e?.style.opacity);}
console.log(bad?`FAILED ${bad}/${n}`:`ALL PASS ${n}`);process.exit(bad?1:0);
