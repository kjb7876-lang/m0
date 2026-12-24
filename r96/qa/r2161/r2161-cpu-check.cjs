// R2161·R2162 CPU 검사(헤드리스, 실제 브라우저 아님 — 브라우저는 r2161-browser.mjs):
//  ① 저장 공간이 꽉 차 자동 저장이 실패하면 알려 주고, 되풀이는 뜸하게, 다시 되면 되었다고 알린다(예전엔 아무 안내가 없었다).
//  ② 브라우저가 저장소에 손대는 것을 막아 두어도 게임이 켜진다(예전엔 'ZIP 압축을 푸세요' 안내만 나왔다).
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),read=p=>fs.readFileSync(path.join(R,p),'utf8'),has=p=>fs.existsSync(path.join(R,p));
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,300));};
const SAFE='client-source/storage-safe-r2162.js',GUARD=read('client-source/save-guard-r1248.js'),html=read('runtime-text/index.html');
const B1=html.match(/<script id="hospital-b1-test-storage">([\s\S]*?)<\/script>/)[1],PRE='storyworld.hospital-three-pc.maze.v11:SV.slot-r73.';
// ── ① 자동 저장 실패 안내
function tab({slot=1}={}){const map=new Map(),st={fail:null,at:0,toasts:[]};
 class Storage{getItem(k){return map.has(k)?map.get(k):null;}setItem(k,v){if(st.fail&&st.fail(String(k)))throw Object.assign(new Error('exceeded the quota'),{name:'QuotaExceededError'});map.set(String(k),String(v));}removeItem(k){map.delete(k);}}
 const w={console,Storage,localStorage:new Storage(),SAVE:'SV',toast:m=>st.toasts.push(String(m)),performance:{now:()=>st.at},addEventListener(){},restoreSave:async()=>undefined,openPanel(){},Date};w.window=w;
 w.__STORYWORLD_SAVE_SLOTS_R73__={inspect:()=>({active:slot,busy:false}),confirm(){},summary(){return'';}};
 vm.createContext(w);vm.runInContext(B1,w);vm.runInContext(GUARD,w);
 const save=(k,v)=>{try{w.__STORYWORLD_TEST_STORAGE_B1__.store.setItem(k,v);return true;}catch(e){return e.message;}};
 return{map,st,save,auto:v=>save('SV.slot-r73.'+slot,v),w};}
{const t=tab();ok('평소 저장: 안내 없음',t.auto('a')===true&&!t.st.toasts.length,t.st.toasts);
 t.st.fail=k=>/slot-r73\.\d$/.test(k);const r=t.auto('b');ok('실패는 그대로 위로 던진다(엔진이 실패로 안다)',typeof r==='string',r);
 ok('첫 실패에 바로 알린다: 저장 안 됨 + 내보내기 방법',t.st.toasts.length===1&&/자동 저장/.test(t.st.toasts[0])&&/내보내기/.test(t.st.toasts[0]),t.st.toasts);
 ok('옛 저장은 그대로',t.map.get(PRE+1)==='a');
 for(let i=1;i<=5;i++){t.st.at=i*18000;t.auto('c'+i);}ok('18초마다 실패해도 안내는 되풀이하지 않는다',t.st.toasts.length===1,t.st.toasts.length);
 t.st.at=200000;t.auto('d');ok('3분 넘게 이어지면 다시 알린다',t.st.toasts.length===2,t.st.toasts.length);
 t.st.fail=null;ok('다시 되면 저장된다',t.auto('e')===true&&t.map.get(PRE+1)==='e');ok('다시 된다고 한 번 알린다',t.st.toasts.length===3&&/다시/.test(t.st.toasts[2]),t.st.toasts);
 t.auto('f');ok('그 뒤로는 조용하다',t.st.toasts.length===3);
 t.st.fail=()=>true;t.auto('g');ok('다시 막히면 기다리지 않고 알린다',t.st.toasts.length===4,t.st.toasts);}
{const t=tab();t.st.fail=()=>true;ok('슬롯이 아닌 설정 저장 실패는 이 안내를 띄우지 않는다',typeof t.save('prefs.x','1')==='string'&&!t.st.toasts.length,t.st.toasts);}
{const t=tab();t.auto('a');t.w.toast=()=>{throw Error('화면 없음');};t.st.fail=()=>true;const r=t.auto('b');ok('안내가 실패해도 저장 오류가 바뀌지 않는다',/quota/.test(r),r);}
{const t=tab();t.auto('a');t.map.set(PRE+1,'남의 진행');t.auto('b');ok('다른 창 충돌 안내(R1248)는 그대로, 저장 실패 안내와 겹치지 않는다',t.st.toasts.length===1&&/다른 창/.test(t.st.toasts[0]),t.st.toasts);}
// ── ② 저장소가 막힌 브라우저
const denied=()=>{throw Object.assign(new Error('Access is denied for this document.'),{name:'SecurityError'});};
function boot({local,session}){const w={console,toasts:[]};w.window=w;w.toast=m=>w.toasts.push(String(m));let at=0;w.performance={now:()=>at};w.setAt=v=>{at=v;};
 for(const [k,g] of [['localStorage',local],['sessionStorage',session]])if(g)Object.defineProperty(w,k,{configurable:true,get:g});
 vm.createContext(w);if(has(SAFE))vm.runInContext(read(SAFE),w);vm.runInContext(B1,w);return w;}
