'use strict';
// R1725: 고른 적의 이름 자리를 찾는 반복이 끝나지 않아 게임이 멈추던 것(visual-r90 paintTarget, R1556 에서 들어옴).
//  이름표 바로 아래 15px 자리도 반올림 때문에 '겹침'으로 읽히면 같은 자리를 영원히 되풀이했다. 실제 함수를 그대로 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../../client-source/visual-r90.js'),'utf8'),fn=src.match(/function paintTarget\(c,e\)\{[\s\S]*?\n \}/)[0];
let pass=0,fail=0;const ok=(n,c,d='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(d?' '+d:''));};
function run(headY,plates,opt={}){// headY = 이름을 쓰고 싶은 줄(top-5), plates = [{x,y,w}]
 const texts=[],c=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:80}):k==='fillText'?(s,x,y)=>texts.push({s,x,y}):typeof k==='string'&&k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});
 const e={id:'t',name:'적',x:0,y:0,hp:5,maxHp:10,boss:!!opt.boss},g=vm.createContext({c,e,W:960,H:540,zoom:1,Math,Number,String,stats:{targetPaints:0},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),actorHeight:()=>60,project:()=>({x:400,y:headY+5+12+60}),
  window:{__STORYWORLD_MOB_SQUADS_R373__:{plates:()=>plates.map((p,i)=>({id:'p'+i,x:400,w:80,...p}))}}});
 try{vm.runInContext(fn+';paintTarget(c,e)',g,{timeout:150});}catch(err){return {hang:/timed out/.test(String(err)),err:String(err)};}
 return {y:texts[0]?.y,n:texts.length};}
const clear=(y,plates)=>plates.every(p=>Math.abs(p.y-y)>=15-1e-5);
{let hang=0,over=0,n=0;for(let i=0;i<400;i++){const p={y:4+i*.0571373};const r=run(p.y+1.3,[p]);n++;if(r.hang){hang++;if(hang>5)break;}else if(!clear(r.y,[p]))over++;}
 ok('화면 맨 위 이름표 한 개: 어느 소수 자리에서도 끝난다',hang===0,'멈춤 '+hang+'/'+n);ok('  끝난 자리는 이름표와 겹치지 않는다',over===0,'겹침 '+over);}
{let p=3.7;while(p<20&&!(Math.abs(p-(p+15))<15))p+=.00137;ok('  그런 자리가 화면 맨 위에 있다',p<20);const r=run(p+2,[{y:p}]);ok('반올림으로 14.999…가 되는 자리(y='+p.toFixed(4)+')',!r.hang&&Math.abs(r.y-p-15)<1e-9,JSON.stringify(r));}
{let bad=0;for(let i=0;i<120;i++){const a=5+i*.0713,P=[{y:a},{y:a+13.37},{y:a+29.9},{y:a+44.1}];const r=run(a+2,P);if(r.hang||!clear(r.y,P)){bad++;if(bad>3)break;}}ok('이름표 네 개가 줄지어 있어도 끝나고 안 겹친다',bad===0,'나쁨 '+bad);}
{const r=run(200,[]);ok('겹칠 이름표가 없으면 머리 위 그대로',r.y===200,JSON.stringify(r));}
{const r=run(200,[{y:195}]);ok('위에 자리가 있으면 이름표 위 15px',r.y===180,JSON.stringify(r));}
{const r=run(20,[{y:18}]);ok('위 자리가 없으면 이름표 아래 15px',r.y===33,JSON.stringify(r));}
{const r=run(200,[{y:195,x:700}]);ok('옆으로 떨어진 이름표는 상관없다',r.y===200);}
{const r=run(20,[{y:NaN}]);ok('이름표 자리가 숫자가 아니어도 끝난다',!r.hang&&r.y===20,JSON.stringify(r));}
{const r=run(20,[{y:18}],{boss:true});ok('보스는 이름을 또 쓰지 않는다',r.n===0);}
console.log('R1725 CPU: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
