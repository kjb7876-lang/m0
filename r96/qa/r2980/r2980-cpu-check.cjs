'use strict';
// R2980 숨은 영웅 정보창 그림: 지금 영웅 판별(경계값) · 하단 초상(R376) · 변경창 처음 고른 칸(R1046·R1113) · 메뉴 그림 연결.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,300):'');};
const EGO='egoSovereignR1046',PER='personaHeroR1113';
function world(){const store=new Map(),els={},timers=[],clicks=[];const el=id=>{const at={},st={};return {id,dataset:{},textContent:'',style:{setProperty:(k,v)=>{st[k]=v;},getPropertyValue:k=>st[k]||'',removeProperty:k=>{delete st[k];}},classList:{add(){},remove(){},toggle(){},contains:()=>false},getAttribute:k=>at[k]??null,setAttribute:(k,v)=>{at[k]=v;},get src(){return at.src||'';},set src(v){at.src=v;},appendChild(c){c.parentElement=this;c.parentNode=this;},insertBefore(c){c.parentElement=this;c.parentNode=this;},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};};
 els.portrait=el('portrait');els.heroName=el('heroName');const box=el('heroCard');box.appendChild(els.portrait);
 const HEROES={hwando:{name:'환도',color:'#cf8793'},lauren:{name:'라우렌',color:'#c8a0df'},seoha:{name:'윤서하',color:'#111111'}},heroArt=Object.fromEntries(Object.keys(HEROES).map(k=>[k,{idle:{front:'idle/'+k+'.png'}}]));
 const document={body:el('body'),head:el('head'),documentElement:el('html'),addEventListener:(t,f)=>{if(t==='click')clicks.push(f);},createElement:()=>el(''),getElementById:id=>els[id]||null,querySelector:()=>null,querySelectorAll:()=>[]};
 const w={document,HEROES,heroArt,urlFor:p=>p,player:null,started:true,loading:false,modal:false,storyScene:null,time:1,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},location:{href:'http://x/'},URL,Date,performance:{now:()=>0},setInterval:f=>{timers.push(f);return 1;},setTimeout(){},clearInterval(){},matchMedia:()=>({matches:false}),addEventListener(){},console,opened:[]};
 w.window=w;vm.createContext(w);vm.runInContext("refreshIcons=function(){document.getElementById('portrait').src=urlFor(heroArt[player.hero].idle.front);};showHeroes=function(isNew){opened.push(!!isNew);};updateHUD=function(){};toast=function(){};",w);
 for(const f of ['ego-sovereign-r1046-data','ego-sovereign-r1046','persona-hero-r1113','hero-gate-r1770','hud-cinema-r376'])vm.runInContext(rd('client-source/'+f+'.js'),w,{filename:f});
 return {w,els,E:w.__STORYWORLD_EGO_SOVEREIGN_R1046__,P:w.__STORYWORLD_PERSONA_HERO_R1113__,G:w.__STORYWORLD_HERO_GATE_R1770__,U:w.__STORYWORLD_HUD_CINEMA_R376__,clicks};}
const X=world(),{w,els,E,P,G,U,clicks}=X;ok(!!(E&&P&&G&&U),'모듈 넷 실행',[!!E,!!P,!!G,!!U]);
const who=()=>{try{return G.who();}catch(e){return String(e.message);}},set=(hero,o={})=>{w.player={hero,hp:1,...o};};
ok(who()===null,'플레이어가 없으면 null',who());
set('hwando',{[EGO]:true});E.set(false);ok(who()==='hwando','EGO 끄기 스위치면 바탕 영웅',who());E.set(true);// 형상 판정은 모듈의 formActive 를 그대로 따른다
E.unlock('x');P.unlock('x');let look='2d';w.__STORYWORLD_EGO_FORM_R1176__={look:()=>look};
for(const [h,o,l,e] of [['hwando',{},'2d','hwando'],['lauren',{},'2d','lauren'],['hwando',{[EGO]:true},'2d','ego'],['hwando',{[EGO]:true},'3d','ego']/* R3207: EGO 는 한 모습 */,['lauren',{[PER]:true},'2d','persona'],['lauren',{[PER]:true},'3d','persona'],['seoha',{[EGO]:true,[PER]:true},'2d','seoha'],['lauren',{[EGO]:true},'2d','lauren'],['hwando',{[PER]:true},'2d','hwando']]){set(h,o);look=l;ok(who()===e,`지금 영웅 ${h} ${Object.keys(o)} ${l} → ${e}`,who());}look='2d';
set('없는영웅');ok(who()===null,'표에 없는 영웅은 null',who());
// 하단 초상: 엔진이 바탕 그림을 넣은 바로 그 자리에서(기다림 없이) 제 그림·제 색
const hud=()=>{w.refreshIcons();return [els.portrait.src,els.portrait.parentElement.style.getPropertyValue('--hc')];};let h;
set('hwando',{[EGO]:true});h=hud();ok(h[0]===E.data.profile.portrait&&h[1]===E.data.profile.color,'하단 초상 EGO',h);
set('lauren',{[PER]:true});h=hud();ok(h[0]===P.profile.portrait&&h[1]===P.profile.color,'하단 초상 페르소나',h);
for(const [k,c] of [['hwando','#cf8793'],['lauren','#c8a0df']]){set(k);h=hud();ok(h[0]==='assets/r108/heroes/'+k+'.webp'&&h[1]===c,'하단 초상 '+k+' 그대로',h);}
set('hwando',{[EGO]:true});els.portrait.src='assets/cutin.png';U.portrait();ok(els.portrait.src==='assets/cutin.png','변신 컷인 등 다른 그림은 안 건드림');
// 변경창: 지금 형상이면 그 칸이 고른 칸, 아니면 아님. 새 게임 창은 안 건드림
const open=isNew=>{w.showHeroes(isNew);return [E.inspect().want,P.inspect().want];};
set('hwando',{[EGO]:true});ok(String(open(false))==='true,false','EGO 로 변경창 열기',open(false));set('lauren',{[PER]:true});ok(String(open(false))==='false,true','페르소나로 변경창 열기',open(false));
set('hwando');ok(String(open(false))==='false,false','환도로 열기',open(false));set('lauren');ok(String(open(false))==='false,false','라우렌으로 열기');
set('hwando',{[EGO]:true});open(false);set('seoha');ok(String(open(false))==='false,false','앞서 연 기억이 안 남음');
const before=w.opened.length;w.showHeroes(true);ok(w.opened.length===before+1&&w.opened.at(-1)===true,'새 게임 창 인자 그대로 전달');
// 메뉴 그림·생존 고르기 연결
ok(/G\.who\(\)|\.who\(\)/.test(rd('client-source/ui-craft-r2293.js')),'메뉴 그림이 지금 영웅(형상 포함)을 묻는다');
for(const f of ['ego-sovereign-r1046','persona-hero-r1113','hero-gate-r1770','hud-cinema-r376','ui-craft-r2293','survival-r600'])ok(rd('client-source/'+f+'.js')===rd('runtime-text/'+f+'.js'),f+' 사본 일치');
ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2980/r2980-cpu-check.cjs'),'pages.yml 에 연결');
console.log(`\nR2980 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
