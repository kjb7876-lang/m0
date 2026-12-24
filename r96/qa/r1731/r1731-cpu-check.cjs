// R1731 설정 '적 방향 안내'가 창을 새로 연 뒤 새 게임에서도 남는다 — CPU 검사(화면 검증 아님)
//  다른 켬/끔은 기기 설정(R501)으로 기억하는데 이것만 세이브 안에만 있어, 끄고 새로 열어 새 게임을 하면 다시 켜졌다(설정 창 켬/끔 164개를 뒤집고 새로 연 실측에서 이것 하나).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),R=path.join(__dirname,'..','..'),F='access-r420.js',KEY='storyworld.r501.settings';
const src=fs.readFileSync(path.join(R,'client-source',F),'utf8'),run=fs.readFileSync(path.join(R,'runtime-text',F),'utf8'),html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c?'':' '+JSON.stringify(d)));};
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
ok('배포 사본·목록 해시가 원본과 같다',src===run&&man.get(F)===crypto.createHash('sha256').update(run).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1731/r1731-cpu-check.cjs'));
const block=src.slice(src.indexOf('/* R501-SETTINGS-START */'),src.indexOf('/* R501-SETTINGS-END */'));
// 진짜 엔진의 저장 복원 줄(R51): 기억한 값이 세이브 값 위에 얹혀야 한다
const line=html.split('\n').find(l=>l.includes('settings.enemyDirection51=raw?.settings?.enemyDirection51!==false'));ok('엔진 복원 줄을 찾았다',!!line);
function boot(stored,live={}){const store={};if(stored)store[KEY]=JSON.stringify(stored);const ears={},c=vm.createContext({console,Math,JSON,Object,Array,Number,String,Error,Promise,setTimeout:f=>f(),window:{},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},document:{addEventListener:(t,f)=>(ears[t]??=[]).push(f)},settings:{sound:true,...live},restoreSave:async()=>true});
 vm.runInContext(line+'\n'+block,c);const box={id:'enemyDirectionR51',dataset:{},closest:s=>/#panel/.test(s)?{}:null};
 return{c,store,saved:()=>JSON.parse(store[KEY]||'{}'),user:(v,el=box)=>{c.settings.enemyDirection51=v;for(const f of ears.change||[])f({type:'change',target:el});}};}
(async()=>{
 {const t=boot();t.user(false);ok('끄면 기기 설정에 남는다',t.saved().enemyDirection51===false,t.saved());ok('다른 항목은 함께 적지 않는다',Object.keys(t.saved()).join()==='enemyDirection51',t.saved());t.user(true);ok('다시 켜면 켬으로 남는다',t.saved().enemyDirection51===true,t.saved());}
 ok('새로 연 창(새 게임)에서 꺼진 채로 시작',boot({enemyDirection51:false}).c.settings.enemyDirection51===false);
 {const t=boot({enemyDirection51:false});await t.c.restoreSave({settings:{enemyDirection51:true}});ok('이어하기 때도 기억한 선택이 이긴다',t.c.settings.enemyDirection51===false);}
 {const t=boot();await t.c.restoreSave({settings:{enemyDirection51:false}});ok('회귀: 한 번도 고르지 않았으면 세이브 값(끔)을 쓴다',t.c.settings.enemyDirection51===false);await t.c.restoreSave({settings:{}});ok('회귀: 세이브에도 없으면 켬',t.c.settings.enemyDirection51===true);}
 ok('경계: 켬/끔이 아닌 값은 버린다',!('enemyDirection51' in boot({enemyDirection51:'no'}).c.settings));
 {const t=boot();t.user(false,{id:'enemyDirectionR51',dataset:{},closest:()=>null});ok('경계: 설정 창 밖의 바뀜은 적지 않는다',!('enemyDirection51' in t.saved()));t.user(false,{id:'other',dataset:{},closest:()=>({})});ok('경계: 다른 체크 상자는 적지 않는다',!('enemyDirection51' in t.saved()));}
 console.log(`R1731 ${n-bad}/${n}`);process.exit(bad?1:0);})();
