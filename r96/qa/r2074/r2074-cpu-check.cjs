'use strict';
// R2074 들머리 글: 빌드 연결 · 막 들어선 문의 이름표·안내는 한 번 떠났다가 돌아올 때부터 · 다음 문은 그대로 · 단추에 이미 적힌 키 목록 줄은 PC 이야기에서 빼기.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const N='first-step-r2074.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');ok(t('first-hud-r2069.js')>0&&t(N)>t('first-hud-r2069.js'),'index.html: 첫 지역 화면 모듈 다음');
const row=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.find(f=>f.path===N);ok(row&&row.sha256===crypto.createHash('sha256').update(src).digest('hex'),'배포 목록의 해시 일치');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r2074/r2074-cpu-check.cjs'),'pages.yml CPU 검사 줄');
function world(o={}){const cls=()=>{const s=new Set();return {s,contains:c=>s.has(c),toggle(c,v){v?s.add(c):s.delete(c);},add:c=>s.add(c),remove:c=>s.delete(c)};},hint={textContent:'',classList:cls(),style:{}},obs=[];
 const X={hint,body:cls(),drawn:[],near:true,layer:o.layer||'STORY',room:{id:'dist01'},player:{x:10,y:10},HEROES:{},
  localStorage:{getItem:()=>o.off?'off':null},matchMedia:()=>({matches:!o.phone}),MutationObserver:function(f){this.observe=()=>obs.push(f);},
  document:{getElementById:id=>id==='hint'?hint:null,createElement:()=>({}),head:{appendChild(){}},get body(){return {classList:X.body};}},setInterval(f){X.poll=f;}};
 X.ctx={fillText(s){X.drawn.push(String(s));}};X.drawExits=function(){const f=(a,b)=>{X.ctx.fillText(a,0,0);if(b)X.ctx.fillText(b,0,0);};f('이전 시작점 · 악마화 나무의 정원',X.near&&'C · 이동');f('다음 기억 · 늪지대의 뿔악마',X.near&&'C · 이동');X.ctx.fillText('다른 글',0,0);};
 X.window=X;vm.createContext(X);vm.runInContext(src,X);X.time=0;X.draw=()=>{X.time+=.5;X.drawn.length=0;X.drawExits();return X.drawn.slice();};X.say=s=>{hint.textContent=s;for(const f of obs)f();return hint.classList.s.has('x2074off');};X.api=X.__STORYWORLD_FIRST_STEP_R2074__;return X;}
const PRE='이전 시작점 · 악마화 나무의 정원',NEXT='다음 기억 · 늪지대의 뿔악마',KEYS='방향키 이동 · A/J/1 공격 · S/2 블링크 · D/3 공명 · Q/4 고유기 · F/5 EGO · W/E/R 기술 · C 상호작용';
{const X=world();let d=X.draw();ok(!d.includes(PRE),'막 들어선 문 이름표를 띄우지 않음',d);ok(d.includes(NEXT)&&d.filter(x=>x==='C · 이동').length===1&&d.includes('다른 글'),'다음 문의 이름표와 누르기 글은 그대로',d);
 ok(X.say('포탈 앞에서 C · 이동 · 악마화 나무의 정원'),'아래 안내 줄도 되돌아가라고 하지 않음');X.player.x=13;X.draw();ok(X.api.inspect().quiet,'서너 칸 움직인 것만으로는 아직');
 X.player.x=15.2;d=X.draw();ok(d.includes(PRE)&&d.filter(x=>x==='C · 이동').length===2,'한 번 떠나면 이름표가 돌아옴',d);X.player.x=10;d=X.draw();ok(d.includes(PRE),'돌아온 사람에게는 보임');ok(!X.say('포탈 앞에서 C · 이동 · 악마화 나무의 정원'),'안내 줄도 보임');
 X.room={id:'dist02'};X.player={x:40,y:4};ok(!X.draw().includes(PRE),'다음 지역에서 다시 처음부터');ok(typeof X.ctx.fillText==='function'&&(X.ctx.fillText('이전 시작점 · x'),X.drawn.includes('이전 시작점 · x')),'문을 그릴 때 말고는 글 그리기를 건드리지 않음');ok(X.api.inspect().errors===0,'오류 없음',X.api.inspect());}
{const X=world();ok(X.say(KEYS),'PC: 단추에 적힌 키를 되풀이하는 줄은 뺌');ok(!X.say('제단에서 C · 열기'),'그 밖의 안내는 그대로');X.body.add('r600On');ok(!X.say(KEYS),'무한생존은 그대로');}
ok(!world({phone:true}).say('바닥을 탭해 이동 · 끌어서 방향 조절 · 회피 버튼으로 피하기'),'휴대폰의 조작 안내는 그대로');ok(!world({layer:'DREAM'}).say(KEYS),'사몽은 그대로');
{const X=world();X.draw();X.room={id:'dist03'};X.player={x:88,y:60};X.time-=.4;X.draw();X.player.x=85;X.time-=.3;X.draw();X.time+=1;X.draw();X.player.x=89;ok(!X.draw().includes(PRE),'들어서며 자리를 맞추는 동안의 움직임은 세지 않음',X.api.inspect());X.player.x=91;ok(X.draw().includes(PRE),'자리를 잡은 뒤부터 5칸');}
{const X=world({off:true});ok(X.draw().includes(PRE)&&!X.say(KEYS),'끄기');}
console.log(`R2074 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
