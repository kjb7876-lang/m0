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
const man=rd('runtime-manifest.json'),sha=f=>require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,f))).digest('hex');
ok(['client-source/first-hud-r2069.js','client-source/first-step-r2074.js'].every(f=>man.includes(sha(f))),'묶음 목록의 해시가 지금 파일과 같음');
ok(/r2076-cpu-check/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'자동 검사에 들어 있음');
console.log(`R2076 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
