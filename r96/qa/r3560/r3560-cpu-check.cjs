'use strict';
// R3560 CPU 검사: 색 입힌 몹 시트를 여러 장면에 나눠 미리 굽는다. 먼저 필요하면 남은 조각만 바로 굽고, 모든 칸을 꼭 한 번씩 칠한다.
const fs=require('fs'),path=require('path'),vm=require('vm');let n=0,bad=0;const ok=(m,v,d)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',m,v?'':JSON.stringify(d)??'');};
const src=process.env.R3560_SRC||path.join(__dirname,'../../client-source/mob-roster-r2291.js');
const NAME='검은 뿌리 포획체',AS='뿌리에서 쏟아진 잔영',KEYS=['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side'];
function world(o={}){let clock=0;const timers=[];
 function canvas(){const c={width:0,height:0,tiles:[],full:0};c.getContext=()=>({globalCompositeOperation:'source-over',filter:'none',save(){},restore(){},beginPath(){},rect(){},clip(){},getImageData:()=>({data:[0,0,0,0]}),fillRect(){},
  drawImage(im,...a){if(this.filter!=='none'){if(a.length===8)clock+=o.tileMs??1.5;else{c.full++;clock+=30;}}else if(a.length===8&&im.tiles)c.tiles.push(a.slice(4).join());}});return c;}
 const sheets=Object.fromEntries(KEYS.map(k=>[k,{path:'assets/x/'+k+'.webp',n:4}])),im={naturalWidth:o.w||2048,naturalHeight:o.h||512},late=new Set(o.late||[]);
 const w={console,performance:{now:()=>clock},setTimeout:(f,ms)=>{timers.push([f,ms]);return timers.length;},localStorage:{getItem:()=>null,setItem(){}},document:{createElement:canvas},room:{id:'dist00'},imageCache:new Map(),
  readyImage:p=>w.imageCache.get(p)||(late.has(p)?null:{image:im,ready:true,crop:null}),matchMedia:q=>({matches:!!o.phone&&/coarse/.test(q)}),__STORYWORLD_MOB_DIR_ART_R1377_DATA__:{enemies:{['@samong:'+AS]:{name:AS,sheets}}}};
 w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync(src,'utf8'),w);timers.length=0;
 const frames=k=>{let worst=0,i=0;for(;i<k&&timers.length;i++){const L=timers.splice(0);const t=clock;for(const [f] of L)f();worst=Math.max(worst,clock-t);}return{worst,used:i};};
 const need=(k,tint='ink')=>{const t=clock,v=w.__STORYWORLD_MOB_ROSTER_R2291__.tinted(sheets[k].path,tint);return{v,ms:clock-t};};
 return{w,A:w.__STORYWORLD_MOB_ROSTER_R2291__,frames,need,late,timers,sheets};}
