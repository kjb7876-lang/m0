// R3053 자막 겹침: 이야기 자막이 떠 있는 동안 그 자리에 겹치는 작은 안내 줄만 비키고, 걷히면 돌아온다. 보스 장면 동안에는 상태 칩을 피해 내려가지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),src=process.argv[2]||path.join(R,'client-source','battle-beats-r450.js');
let bad=0,n=0;const ok=(t,c)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t);};
const rect=(left,top,w,h)=>({left,top,right:left+w,bottom:top+h,width:w,height:h});
function world({hint,toast,cls=[],chips}={}){const nodes=[],mk=(text,r)=>({style:{visibility:''},textContent:text,isConnected:true,setAttribute(){},getBoundingClientRect:()=>r}),ids={hint:hint&&mk('안내',hint),toast:toast&&mk('알림',toast)};
 const g={localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),performance:{now:()=>0},console,innerHeight:720,nodes,ids};
 g.document={createElement:()=>{const b=mk('',rect(400,520,480,32));nodes.push(b);return b;},getElementById:i=>ids[i]||null,querySelector:()=>null,body:{appendChild(){},classList:{contains:k=>cls.includes(k)}}};
 g.window=g;if(chips)g.__STORYWORLD_COMBAT_HUD_R51__={inspect:()=>({last:{health:{statuses:{bounds:chips}}}})};vm.createContext(g);vm.runInContext('var time=0,started=true,loading=false,modal=null,storyScene=null,layer="STORY",player={x:0,y:0,hp:9},room={id:"zz",engaged:false,enemies:[]};function tick(){}',g);vm.runInContext(fs.readFileSync(src,'utf8'),g);
 g.go=(k,dt=.1)=>{for(let i=0;i<k;i++)vm.runInContext('time+='+dt+';tick()',g);};g.say=t=>g.__STORYWORLD_BATTLE_BEATS_R450__.say(t,{});g.go(1);/* 첫 순간은 지역이 바뀐 것으로 보고 줄을 비운다 */return g;}
{const g=world({hint:rect(420,548,440,20),toast:rect(500,650,200,20)});g.go(3);ok('자막이 없으면 안내 줄은 그대로',g.ids.hint.style.visibility==='');g.say('한 문장이 떠 있다.');g.go(4);
 ok('자막이 떴다',g.nodes[0]?.style.opacity==='1');ok('겹친 안내 줄은 비킨다',g.ids.hint.style.visibility==='hidden');ok('멀리 있는 알림은 그대로',g.ids.toast.style.visibility==='');g.go(90);ok('자막이 걷히면 돌아온다',g.nodes[0].style.opacity==='0'&&g.ids.hint.style.visibility==='');}
{const g=world({toast:rect(420,540,300,20)});g.say('지역을 옮긴다.');g.go(4);ok('겹친 알림도 비킨다',g.ids.toast.style.visibility==='hidden');vm.runInContext('room={id:"yy",engaged:false,enemies:[]}',g);g.go(1);ok('지역이 바뀌면 바로 돌아온다',g.ids.toast.style.visibility==='');}
{const g=world({toast:rect(420,540,300,20)});g.say('끈다.');g.go(4);g.__STORYWORLD_BATTLE_BEATS_R450__.set({on:false});ok('자막을 꺼도 돌아온다',g.ids.toast.style.visibility==='');}
{const g=world({hint:rect(420,556,440,20)});g.say('바로 아래에 붙은 줄은 겹치지 않는다.');g.go(4);ok('네 점 넘게 떨어지면 그대로',g.ids.hint.style.visibility==='');}
{const chips=rect(420,530,300,30);const a=world({chips});a.say('싸움 중이다.');a.go(5);ok('싸움 중에는 상태 칩을 비켜 내려간다',/translate\(-50%,/.test(a.nodes[0].style.transform||''));const b=world({chips,cls:['r2951Cine']});b.say('장면이다.');b.go(5);ok('보스 장면 동안에는 내려가지 않는다',!/translate\(-50%,/.test(b.nodes[0].style.transform||''));}
{const g=world({hint:rect(420,548,440,20)});g.say('두 번째 문장.');g.go(4);g.go(90);g.ids.hint.textContent='';g.say('빈 줄은 건드리지 않는다.');g.go(4);ok('빈 안내 줄은 건드리지 않는다',g.ids.hint.style.visibility==='');ok('오류 없음',g.__STORYWORLD_BATTLE_BEATS_R450__.inspect().stats.errors===0);}
{const g=world({hint:rect(420,600,440,20),toast:rect(500,650,200,20),cls:['r2951Cine']});g.say('장면의 한 줄.');g.go(4);ok('보스 장면 동안에는 떨어져 있는 안내 줄도 비킨다',g.ids.hint.style.visibility==='hidden'&&g.ids.toast.style.visibility==='hidden');g.go(90);ok('장면의 자막이 걷히면 돌아온다',g.ids.hint.style.visibility===''&&g.ids.toast.style.visibility==='');}
console.log((n-bad)+'/'+n);process.exit(bad?1:0);
