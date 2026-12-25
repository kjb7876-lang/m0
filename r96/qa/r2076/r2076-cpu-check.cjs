'use strict';
// R2076 지금 할 일: 위 띠의 목표 글이 단계마다 맞는 말을 하는지, 음악 쪽지·문 이름표·재사용 숫자 정리가 들어 있는지. 화면은 r2076-browser.mjs 가 본다.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d));};
const hud=rd('client-source/first-hud-r2069.js'),step=rd('client-source/first-step-r2074.js'),html=rd('runtime-text/index.html');
for(const[k,s]of Object.entries({hud,step}))ok((()=>{try{new Function(s);return true;}catch(e){return false;}})(),k+' 문법');
const m=/function say\(ph,o\)\{[\s\S]*?\n\}/.exec(hud);ok(!!m,'단계별 글을 만드는 함수가 있음');
if(m){const say=eval('('+m[0]+')'),b={left:0,quest:'',next:'',gate:false,key:'C'};
 const all=['route','rally','door','doorStory','boss','exit','exitStory'].map(p=>say(p,{...b,left:12}));
 ok(all.every(t=>typeof t==='string'&&t.length>3),'문을 열고 싸우는 모든 단계에 글이 있음',all);
 ok(all.every(t=>!/침식체|봉인|\d+ \/ 3|원래 보스|→|—/.test(t)),'없는 봉인을 말하거나 넘쳐 세지 않음',all);
 ok(new Set([all[0],all[1],all[2],all[4],all[5]]).size===5,'단계가 바뀌면 글도 바뀜',all);
 ok(/중앙 전투실/.test(all[0]),'갈림길에서는 갈 곳을 말함',all[0]);
 ok(/12/.test(say('rally',{...b,left:12}))&&/남은 적 1$/.test(say('rally',{...b,left:1}))&&!/0/.test(say('rally',{...b,left:0})),'남은 적 수: 여럿·하나·없음');
 ok(/C/.test(say('door',b))&&/F/.test(say('door',{...b,key:'F'})),'바꾼 상호작용 키를 따름');
 const g=say('door',{...b,gate:true,next:'안내인에게 말 걸기'});ok(/먼저/.test(g)&&/안내인에게 말 걸기/.test(g)&&!/에서 C/.test(g),'문이 아직 안 열리면 먼저 할 일을 말함',g);
 ok(/먼저/.test(say('exit',{...b,gate:true,next:'떨어진 단서 줍기'})),'출구가 막혔을 때도',say('exit',{...b,gate:true,next:'떨어진 단서 줍기'}));
 ok(/뿌리 3\/5/.test(say('route',{...b,quest:'뿌리 3/5'}))&&!/뿌리 3\/5/.test(say('boss',{...b,quest:'뿌리 3/5'})),'받은 부탁은 가는 길에만 덧붙임');
 for(const p of ['done',null,undefined,'','모름'])ok(say(p,b)===null,'그 밖의 때('+String(p)+')는 원래 글 그대로');}
