'use strict';
// R3951 떨어진 보상의 박자(튀어 오름 → 땅에 닿는 소리 → 스며듦), 지도 위 글씨의 글꼴, 첫 싸움 말과 단추 이름 잇기.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,900):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='drop-beat-r3951.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
ok(src.length>0,'파일이 있다');ok(src&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');ok(html.includes('<script src="./'+N+'"></script>'),'index.html 태그');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3951/r3951-cpu-check.cjs'),'CI 검사 줄');
// ── 1. 떨어지는 박자 ──
const world=(st={},extra={})=>{const X={localStorage:{getItem:k=>st[k]??null},time:10,room:{props:[],passivePointDropsR64:[]},heard:[],tick(dt){X.time+=dt;},...extra};X.sound=k=>X.heard.push([k,+X.time.toFixed(3)]);X.window=X;vm.createContext(X);if(src)vm.runInContext(src,X);return X;};
const drop=(X,at=X.time,id='a')=>{const p={passivePointDropR64:true,pointDropIdR64:id,x:3,y:4,path:'orb'};X.room.passivePointDropsR64.push({id,x:3,y:4,amount:2,createdAt:at});X.room.props.push(p);return p;};
{const X=world(),p=drop(X),up=[];for(let i=0;i<40;i++){X.tick(1/60);up.push(+p.visualLiftPx||0);}
 ok(Math.max(...up)>=12&&Math.max(...up)<=21,'튀어 오른다(엔진이 자르는 21 안)',Math.max(...up));ok(up.at(-1)===0&&!p.r3951Air,'땅에 닿으면 멈춘다',up.at(-1));ok(up.every(v=>v>=0&&Number.isFinite(v)),'땅 밑으로 꺼지지 않는다');
 const first=up.findIndex((v,i)=>i>3&&v<1.5),second=Math.max(...up.slice(first+1));ok(second>2&&second<Math.max(...up)/2,'작게 한 번 더 튄다',[first,second]);
 ok(X.heard.length===1&&X.heard[0][0]==='pickup','닿을 때 소리는 한 번',X.heard);ok(X.heard[0]&&X.heard[0][1]-10>=.4&&X.heard[0][1]-10<=.5,'소리는 닿는 순간',X.heard);ok(p.x===3&&p.y===4,'자리는 그대로');}
{const X=world(),p=drop(X,2);for(let i=0;i<40;i++)X.tick(1/60);ok(!p.visualLiftPx&&!X.heard.length,'예전에 떨어진 것(불러온 저장)은 튀지 않고 소리도 없다',X.heard);}
{const X=world(),p=drop(X,99);for(let i=0;i<40;i++)X.tick(1/60);ok(!p.visualLiftPx&&!X.heard.length,'시각이 앞선 저장도 조용하다');}
{const X=world(),p=drop(X);p.visualLiftPx=0;X.room.passivePointDropsR64[0].createdAt=undefined;X.tick(1/60);ok(!X.heard.length,'시각이 없는 구슬도 그대로');}
{const X=world();for(let i=0;i<7;i++)drop(X,X.time,'k'+i);for(let i=0;i<40;i++)X.tick(1/60);ok(X.heard.length===1,'한꺼번에 여럿이 떨어져도 소리는 한 번',X.heard);}
{const X=world();drop(X);X.tick(.1);X.room={props:[],passivePointDropsR64:[]};X.tick(1);X.room=null;X.tick(1);X.room={};X.tick(1);ok(!X.heard.length&&X.__STORYWORLD_DROP_BEAT_R3951__?.inspect().errors===0,'방이 바뀌거나 없어도 탈이 없다');}
{const X=world({'storyworld.r3951.beat':'off'}),p=drop(X);X.tick(.1);ok(!p.visualLiftPx,'끄면 예전 그대로');}
{const X=world({},{sound:undefined});X.sound=undefined;drop(X);for(let i=0;i<40;i++)X.tick(1/60);ok(X.__STORYWORLD_DROP_BEAT_R3951__?.inspect().errors===0,'소리 함수가 없어도 탈이 없다');}
// ── 2. 엔진의 줍기 ──
{const a=html.indexOf(' function collectPointDrops(){'),code=html.slice(a,html.indexOf('\n',a));const run=(age,on=true)=>{const X={time:20,POINT_PICKUP_RANGE:2,room:{passivePointDropsR64:[{id:'d',x:1,y:1,amount:3,createdAt:age===null?undefined:20-age}],passivePointClaimsR64:[],passivePointRevisionR64:0,props:[]},player:{x:1,y:1,hp:5},coopMode:()=>'off',ensurePointState(){},syncPointDrops(){},saveGame(){},withActor:(o,f)=>f(),toast(){},paid:0,__STORYWORLD_DROP_BEAT_R3951__:on?{HOLD:.85}:undefined};
  X.window=X;X.__STORYWORLD_PROGRESSION_R62__={state:()=>({}),awardPointDrop:n=>{X.paid+=n;return true;}};vm.createContext(X);vm.runInContext(code+';collectPointDrops()',X);return X;};
 ok(run(.2).paid===0&&run(.2).room.passivePointDropsR64.length===1,'떨어지는 동안은 줍지 않는다(그대로 남음)');ok(run(.8).paid===0,'닿고 한 박자 쉰다');ok(run(.9).paid===3,'그다음 줍는다');ok(run(500).paid===3,'오래된 구슬은 바로');ok(run(null).paid===3,'시각이 없는 구슬은 바로');ok(run(-5).paid===3,'시각이 앞선 저장도 바로');ok(run(.1,false).paid===3,'모듈이 없으면 예전처럼 바로');}
{const a=html.indexOf('drawProp=function(a){const result=drawPropPointBase'),code=html.slice(a,html.indexOf('\n',a));const draw=air=>{const t=[];const X={drawPropPointBase:()=>1,project:()=>({x:0,y:0}),zoom:1,POINT_DROP_MAX:21,ctx:{save(){},restore(){},fillText:(...v)=>t.push([v[0],X.ctx.font])}};vm.createContext(X);vm.runInContext('var drawProp;'+code+';drawProp({passivePointDropR64:true,amountR64:4,r3951Air:'+air+'})',X);return t;};
 ok(!draw(true).length,'떠 있는 동안 숫자는 안 뜬다');const t=draw(false);ok(t.length===1&&t[0][0]==='+4','닿으면 숫자가 뜬다',t);ok(/Nanum Myeongjo/.test(t[0]?.[1]),'숫자도 같은 글꼴',t);}
{const a=html.indexOf('function r71DrawPointBeacon(d,capturing){'),code=html.slice(a,html.indexOf('\n}\n',a)+2);const draw=air=>{const t=[],box=[],line=[];const c=new Proxy({commands:[],scope:(o,f)=>f()},{get:(o,k)=>k in o?o[k]:k==='strokeText'||k==='strokeRect'?undefined/* 게임의 기록기에는 이 둘이 없다 */:k==='fillText'?(...v)=>t.push([v[0],o.font]):k==='rect'?(...v)=>line.push(v):k==='fillRect'?(...v)=>box.push([...v,o.fillStyle]):()=>{},set:(o,k,v)=>(o[k]=v,true)});
  const X={r71SightPointAllowed:()=>true,project:()=>({x:50,y:50}),W:800,H:600,r71BeaconSelection:new Map(),r71VisualDiagnostics:{},zoom:1,time:1,R71_POINT_ART:'p',sprite:()=>t.push('orb'),ctx:c,room:{props:[{passivePointDropR64:true,pointDropIdR64:'d',r3951Air:air}]}};vm.createContext(X);vm.runInContext(code+';r71DrawPointBeacon({id:"d",x:1,y:1,amount:5},false);r71DrawPointBeacon({pointDropIdR64:"d",x:1,y:1,amountR64:5,r3951Air:'+air+'},false)',X);return[t,box,line];};
 ok(!draw(true)[0].length,'떠 있는 동안 표지도 안 뜬다',draw(true));const [t,box,line]=draw(false);ok(t.filter(v=>v[0]==='+5').length>=2,'닿으면 표지가 뜬다',t);ok(!line.length&&box.every(b=>+/([\d.]+)\)$/.exec(b[4])[1]<=.4),'테두리 있는 네모 배지 대신 옅은 먹 바탕(r1556 이 글자 뒤 바탕을 요구함)',[line,box]);}