const whole=(c,W=2048,H=512)=>{const T=256,want=[];for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T)want.push([x,y,Math.min(T,W-x),Math.min(T,H-y)].join());return c.full===1&&!c.tiles.length||!c.full&&c.tiles.slice().sort().join('|')===want.sort().join('|');};
{const t=world();ok('몹이 바뀐다(시험 조건)',t.A.see({name:NAME}));const r=t.frames(400);ok('한 장면에 오래 붙잡지 않는다',r.used>5&&r.worst<=4,r);
 const L=KEYS.map(k=>t.need(k));ok('싸울 때는 이미 구워져 있다',L.every(x=>x.v&&x.ms===0),L.map(x=>x.ms));ok('모든 칸을 한 번씩 칠했다',L.every(x=>whole(x.v.image)));ok('다 굽고 나면 멈춘다',t.timers.length===0,t.timers.length);
 ok('엔진이 고정 그림으로 아는 표식이 있다',L.every(x=>x.v.image.__storyworldStaticSource?.path===x.v.path&&t.w.imageCache.get(x.v.path)?.image===x.v.image));}
{const t=world();t.A.see({name:NAME});t.frames(5);const a=t.need('idle_side');ok('굽다 만 것이 먼저 필요하면 바로 완성된다',a.v&&whole(a.v.image),a.v&&a.v.image.tiles.length);ok('남은 조각만 굽는다',a.ms<16*1.5,a.ms);t.frames(400);const b=t.need('idle_side');ok('다시 굽지 않는다',b.v===a.v&&b.ms===0);}
{const t=world();const a=t.need('walk_side');ok('줄 세우지 않은 것도 바로 나온다',a.v&&whole(a.v.image));}
{const t=world({w:700,h:300});t.A.see({name:NAME});t.frames(200);const a=t.need('hit_side');ok('256 으로 안 나뉘는 크기도 빠짐없이',a.ms===0&&whole(a.v.image,700,300),a.v&&a.v.image.tiles);}
{const t=world({late:['assets/x/idle_side.webp']});t.A.see({name:NAME});t.frames(200);ok('안 온 그림은 건너뛰고 다른 것을 굽는다',t.need('walk_side').ms===0);t.late.clear();t.frames(100);ok('늦게 온 그림도 굽는다',t.need('idle_side').ms===0);}
{const t=world();t.A.see({name:NAME});t.frames(3);t.w.room={id:'dist01'};t.frames(5);ok('지역을 떠나면 그만둔다',t.timers.length===0,t.timers.length);t.A.see({name:NAME});ok('다음 지역에서 다시 줄 세운다',t.timers.length>0);}
{const t=world();for(const m of ['검은 뿌리 포획체','발소리 추적 잔영'])t.A.see({name:m});t.frames(900);ok('두 색 모두 미리 굽는다',t.need('atk_up','ink').ms===0&&t.need('atk_up','ash').ms===0);ok('보관 한도(32장)를 넘지 않는다',t.A.inspect().painted<=32,t.A.inspect().painted);}
{const t=world({phone:true});t.A.see({name:NAME});ok('휴대폰은 미리 굽지 않는다(메모리)',t.timers.length===0);ok('휴대폰도 필요할 때는 나온다',!!t.need('idle_side').v);}
{const t=world();t.w.__STORYWORLD_THEME_MOBS_R3450__={rowFor:e=>/빈 몹/.test(e.name)?{as:AS,tint:'theme-x',label:'시험 변형'}:null,tints:{'theme-x':{c:'#445566',k:.5,b:1,t:1}}};ok('테마 몹(R3450)도 바뀐다',t.A.see({name:'빈 몹'}));t.frames(400);const L=KEYS.map(k=>t.need(k,'theme-x'));ok('테마 색도 미리 굽는다',L.every(x=>x.v&&x.ms===0&&whole(x.v.image)),L.map(x=>x.ms));ok('오류 없음',t.A.inspect().stats.errors===0,t.A.inspect().lastError);}
{const t=world(),T={};for(let i=0;i<8;i++)T['z'+i]={c:'#445566',k:.5,b:1,t:1};let k=0;t.w.__STORYWORLD_THEME_MOBS_R3450__={rowFor:e=>/빈 몹/.test(e.name)?{as:AS,tint:'z'+k,label:'시험'}:null,tints:T};let miss=0;
 for(k=0;k<8;k++){t.w.room={id:'dist0'+k};t.A.see({name:'빈 몹'});t.frames(400);for(const x of KEYS)if(t.need(x,'z'+k).ms)miss++;}
 ok('여덟 지역을 지나도 계속 미리 굽는다',miss===0,miss);ok('그래도 보관은 32장까지',t.A.inspect().painted<=32,t.A.inspect().painted);}
{const t=world(),T={};for(let i=0;i<8;i++)T['z'+i]={c:'#445566',k:.5,b:1,t:1};let k=0;t.w.__STORYWORLD_THEME_MOBS_R3450__={rowFor:()=>({as:AS,tint:'z'+k,label:'시험'}),tints:T};for(k=0;k<8;k++)t.A.see({name:'빈 몹'});t.frames(3000);ok('한 지역에서는 24장까지만 미리 굽는다(서로 밀어내지 않게)',t.A.inspect().painted===24,t.A.inspect().painted);ok('다 하면 멈춘다',t.timers.length===0);}
console.log(bad?`R3560 FAIL ${bad}/${n}`:`R3560 ALL PASS ${n}`);process.exit(bad?1:0);