ok(/goal:\(\)=>/.test(hud)&&/__STORYWORLD_FIRST_HUD_R2069__\?\.goal\?\.\(\)/.test(html),'엔진의 목표 줄이 이 글을 씀');
ok(/if\(on&&/.test((/goal:\(\)=>[^\n]+/.exec(hud)||[''])[0])||/function goal\(\)\{if\(!on\)return null/.test(hud),'끄면 원래 글');
ok(/x2076fight[^\n]*#r1141Narr\.music/.test(hud),'싸우는 동안 음악 쪽지는 물러남');ok(!/x2076fight[^\n]*#r1141Narr(?!\.music)/.test(hud),'이야기 글은 물러나지 않음');
ok(/\.skill:has\(>?\.cd:not\(:empty\)\)/.test(hud),'재사용 중에는 숫자 뒤의 이름을 감춤');ok(/r1141Narr/.test(step),'글상자 밑으로 들어가는 문 이름표는 쓰지 않음');
{const tale=rd('client-source/first-tale-r2067.js'),on=/x-cap p\.on\{[^}]*transition-delay:([\d.]+)s/.exec(tale),off=/x-cap p\.off\{[^}]*transition-duration:([\d.]+)s/.exec(tale);ok(on&&off&&+on[1]>=+off[1]*.7,'오프닝: 앞 문장이 거의 사라진 뒤에 다음 문장이 나옴',[on&&on[1],off&&off[1]]);}
{const m=/\[MO\+'#r1641Cut i,'\+MO\+'#r1641Cut\.r i','([^']+)'/.exec(hud);ok(m&&/90deg,transparent,#000 \d+%/.test(m[1]),'휴대폰: 화면 끝에서 떨어져 있는 보스 등장 그림은 왼쪽 가장자리도 번짐',m&&m[1]);}
ok(/\[MO\+'#r1141Narr\.music \.t','white-space:nowrap/.test(hud),'휴대폰 음악 쪽지는 한 줄(윗줄이 잘리지 않음)');
// EGO 몸 그림이 환도 파일이면 R1100 가드가 투명하게 만들고, 3D 몸은 그 투명도를 물려받아 화면에서 사라진다(헤드리스에서 불투명도 0 으로 확인) → 쓰러질 때 넘기는 그림은 EGO 제 그림이어야 한다
{const go=(ego,dir)=>{const out={},sb={window:{__STORYWORLD_HWANDO3D_R1302__:{on:()=>true},__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>ego}},localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},performance:{now:()=>out.now??0},setTimeout(){},player:{id:'p1',hero:'hwando',egoSovereignR1046:ego,hp:0,x:5,y:5,direction:dir},started:true,storyScene:null,
   ctx:{commands:[],save(){},restore(){},translate(x,y){out.at=[x,y];},scale(x,y){out.k=[x,y];},drawImage(...v){out.rect=v.slice(1);},scope(o,f){out.path=o.bodyPath;f();}},readyImage:q=>({image:/r1048/.test(q)?{naturalWidth:1280,width:1280,naturalHeight:160}:{naturalWidth:1152,width:1152,naturalHeight:256}}),ensureImages:()=>Promise.resolve(),project:()=>({x:400,y:300}),actorHeight:()=>60,drawHero(){},showDeath(){}};
  require('vm').createContext(sb);require('vm').runInContext(rd('client-source/death-r151.js'),sb);sb.showDeath();out.now=1e4;sb.drawHero();return out;};
 for(const[dir,d]of[['front','s'],['back','n'],['left','w'],['right','e']]){const o=go(true,dir),r=o.rect||[];ok(o.path==='assets/r1048/ego/hit-'+d+'.webp'&&fs.existsSync(path.join(R,'runtime-text',o.path)),'EGO 쓰러짐은 EGO 그림으로 '+dir,o.path);
  ok(r[0]%160===0&&r[0]<1280&&r[1]===0&&r[2]===160&&r[3]===160&&o.k[0]===o.k[1]&&o.k[1]*96>50&&o.k[1]*96<65&&Math.abs(o.at[1]+o.k[1]*(r[5]+140.8)-300)<.6,'EGO 칸·키·발 자리 '+dir,o);}
 const h=go(false,'left');ok(h.path==='assets/r196/hwando/death-e.webp'&&h.rect[2]===192&&h.k[0]<0,'환도는 예전 그림 그대로',h);}
// EGO 는 hero 값이 'hwando' 이고 형상만 다르다 → 환도의 2D 쓰러짐 그림으로 바꿔치기하면 안 된다(심사 스레드 지적)
{const go=(ego,active,falls)=>{const kinds=[],sb={window:{__STORYWORLD_HWANDO3D_R1302__:{on:()=>true},__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>active},__STORYWORLD_HWANDO_ACTS_R1585__:{falls}},localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},performance:{now:()=>9e3},setTimeout(){},player:{id:'p1',hero:'hwando',egoSovereignR1046:ego,hp:0,x:5,y:5,direction:'left'},started:true,storyScene:null,
   ctx:{commands:[],save(){},restore(){},translate(){},scale(){},drawImage(){},scope(o,f){kinds.push(o.kind);f();}},readyImage:()=>({image:{naturalWidth:1152,width:1152,naturalHeight:256}}),ensureImages:()=>Promise.resolve(),project:()=>({x:400,y:300}),actorHeight:()=>60,drawHero(){},showDeath(){}};
  require('vm').createContext(sb);require('vm').runInContext(rd('client-source/death-r151.js'),sb);sb.showDeath();sb.drawHero();return kinds.join();};
 ok(go(false,false)==='fallen','환도: 3D 쓰러짐 동작이 없는 동안 2D 그림으로',go(false,false));ok(go(true,true)==='hero','EGO: 환도 그림으로 바꾸지 않고 제 3D 몸이 쓰러짐',go(true,true));
 ok(go(true,false)==='fallen','EGO 표시가 남아도 형상이 꺼져 있으면 환도',go(true,false));ok(go(false,false,true)==='hero','환도 3D 쓰러짐 동작이 생기면 3D',go(false,false,true));}
const man=rd('runtime-manifest.json'),sha=f=>require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,f))).digest('hex');
ok(['client-source/first-hud-r2069.js','client-source/first-step-r2074.js'].every(f=>man.includes(sha(f))),'묶음 목록의 해시가 지금 파일과 같음');
ok(/r2076-cpu-check/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'자동 검사에 들어 있음');
// ⑦ 심사 권고(12-24): 쓰러진 영웅이 몹 밑에 깔려 안 보이고, 창 뒤에 문 이름표가 남았다 → 그 순간의 그림 명령에서 겹치는 몹만 옅게, 글은 지운다
{const mk=()=>{let hero;const api={};const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},performance:{now:()=>9e3},setTimeout(){},player:{id:'p1',hero:'hwando',hp:0,x:5,y:5,direction:'left'},started:true,storyScene:null,ctx:{commands:[]},
  readyImage:()=>({image:{naturalWidth:1152,width:1152,naturalHeight:256}}),ensureImages:()=>Promise.resolve(),project:()=>({x:400,y:300}),actorHeight:()=>60,drawHero(){},showDeath(){}};require('vm').createContext(sb);require('vm').runInContext(rd('client-source/death-r151.js'),sb);return sb;};
 const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],cmd=(kind,o,extra)=>({kind,owner:o,style:{globalAlpha:1},...extra}),A={id:'e1',kind:'enemy',x:5.3,y:5.3},B={id:'e2',kind:'enemy',x:12,y:5};
 const list=()=>[cmd('image',{id:'floor',kind:'terrain'},{points:box(0,0,800,600)}),cmd('image',{id:'hero:p1',kind:'hero'},{points:box(340,240,120,70)}),cmd('image',A,{points:box(360,220,90,90)}),cmd('fill',A,{points:null}),cmd('image',B,{points:box(700,220,90,90)}),cmd('image',{id:'fx',kind:'effect',x:5,y:5},{points:box(380,250,60,60)}),cmd('image',{id:'glow',kind:'effect',x:5,y:5,groundAligned:true},{points:box(300,250,200,60)}),cmd('text',{id:'door',kind:'exit'},{text:'열림',point:[400,360]})];
 const sb=mk(),v=sb.window.__STORYWORLD_DEATH_R151__.veil;ok(typeof v==='function','쓰러짐: 그림 명령을 다듬는 veil 이 있음');
 if(typeof v==='function'){let L=list();v(L);ok(L.length===8&&L.every(c=>c.style.globalAlpha===1),'쓰러지기 전(창도 쓰러짐도 없음)에는 그대로');
  sb.showDeath();L=list();v(L);const g=id=>L.filter(c=>c.owner.id===id).map(c=>c.style.globalAlpha);
  ok(g('e1').every(a=>a>0&&a<=.35)&&g('e1').length===2,'겹치는 몹은 몸도 체력 띠도 0.35 이하로 옅게',g('e1'));ok(g('e2')[0]===1,'떨어져 있는 몹은 그대로');ok(g('fx')[0]<=.35&&g('glow')[0]===1,'영웅 위에 멈춘 타격 그림도 옅게, 바닥 빛은 그대로',[g('fx'),g('glow')]);
  ok(g('hero:p1')[0]===1&&g('floor')[0]===1,'영웅과 바닥은 그대로');ok(!L.some(c=>c.kind==='text'),'문 이름표 같은 글은 지움');
  const st={globalAlpha:1},S=[cmd('image',A,{points:box(360,220,90,90)}),cmd('image',B,{points:box(700,220,90,90)})];S[0].style=S[1].style=st;v(S);ok(S[1].style.globalAlpha===1&&st.globalAlpha===1,'같은 모양값을 나눠 쓰는 다른 그림은 건드리지 않음');
  L=[cmd('image',A,{points:box(360,220,90,90)})];L[0].style.globalAlpha=.2;v(L);ok(Math.abs(L[0].style.globalAlpha-.06)<1e-9||L[0].style.globalAlpha<=.2,'이미 옅은 그림은 더 짙어지지 않음',L[0].style.globalAlpha);
  sb.player.hp=777;L=list();v(L);ok(L.length===8&&L.every(c=>c.style.globalAlpha===1),'다시 일어서면 그대로');for(const x of [null,undefined,[],[null],[{}],[{kind:'image'}]]){let e=null;try{v(x);}catch(q){e=String(q);}ok(!e,'빈 목록·모르는 명령에도 멈추지 않음',e);}}
 const h=rd('runtime-text/index.html');ok(/recorder\.finish\(\);[^\n]{0,80}__STORYWORLD_DEATH_R151__\?\.veil\?\.\(commands\)/.test(h),'장면 명령을 모은 바로 뒤에 이어져 있음');}
console.log(`R2076 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
