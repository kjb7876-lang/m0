'use strict';
// R2069 첫 지역 화면: 빌드 연결 · 목표 줄 글 · 이름 카드 순서(오프닝·창·싸움) · 때가 되면 나오는 표시 · 글꼴에 든 글자 · 끄기.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{miss,cmap}=require('../r2066/cmap.cjs');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const N='first-hud-r2069.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
// ① 연결
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');ok(t(N)>t('first-face-r2066.js')&&t('first-face-r2066.js')>0,'index.html: 첫 화면 모듈 다음');
const man=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files,A=path.join(R,'runtime-text/assets/r2069'),row=man.find(f=>f.path===N);ok(row&&row.sha256===crypto.createHash('sha256').update(src).digest('hex'),'배포 목록의 해시 일치');
const ix=JSON.parse(rd(path.join(A,'index.json'))||'{"files":[]}');ok(ix.files.length===4&&ix.files.every(f=>sha(path.join(A,f.file))===f.sha256&&man.some(m=>m.path==='assets/r2069/'+f.file&&m.sha256===f.sha256)),'글꼴 네 장이 출처표·배포 목록과 같음',ix.files.map(f=>f.file));
ok(fs.existsSync(path.join(A,'OFL.txt'))&&ix.files.reduce((a,f)=>a+f.bytes,0)<800000,'글꼴 사용 허락 글이 함께 있고 합쳐 800KB 아래');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r2069/r2069-cpu-check.cjs'),'pages.yml CPU 검사 줄');
// ② 목표 줄: index.html 의 식을 그대로 돌려 본다
const ex=/\$\('questInlineSummary'\)\.textContent = (conciseGoal \+ [^;]+);/.exec(html),line=(conciseGoal,destination)=>ex?vm.runInNewContext(ex[1],{conciseGoal,destination}):null;
ok(line('침식체 0 / 3 · 봉인을 풀어 주세요.','현재 지역 · 악마화 나무의 정원')==='침식체 0 / 3 · 봉인을 풀어 주세요.','지금 지역이 목적지면 목표만',line('a','현재 지역 · b'));
ok(line('다음 기억은 거미동굴입니다. 열린 길로 이동하세요.','거미동굴')==='다음 기억은 거미동굴입니다. 열린 길로 이동하세요.','목표 글에 이미 있는 이름은 되풀이하지 않음(R899 가 이 글을 지우는 규칙도 그대로 맞음)');
ok(line('열린 길을 지나 이동하세요.','거미동굴')==='열린 길을 지나 이동하세요. · 가는 곳 거미동굴','다른 목적지는 말로 붙임',line('열린 길을 지나 이동하세요.','거미동굴'));ok(line('','')==='','빈 글도 안전');
{const h=rd(path.join(R,'client-source/first-hud-r2069.js'));ok(/guideR101','font-size:0!important/.test(h)&&/guideR101::after','content:"길잡이 켜기"/.test(h)&&/guideOn \.guideR101::after','content:"길잡이 켜짐"/.test(h),'나침반에 보이는 글에 마우스로는 못 하는 말(탭)이 없음');}
ok(require('crypto').createHash('sha256').update(rd(path.join(R,'client-source/polish-r101.js'))).digest('hex')==='1308d97a3ab3926a1e5a562e35b79c65747dd4b2a7ad9579dc268c3c53eccf4e','polish-r101.js 는 SW-0027 검사가 묶어 둔 바이트 그대로');
// ③ 이름 카드: 가짜 화면에서 순서대로
function world(o={}){const C=()=>{const s=new Set();return {contains:c=>s.has(c),toggle(c,v){v===undefined&&(v=!s.has(c));v?s.add(c):s.delete(c);return v;},add:c=>s.add(c),remove:c=>s.delete(c),s};};
 const el=(id,text='')=>({id,nodeType:1,tagName:'DIV',classList:C(),dataset:{},style:{setProperty(){}},kids:[],get childNodes(){return this.kids;},get firstChild(){return this.kids[0]||null;},_t:text,get textContent(){return this.kids.length?this.kids.map(k=>k.nodeType===3?k.data:k.textContent).join(''):this._t;},set textContent(v){this.kids=[];this._t=v;if(this.id==='banner')this.kids=[txt(this,v)];},
  appendChild(c){c.parent=this;if(this._t&&!this.kids.length)this.kids=[txt(this,this._t)];this.kids.push(c);return c;},insertBefore(c,b){c.parent=this;const i=this.kids.indexOf(b);this.kids.splice(i<0?0:i,0,c);},querySelector(q){return this.kids.find(k=>k.nodeType===1&&(q.includes('small')?k.tagName==='SMALL':q.includes('x-nm')&&/x-nm/.test(k.className||'')))||null;},getBoundingClientRect:()=>({bottom:720})});
 const txt=(p,d)=>({nodeType:3,data:d,remove(){p.kids.splice(p.kids.indexOf(this),1);}});
 const E={banner:el('banner'),upgradeBtn:el('u','패시브 강화 · 0'),awakeText:el('a','EGO 준비'),hpBandR1440:el('h','받는 피해'),regionName:el('r','거미동굴'),stage:el('stage')},body=el('body'),root=el('root'),video={on:false},raf=[],iv=[];let now=0;
 const D={documentElement:root,body,head:{appendChild(){}},getElementById:i=>E[i]||null,createElement:g=>{const e=el('');e.tagName=g.toUpperCase();return e;},querySelector:q=>q.includes('#r309v')&&video.on?{}:q.includes('r2066fade')&&video.fade?{}:null,querySelectorAll:()=>[]};
 const st=o.store||{},X={document:D,innerHeight:720,performance:{now:()=>now},localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=v;},removeItem(k){delete st[k];}},requestAnimationFrame:f=>raf.push(f),setInterval:f=>iv.push(f),setTimeout(){},room:{id:'dist00',engaged:false},zone:'dist00',loading:false,modal:false,storyScene:null,player:{hp:777},maxHP:()=>777};
 X.window=X;vm.createContext(X);vm.runInContext("function banner(){const b=document.getElementById('banner');b.textContent=globalThis.nm||'악마화 나무의 정원';const s=document.createElement('small');s.textContent='제1부 — 마지막 수호자 EGO';b.appendChild(s);}",X);vm.runInContext(src,X);
 const run=(ms,dt=16)=>{for(let e=now+ms;now<e;){now+=dt;for(const f of raf.splice(0))f(now);if(Math.floor(now/200)!==Math.floor((now-dt)/200))for(const f of iv)f();}};
 return {X,E,body,root,video,run,on:()=>E.banner.classList.contains('x-on'),foot:()=>!body.classList.contains('x2069card'),api:X.__STORYWORLD_FIRST_HUD_R2069__,st};}
{const w=world();w.X.banner();w.run(50);ok(w.on()&&!w.foot(),'지역에 들어서면 카드가 켜지고 아래 띠가 물러남');ok(w.E.banner.querySelector('x-nm').textContent==='악마화 나무의 정원'&&/제1부 마지막 수호자 EGO/.test(w.E.banner.textContent),'이름과 부 이름(줄표 없이)',w.E.banner.textContent);
 w.run(1500);ok(w.on(),'1.5초에는 아직 보임');w.run(1500);ok(!w.on()&&w.foot(),'3초 안에 지고 아래 띠가 돌아옴');ok(w.api.inspect().stats.errors===0,'오류 없음',w.api.inspect());}
{const w=world();w.video.on=true;w.X.banner();w.run(8000);ok(!w.on()&&w.foot(),'오프닝이 떠 있는 동안 기다림');w.video.on=false;w.run(50);ok(w.on(),'오프닝이 닫히면 뜸');}
{const w=world();w.X.banner();w.run(300);w.video.on=true;w.run(50);ok(!w.on()&&w.foot(),'뜬 지 얼마 안 돼 오프닝이 덮으면 물러남');w.video.on=false;w.run(50);ok(w.on(),'오프닝 뒤에 다시 뜸');}
{const w=world();w.video.on=true;w.X.banner();w.run(26000);w.video.on=false;w.run(100);ok(!w.on(),'25초 넘게 기다렸으면 뒤늦게 뜨지 않음');}
{const w=world();w.X.modal=true;w.X.banner();w.run(500);w.X.room={id:'dist01',engaged:false};w.X.modal=false;w.run(100);ok(!w.on(),'기다리는 사이 다른 지역으로 갔으면 옛 이름을 띄우지 않음');}
{const w=world();w.X.banner();w.run(100);w.X.room.engaged=true;w.run(50);ok(w.on()&&w.foot(),'카드가 떠 있어도 싸움이 붙으면 아래 띠는 바로 돌아옴');}
{const w=world(),b=w.X.document.body.classList;Object.assign(w.X.player,{x:0,y:0});w.X.room.enemies=[{hp:9,x:7.7,y:0,spawnState:'active'}];b.add('r420-combat');w.X.banner();w.run(100);ok(w.on()&&!w.foot(),'7.7칸 앞에 서 있기만 한 첫 상대는 싸움으로 치지 않음(R420 은 8.5칸부터 전투로 봄)');
 w.X.room.enemies[0].x=5;w.run(50);ok(w.foot(),'다가서면(6칸 안) 싸움으로 보고 아래 띠가 돌아옴');}
{const w=world();w.X.room.engaged=true;w.X.banner();w.run(100);ok(w.foot(),'싸우는 중에 뜨는 카드는 아래 띠를 숨기지 않음');}
{const w=world();w.X.banner();w.run(4000,1000);ok(w.on(),'장면이 1초에 한 장으로 끊겨도 이름이 바로 사라지지 않음');w.run(9000,1000);ok(!w.on(),'그래도 10초 넘게 남지는 않음');}
{const w=world();w.video.fade=true;w.X.banner();w.run(12000);ok(w.on()&&w.E.banner.classList.contains('x-now'),'불러오는 그림이 걷히는 동안에는 시간이 가지 않음(바로 켜짐)');w.video.fade=false;w.run(3000);ok(!w.on(),'다 걷힌 뒤부터 세어 짐');}
{const w=world();w.X.nm='鬼의 뷁';w.X.banner();w.run(50);ok(w.on()&&w.E.banner.querySelector('x-nm').classList.contains('x-plain'),'붓글씨 글꼴에 없는 글자가 있으면 이름 전체를 명조로');w.X.nm='';w.run(4000);}
// ④ 때가 되면 나오는 표시
{const w=world(),off=i=>w.E[i].classList.contains('x2069off');w.run(400);ok(off('upgradeBtn')&&off('awakeText')&&off('hpBandR1440'),'아무 일도 없으면 셋 다 물러나 있음');
 w.E.upgradeBtn.textContent='패시브 강화 · 10';w.run(400);ok(!off('upgradeBtn'),"점수 10점('0'으로 끝나도)이면 나옴");w.E.awakeText.textContent='EGO 0 / 7';w.run(400);ok(!off('awakeText'),'사몽의 EGO 횟수는 보임');
 w.X.player.hp=700;w.run(400);ok(!off('hpBandR1440'),'맞으면 배수가 나옴');w.X.player.hp=777;w.run(2000);ok(!off('hpBandR1440'),'다 나아도 4초는 남음');w.run(4000);ok(off('hpBandR1440'),'그 뒤 물러남');w.X.room.engaged=true;w.run(400);ok(!off('hpBandR1440'),'싸우는 중에는 가득 차 있어도 보임');}
