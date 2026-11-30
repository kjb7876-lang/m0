'use strict';
// R1407 — 폰 행동 패널(R63 #mobileActionsR63)의 안 배운 '고유 기술'(Q)·W·E·R 단추도 숨긴다(사용자 2026-11-30 01:18Z "숨겨").
//  R1404 는 R100 '기술' 동그라미만 숨기고 R63 패널 단추는 안내만 띄웠다. 이제 같은 R663 잠금 규칙으로 패널 단추도 숨기고, 배우는 순간 나타나며 등장 연출.
//  경계: 기본 공격·회피·공명·EGO·기본 실검무(같은 Q 아이콘을 씀) 단추는 건드리지 않음 · 패널이 나중에 만들어져도 다음 HUD 갱신 때 숨김 · 이어받은 저장은 처음부터 보임.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const NAME='skill-growth-r663.js',src=rd(path.join(R,'client-source',NAME));
ok(src.length>0&&rd(path.join(R,'runtime-text',NAME))===src,'runtime-text 사본 = client-source');
ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1407/r1407-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const mkCl=()=>{const cl=new Set();return{toggle(c,on){on?cl.add(c):cl.delete(c);},add:c=>cl.add(c),remove:c=>cl.delete(c),contains:c=>cl.has(c)};};
const PANEL=['기본 공격','회피','공명','고유 기술','EGO','기본 실검무','월섬 회천','백은 유영보','EGO 환수검'];
function mk(opt={}){
 const els={};for(const id of ['specialBtn','story-wer-w','story-wer-e','story-wer-r'])els[id]={classList:mkCl(),offsetWidth:1};
 let panel=opt.noPanel?[]:PANEL.map(t=>({textContent:t,classList:mkCl(),offsetWidth:1,getAttribute:()=>null}));
 const touchQ={textContent:'',classList:mkCl(),offsetWidth:1,getAttribute:k=>k==='aria-label'?'기술':null};
 const styles=[],listeners={},store={};
 const state={version:1,ranks:{},clears:{},pointDropClaimsR64:{},egoVisitHigh:'0',visuals:true,awarded:0};
 const P62defs=[{id:'endlessPower',name:'끝없는 의지',icon:'haste',cost:1}];
 const ctx={console,JSON,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},
  started:true,modal:null,loading:false,storyScene:null,time:0,
  player:Object.assign({hero:'hwando',x:0,y:0,hp:100,level:1,points:0,specialCD:0,storyWER:{ready:{},buffs:{}},upgrades:{}},opt.player||{}),
  HEROES:{hwando:{name:'환도',special:'정화 연참'}},KR291:{legacy:false,w:'W',e:'E',r:'R'},
  updateHUD(){},serializeSave(){return{};},toast(){},sound(){},saveGame(){},
  document:{readyState:'loading',getElementById:id=>els[id]||null,
   querySelector:s=>s==='#touchActionsR100 button[aria-label="기술"]'?touchQ:null,
   querySelectorAll:s=>/#mobileActionsR63/.test(s)?panel:[],
   createElement:()=>({style:{}}),head:{appendChild(x){styles.push(x);}}},setTimeout:()=>0,
  addEventListener(t,f){(listeners[t]=listeners[t]||[]).push(f);},window:{}};
 const W=ctx.window;W.addEventListener=ctx.addEventListener;
 W.__STORYWORLD_WER__=Object.freeze({defs:{hwando:{w:['월섬 회천',5,'circle'],e:['백은 유영보',4.5,'dash'],r:['EGO 환수검',13,'slashes']}},cast(){return true;}});
 const ranks=id=>state.ranks[id]||0;
 W.__STORYWORLD_PROGRESSION_R62__=Object.freeze({defs:P62defs,state:()=>state,ranks,purchase(id){const d=P62defs.find(x=>x.id===id),c=Number(d?.cost)||1;if(!d||ctx.player.points<c)return false;ctx.player.points-=c;state.ranks[id]=ranks(id)+1;return true;}});
 ctx.window.window=ctx.window;vm.createContext(ctx);let err=null;
 vm.runInContext(`var special=function(){return true;};var hitEnemy=function(){};var moveActor=function(){},clearLine=function(){},blocked=function(){},findPath=function(){},killEnemy=function(){};
  var makeShot=function(){};var fx=function(){};var delay=function(){};var tick=function(dt){time+=dt;};`,ctx);
 try{vm.runInContext('var window=this.window;'+src,ctx);}catch(e){err=e;}
 (listeners.load||[]).forEach(f=>f({type:'load'}));ctx.document.readyState='complete';
 const btn=t=>panel.find(b=>b.textContent===t);
 return{ctx,err,P62:W.__STORYWORLD_PROGRESSION_R62__,api:W.__STORYWORLD_SKILL_GROWTH_R663__,btn,touchQ,styles,setPanel(){panel=PANEL.map(t=>({textContent:t,classList:mkCl(),offsetWidth:1,getAttribute:()=>null}));},hud(){ctx.tick(1/60);ctx.updateHUD();}};}
const hid=b=>!!b&&b.classList.contains('r663hide');
const A=mk();ok(!A.err&&!!A.api,'오버레이 오류 없이 올라옴'+(A.err?' ('+A.err.message+')':''));
if(A.api){A.hud();
 ok(['고유 기술','월섬 회천','백은 유영보','EGO 환수검'].every(t=>hid(A.btn(t))),'새 게임: 폰 패널의 안 배운 고유 기술·W·E·R 단추 숨김');
 ok(['기본 공격','회피','공명','EGO','기본 실검무'].every(t=>!hid(A.btn(t))),'경계: 기본 공격·회피·공명·EGO·기본 실검무 단추는 그대로');
 ok(hid(A.touchQ),'회귀: R100 기술 동그라미 숨김(R1404) 유지');
 const css=A.styles.map(s=>s.textContent||'').join('');ok(/#mobileActionsR63 button\.r663hide/.test(css),'CSS: #mobileActionsR63 button.r663hide 숨김 규칙');
 A.ctx.player.points=5;const qid=(A.P62.defs.find(d=>/skillQR663/.test(d.id))||{}).id;ok(!!qid&&A.P62.purchase(qid),'Q 배우기(패시브 1점)');A.hud();
 ok(!hid(A.btn('고유 기술'))&&A.btn('고유 기술').classList.contains('r663pop'),'Q 를 배우면 패널 고유 기술 단추가 나타나며 등장 연출');
 ok(hid(A.btn('월섬 회천'))&&hid(A.btn('EGO 환수검')),'W·R 은 계속 숨김');}
const B=mk({noPanel:true});if(B.api){B.hud();B.setPanel();B.hud();ok(hid(B.btn('월섬 회천'))&&!hid(B.btn('기본 공격')),'패널이 나중에 만들어져도 다음 HUD 갱신에서 숨김');}
const C=mk({player:{level:6}});if(C.api){C.hud();ok(!hid(C.btn('고유 기술'))&&!hid(C.btn('EGO 환수검'))&&!C.btn('EGO 환수검').classList.contains('r663pop'),'이어받은 저장(Lv6)은 처음부터 보이고 연출 없음');}
console.log(bad?`R1407 FAIL ${bad}/${n}`:`R1407 CPU ${n} passed`);process.exitCode=bad?1:0;
