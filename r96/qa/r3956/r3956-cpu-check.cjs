'use strict';
// R3956 보상의 종소리: 완료음과 강화음이 같은 순간에 겹치지 않는가. 잰 값(고치기 전 헤드리스): dist00 을 마치면 clear 0.002초 · upgrade 0.022초 · upgrade 0.024초.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,600):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='reward-bell-r3956.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
ok(src.length>0,'파일이 있다');ok(!!src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');
ok(html.includes('"./'+N+'"')&&html.indexOf('"./sfx-rules-r1049.js"')>0&&html.indexOf('"./sfx-rules-r1049.js"')<html.indexOf('"./'+N+'"'),'효과음 규칙(R1049) 다음에 붙는다');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3956/r3956-cpu-check.cjs'),'CI 검사 줄');
// 가짜 시계로 소리 순서를 듣는다
function play(script,{modal=[],off=false,dur=5}={}){const out=[];let now=0,id=0;const q=[];const X={performance:{now:()=>now*1000+50000},setTimeout:(f,ms)=>{q.push({at:now+ms/1000,f,id:++id});return id;},clearTimeout:i=>{const k=q.findIndex(e=>e.id===i);if(k>=0)q.splice(k,1);},localStorage:{getItem:()=>off?'off':null},console,modal:false,ret:[]};
 X.window=X;X.sound=function(k,a){out.push([+now.toFixed(3),k,a]);return Promise.resolve('r');};vm.createContext(X);if(src)vm.runInContext(src,X);
 const ev=[...script.map(([at,k,a])=>({at,f:()=>X.ret.push(X.sound(k,a))})),...modal.map(([at,v])=>({at,f:()=>{X.modal=v;}}))];for(const e of ev)q.push(e);
 while(q.length){q.sort((a,b)=>a.at-b.at);const e=q.shift();if(e.at>dur)break;now=Math.max(now,e.at);e.f();}X.out=out;return X;}
const S=(s,o)=>play(s,o).out.map(e=>e.slice(0,2)),gap=o=>Math.min(...o.slice(1).map((e,i)=>e[0]-o[i][0]));
{const o=S([[0,'clear'],[.02,'upgrade',true],[.024,'upgrade',true],[.92,'r1049LevelUp']]);ok(JSON.stringify(o.map(e=>e[1]))==='["clear","r1049LevelUp"]','레벨이 오르며 끝나면 완료음, 레벨음 둘뿐',o);ok(o.length===2&&gap(o)>=.8,'두 소리가 떨어져 있다',o);}
{const o=S([[0,'clear'],[.02,'upgrade',true],[.024,'upgrade',true]]);ok(JSON.stringify(o.map(e=>e[1]))==='["clear","upgrade"]','레벨이 안 오르면 강화음이 뒤따른다(사라지지 않는다)',o);ok(o.length===2&&gap(o)>=.9&&gap(o)<=1.4,'한 박자 뒤에',o);}
{const o=S([[0,'clear'],[.7,'upgrade',true],[1.05,'r1049LevelUp']]);ok(o.filter(e=>e[1]==='upgrade').length===0&&o.length===2,'0.7초 뒤 강화도 레벨음에 자리를 내준다',o);}
{const o=S([[0,'upgrade',true],[1,'upgrade',true],[1.5,'upgrade',true]]);ok(o.length===3&&o.every((e,i)=>e[0]===[0,1,1.5][i]),'손으로 이어 살 때는 누를 때마다 바로 난다',o);}
{const o=S([[0,'clear'],[.5,'upgrade',true]],{modal:[[.2,true]]});ok(o.some(e=>e[1]==='upgrade'&&e[0]===.5),'창을 열고 직접 산 것은 기다리지 않는다',o);}
{const o=S([[0,'clear'],[1.3,'upgrade',true]]);ok(o.some(e=>e[1]==='upgrade'&&e[0]===1.3),'완료음이 지나간 뒤에는 바로',o);}
{const o=S([[0,'clear'],[.1,'upgrade',true],[2,'clear'],[2.1,'upgrade',true]]);ok(JSON.stringify(o.map(e=>e[1]))==='["clear","upgrade","clear","upgrade"]','상자를 잇달아 열어도 저마다 한 번',o);}
{const o=S([[0,'clear'],[.1,'upgrade',true],[.6,'clear'],[.7,'upgrade',true]]);ok(o.filter(e=>e[1]==='upgrade').length===1&&o.at(-1)[1]==='upgrade'&&gap(o)>=.5,'완료음 둘이 이어지면 강화음은 마지막에 한 번',o);}
{const k=['attack','enemyHit','hurt','special','blink','parry','awake','boss','r955Die_spider','r1049Heart'],o=S([[0,'clear'],...k.map((x,i)=>[.01+i*.01,x])]);ok(o.length===k.length+1&&k.every((x,i)=>o[i+1][1]===x&&Math.abs(o[i+1][0]-(.01+i*.01))<1e-6),'싸움 소리는 조금도 늦추지 않는다',o);}
{const X=play([[0,'upgrade',true],[2,'clear'],[2.1,'upgrade',true]]);ok(X.ret.length===3&&X.ret.every(r=>r&&typeof r.then==='function'),'부르는 쪽이 기대하는 약속을 늘 돌려준다');ok(X.out.filter(e=>e[1]==='upgrade').every(e=>e[2]===true),'창 위에서도 나는 값(allowModal)을 그대로 넘긴다',X.out);}
{const o=S([[0,'clear'],[.02,'upgrade',true]],{off:true});ok(o.length===2&&o[1][0]===.02,'끄면 예전 그대로',o);}
ok(!!src&&!/setInterval|requestAnimationFrame|\btick=|\bdraw=/.test(src),'매 장면 도는 일이 없다');ok(/완료음 뒤 \.9초|LV_DELAY=\.9/.test(rd(path.join(R,'client-source/sfx-rules-r1049.js'))),'레벨음이 완료음 .9초 뒤에 난다는 전제가 그대로다');
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);