// ⑤ 끄기
{const w=world({store:{'storyworld.r2069.hud':'off'}});w.X.banner();w.run(300);ok(!w.on()&&!w.root.classList.contains('r2069')&&!w.E.upgradeBtn.classList.contains('x2069off'),'끄면 아무것도 하지 않음');w.api.set(true);w.X.banner();w.run(300);ok(w.on()&&w.root.classList.contains('r2069')&&!('storyworld.r2069.hud' in w.st),'다시 켜면 바로 돌아옴');}
// ⑥ 글꼴
const lit=/\/\*INK\*\/('(?:[^'\\]|\\.)*')\/\*END\*\//.exec(src),G=lit?vm.runInNewContext(lit[1]):'',ink=cmap(path.join(R,'runtime-text/assets/r2066/ink.woff2'));ok(G.length>300&&[...G].every(c=>ink.has(c.codePointAt(0))||!c.trim())&&[...ink].filter(c=>c>32).every(c=>G.includes(String.fromCodePoint(c))),'코드에 적힌 붓글씨 글자 목록 = 글꼴에 든 글자',G.length);
const names=[].concat(...JSON.parse(rd(path.join(R,'qa/r2066/region-names.json'))).map(x=>x[0]),JSON.parse(rd(path.join(__dirname,'samong-names.json'))));ok(names.length>150&&!miss(path.join(R,'runtime-text/assets/r2066/ink.woff2'),names.join('')),'본편·사몽의 모든 지역 이름이 붓글씨로 나옴',miss(path.join(R,'runtime-text/assets/r2066/ink.woff2'),names.join('')));
const canon=rd(path.join(R,'client-source/story-canon-r106-data.js'));for(const w of [400,700]){const m=miss(path.join(A,`myeongjo-${w}.woff2`),(canon.match(/[가-힣]/g)||[]).join(''))+miss(path.join(A,`hanja-${w}.woff2`),(canon.match(/[一-鿿]/g)||[]).join(''));ok(!m,`서사 정본의 모든 한글·한자가 명조 ${w} 에 있음`,m);}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