// ── 3. 지도 위 글씨의 글꼴 ──
{const hits=[];for(const f of ['runtime-text/index.html',...fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')).map(f=>'client-source/'+f)])rd(path.join(R,f)).split('\n').forEach((l,i)=>{for(const m of l.matchAll(/\bc(?:tx)?\.font ?= ?([^;]*?(?:"Malgun Gothic",sans-serif|px sans-serif)['`])/g))if(!/e\.type==='text'\)\{ctx\.save\(\);ctx\.font=$/.test(l.slice(0,m.index+9)))hits.push(f+':'+(i+1)+' '+m[1].slice(0,60));});ok(!hits.length,'캔버스 글씨에 맑은 고딕·기본 고딕이 남지 않는다',hits);}
{const small=[];html.split('\n').forEach((l,i)=>{for(const m of l.matchAll(/ctx?\.font='(?:\w+ )?(\d+)px "Nanum Myeongjo"/g))if(+m[1]<12)small.push(i+1);});ok(!small.length,'명조는 12px 아래로 쓰지 않는다',small);}
// ── 4. 첫 싸움의 말 ──
{const s=rd(path.join(R,'client-source/first-duel-r2071.js'));ok(/b:'막기',s:'[^']*공명 방어/.test(s),'막기를 가르칠 때 단추 이름도 말한다');ok(/b:'비키기',s:m\?'[^']*회피[^']*':'[^']*블링크/.test(s),'비키기를 가르칠 때 단추 이름도 말한다(휴대폰은 회피)');
 ok(/id="blinkBtn">.*?class="label">블링크</.test(html)&&/id="guardBtn">.*?class="label">공명 방어</.test(html.replace(/id="guardBtn"[^>]*>/,'id="guardBtn">')),'단추 이름은 그대로');}
console.log((bad?'FAIL ':'PASS ')+(bad?bad+'/':'')+n);process.exit(bad?1:0);