const real=(over={})=>{const m=new Map();return Object.assign({get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(String(k),String(v));},removeItem:k=>{m.delete(k);},clear:()=>m.clear(),m},over);};
const trip=w=>{try{const S=w.__STORYWORLD_TEST_STORAGE_B1__.store;S.setItem('SV.slot-r73.1',{toString:()=>'x'});const a=S.getItem('SV.slot-r73.1');S.removeItem('SV.slot-r73.1');return[a,S.getItem('SV.slot-r73.1')].join();}catch(e){return e.message;}};
{const w=boot({local:denied,session:denied});ok('막힌 브라우저: 이 창 안에서는 쓰고 읽고 지운다',trip(w)==='x,',trip(w));
 ok('sessionStorage 도 쓸 수 있다',(()=>{try{w.sessionStorage.setItem('a','1');return w.sessionStorage.getItem('a')==='1'&&w.sessionStorage.length===1&&w.sessionStorage.key(0)==='a'&&w.localStorage.getItem('a')===null;}catch(_){return false;}})());
 ok('닫으면 사라진다고 알린다(내보내기 방법과 함께), 한 번만',w.toasts.length===1&&/사라/.test(w.toasts[0])&&/내보내기/.test(w.toasts[0]),w.toasts);
 w.setAt(18000);trip(w);ok('자동 저장 때마다 알리지는 않는다',w.toasts.length===1);w.setAt(700000);trip(w);ok('10분 넘으면 다시 알린다',w.toasts.length===2,w.toasts.length);}
{const s=real(),w=boot({local:()=>s,session:()=>real()});ok('평소 브라우저: 진짜 저장소를 그대로 쓴다',w.localStorage===s&&trip(w)==='x,'&&!w.toasts.length&&s.m.size===0,[...s.m.keys()]);}
{const s=real({setItem:()=>{throw Error('QuotaExceededError');}}),w=boot({local:()=>s});ok('빈 채로 한 글자도 못 쓰는 저장소(옛 사파리 비공개 창)도 켜진다',trip(w)==='x,',trip(w));}
{const s=real();s.m.set('옛 저장','있음');s.setItem=()=>{throw Error('QuotaExceededError');};const w=boot({local:()=>s});ok('꽉 찬 저장소는 바꿔치기하지 않는다(옛 저장을 계속 읽어야 한다)',w.localStorage===s&&w.localStorage.getItem('옛 저장')==='있음');}
{const w=boot({local:()=>null,session:()=>undefined});ok('저장소가 아예 없는 환경(null)',trip(w)==='x,',trip(w));}
// ── 연결
ok('새 파일이 저장 어댑터·게임보다 먼저 실린다',html.includes('./storage-safe-r2162.js')&&html.indexOf('./storage-safe-r2162.js')<html.indexOf('hospital-b1-test-storage')&&!/defer src="\.\/storage-safe/.test(html));
for(const f of ['storage-safe-r2162.js','save-guard-r1248.js'])ok('실행본이 원본과 같은 바이트: '+f,has('client-source/'+f)&&has('runtime-text/'+f)&&read('client-source/'+f)===read('runtime-text/'+f));
ok('배포 뒤 확인 목록에 있다',fs.readFileSync(path.join(R,'..','scripts/verify-r96-public.py'),'utf8').includes('storage-safe-r2162.js'));
console.log((bad?'FAIL ':'PASS ')+(n-bad)+'/'+n);process.exit(bad?1:0);
