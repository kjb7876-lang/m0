// R1498 CPU 검사: 무한생존 '진행·해금 안내'(survival-guide-r1498.js) — 값은 게임이 가진 실제 데이터에서 읽고, 없으면 안전한 기본 문구.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
function make(o={}){
 const store={};
 const listeners=[];
 const win={};
 const sb={window:win,document:o.noDoc?undefined:{addEventListener:(t,f,c)=>listeners.push({t,f,c})},__fire:(t,e)=>listeners.filter(l=>l.t===t).forEach(l=>l.f(e)),Math,Number,String,Object,Array,JSON,Set,Map,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 sb.HEROES={hunter:{name:'헌터'},slayer:{name:'슬레이어'},hwando:{name:'환도'},gunner:{name:'기억사수'},seoha:{name:'윤서하'},neon:{name:'네온'},lauren:{name:'라우렌'},michaela:{name:'미카엘라'}};
 win.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__=o.noProg?undefined:{enabled:()=>true,summary:()=>o.summary===undefined?{kills:4,tower:3,east:1,next:4,level:8,current:6,cost:45,refund:25}:o.summary,
  pure:{needHero:id=>({hunter:0,slayer:0,hwando:1,gunner:2,seoha:3,neon:4,lauren:5,michaela:6}[id]??null),reqLevel:f=>[1,3,5,8,11][f-1]??30,reward:f=>[35,50,70,95,120][f-1]??340}};
 win.__STORYWORLD_SURVIVAL_WINGS_R1430__={pure:{EAST:new Array(29).fill(['x','보스'])},inspect:()=>({wings:['N']})};
 win.__STORYWORLD_TOWER_R1431__={rooms:()=>[{id:'R1',floors:[1,10],name:'1부 · 악마화 나무의 정원'},{id:'R2',floors:[11,20],name:'1부 병원'}]};
 vm.createContext(sb);vm.runInContext(C('survival-guide-r1498.js'),sb);return sb;
}
let sb,A;
try{sb=make();A=sb.window.__STORYWORLD_SURVIVAL_GUIDE_R1498__;}catch(e){ok('① 오버레이 로드',false,String(e).slice(0,160));}
if(A){
 ok('① API',typeof A.html==='function'&&typeof A.data==='function');
 const d=A.data(),h=A.html();
 ok('② 동쪽 보스 수는 실제 명단 길이(29)',d.eastTotal===29&&h.includes('29'),d.eastTotal);
 ok('③ 영웅 해금 표 8명·필요 횟수 오름차순',d.heroes.length===8&&d.heroes.every((x,i,a)=>!i||a[i-1].need<=x.need),JSON.stringify(d.heroes.map(x=>x.need)));
 ok('④ 보스 4회 처치 → 네온(4)까지 열림, 라우렌(5) 잠김',d.heroes.find(x=>x.id==='neon').open===true&&d.heroes.find(x=>x.id==='lauren').open===false);
 ok('⑤ 경계: 처치 0회면 헌터·슬레이어만 열림',(()=>{const s=make({summary:{kills:0,tower:0,east:0,next:1,level:1,current:1,cost:45,refund:25}}).window.__STORYWORLD_SURVIVAL_GUIDE_R1498__.data();return s.heroes.filter(x=>x.open).map(x=>x.id).join()==='hunter,slayer';})());
 ok('⑥ 다음 탑 층·필요 레벨·내 레벨',d.next===4&&d.needLevel===8&&d.level===6&&h.includes('Lv.8'));
 ok('⑦ 탑 방 구간(1~10층)이 글에 나옴',h.includes('1~10층')&&h.includes('악마화 나무의 정원'));
 ok('⑧ 회귀: 진행 정보 없음(summary null·오버레이 없음)에도 던지지 않고 안내만',(()=>{for(const o of [{summary:null},{noProg:true}]){const a=make(o).window.__STORYWORLD_SURVIVAL_GUIDE_R1498__;const t=a.html();if(typeof t!=='string'||!t.includes('<details')||!t.includes('본진'))return false;}return true;})());
 ok('⑨ 닫힌 <details> 하나, 스크립트·이벤트 속성 없음',(h.match(/<details/g)||[]).length===1&&!/<script|\son\w+=/i.test(h));
 ok('⑩ 해금 안 된 영웅은 보스 N회 문구',h.includes('보스 5회')||h.includes('5회'));
 ok('⑪ 서쪽·남쪽 포탈은 아직 없으면 준비 중으로 거짓 안내하지 않음',d.wings.N===true&&d.wings.S===false&&h.includes('준비 중'));
}
ok('⑫ 펼친 안내는 창을 다시 그려도 열린 채(toggle 기억), 접으면 다시 닫힘',(()=>{const b=make(),a=b.window.__STORYWORLD_SURVIVAL_GUIDE_R1498__,guide={classList:{contains:c=>c==='r1498Guide'},open:true};
 if(/<details[^>]*\sopen/.test(a.html()))return false;b.__fire('toggle',{target:guide});const opened=/<details[^>]*\sopen/.test(a.html());
 b.__fire('toggle',{target:{classList:{contains:()=>false},open:false}});const stillOpen=/<details[^>]*\sopen/.test(a.html());guide.open=false;b.__fire('toggle',{target:guide});return opened&&stillOpen&&!/<details[^>]*\sopen/.test(a.html());})());
ok('⑫b 제목 줄 클릭만 와도(toggle 이 옛 요소와 함께 사라져도) 열림을 기억',(()=>{const b=make(),a=b.window.__STORYWORLD_SURVIVAL_GUIDE_R1498__,det={open:false},sum={parentNode:det};
 const ev=()=>({target:{closest:q=>q==='.r1498Guide > summary'?sum:null}});b.__fire('click',ev());const o1=/<details[^>]*\sopen/.test(a.html());det.open=true;b.__fire('click',ev());return o1&&!/<details[^>]*\sopen/.test(a.html());})());
ok('⑬ document 없는 환경(검사·워커)에서도 로드',(()=>{try{make({noDoc:true}).window.__STORYWORLD_SURVIVAL_GUIDE_R1498__.html();return true;}catch(e){return false;}})());
let fail=0;for(const c of checks){console.log((c.pass?'PASS':'FAIL')+' '+c.name+(c.pass?'':'  '+c.detail));if(!c.pass)fail++;}
console.log(checks.length-fail+'/'+checks.length);process.exit(fail?1:0);
