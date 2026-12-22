'use strict';
// R1531 CPU 검사: 색 보정 필터가 '바뀐 바로 다음 장면'에 화면에 닿는지 본다.
//  전에는 다크 톤(dark-r123)이 자기 창구를 내놓기 전에 R114 를 불러 톤이 빠졌고, 90장면마다 한 번만 다시 확인해
//  첫 진입 뒤 뿌연 화면이 갑자기 짙어졌다. 실제 화면·GPU 검증 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x).slice(0,300));};
const BASE='contrast(1.1) saturate(.8) brightness(.95)';
function world({mobile=false}={}){
 const el=()=>{let f='';const e={writes:0,children:[],dataset:{},setAttribute(){},appendChild(c){return c;},querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>null,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:800}),isConnected:true,after(){},classList:{toggle(){}}};
  e.style={get filter(){return f;},set filter(v){f=v;e.writes++;}};return e;};
 const dom={game:el(),'phase1-webgl':el(),stage:el()},q=[],store=new Map();
 const sb={console,performance:{now:()=>0},addEventListener(){},document:{getElementById:id=>dom[id]||null,createElement:()=>el(),head:{appendChild(){}},querySelector:()=>null},getComputedStyle:()=>({position:'relative'}),
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},settings:{lowFx:false,reducedMotion:false},requestAnimationFrame:f=>{q.push(f);return q.length;},TAU:Math.PI*2,
  TILE:34,zoom:1,W:1280,H:800,time:3,started:false,player:{x:5,y:5,hp:100,maxHp:100},room:{id:'a',props:[],enemies:[]},cam:{x:5,y:5},project:()=>({x:640,y:400}),shadow(){},drawExits(){},showSettings(){}};
 if(mobile)sb.__STORYWORLD_MOBILE_R63__={isMobile:()=>true};
 sb.window=sb;vm.createContext(sb);for(const f of['cinema-r114.js','dark-r123.js'])vm.runInContext(fs.readFileSync(path.join(R,'client-source',f),'utf8'),sb,{filename:f});
 const frame=(k=1)=>{for(let i=0;i<k;i++)for(const f of q.splice(0))f(0);};
 return {sb,dom,el,frame,D:sb.__STORYWORLD_DARK_R123__,C:sb.__STORYWORLD_CINEMA_R114__,web:()=>dom['phase1-webgl'].style.filter};}
{const w=world(),full=BASE+w.D.tones.mid.filter;w.sb.started=true;w.frame();ok(w.web()===full,'첫 진입 첫 장면부터 다크 톤이 걸려 있음',w.web());ok(w.dom.game.style.filter===full,'2D 캔버스도 같은 필터');
 const a=w.dom['phase1-webgl'].writes;w.frame(60);ok(w.dom['phase1-webgl'].writes===a,'그대로면 60장면 동안 다시 쓰지 않음',w.dom['phase1-webgl'].writes-a);}
{const w=world();w.sb.started=true;w.frame(91);w.sb.room={id:'last302',layer:'STORY',props:[],enemies:[]};w.frame();ok(w.web()===BASE+' saturate(.96) contrast(1.1)','불면귀 밤 구역으로 바뀐 다음 장면에 밤 필터',w.web());
 w.sb.room={id:'b',props:[],enemies:[]};w.frame();ok(w.web()===BASE+w.D.tones.mid.filter,'나온 다음 장면에 원래 필터',w.web());}
{const w=world();w.sb.started=true;w.frame(91);let f=' grayscale(.78)';w.sb.__STORYWORLD_MOOD_R123__={filter:()=>f};w.frame();ok(w.web().endsWith(' grayscale(.78)'),'사몽 구역 분위기 필터도 다음 장면에',w.web());f='';w.frame();ok(!w.web().includes('grayscale'),'구역을 나가면 다음 장면에 빠짐',w.web());}
{const w=world();w.sb.started=true;w.frame(91);w.dom['phase1-webgl']=w.el();w.frame();ok(w.web()===BASE+w.D.tones.mid.filter,'그래픽 복구로 3D 캔버스가 새것이 돼도 다음 장면에 필터',w.web());}
{const w=world({mobile:true});w.sb.started=true;w.frame(95);ok(w.web()===''&&w.dom.game.style.filter==='','휴대폰은 계속 필터 없음',w.web());}
{const w=world();w.sb.started=true;w.C.set({horror:'off'});w.D.set({tone:'off'});w.frame(2);ok(w.web()==='','둘 다 끄면 필터 없음',w.web());w.D.set({tone:'high'});w.frame(2);ok(w.web()===w.D.tones.high.filter.trim(),'호러 끔 + 톤 강은 톤만',w.web());}
ok(world().C.stats().failures===0,'오류 0');
console.log(`r1531: ${n-bad}/${n}`);process.exit(bad?1:0);
