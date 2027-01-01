#!/usr/bin/env node
'use strict';
// R4075 싸움 중에 되풀이하던 불필요한 계산 덜기 — 답은 옛 방식과 완전히 같아야 한다(파일에서 그 부분을 꺼내 옛 식과 견준다).
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(R,f),'utf8'),src=f=>read('client-source/'+f),html=read('runtime-text/index.html');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}},J=v=>JSON.stringify(v),part=(name,f)=>{try{f();}catch(e){ok(false,name+' '+String(e.message||e).slice(0,160));}};
const piece=(text,name)=>{const a=text.indexOf('/* R4075:'+name+' */'),b=text.indexOf('/* R4075-end */',a);if(a<0||b<0)throw Error('표시 없음 '+name);return text.slice(a,b);};
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
const old=x=>JSON.parse(JSON.stringify(x));

part('① 상태 베끼기',()=>{const f=vm.runInNewContext('(()=>{'+piece(src('world-combat-r78.js'),'copy')+';return light;})()');
 const cases=[{version:1,phase:'route',route:null,rallied:[],doorStoryDone:false,exitStoryDone:false},{phase:'boss',rallied:['a','b'],deep:{x:[1,{y:2}],z:undefined}},{a:NaN,b:Infinity,c:-0,d:undefined,e:()=>1,f:[undefined,NaN,()=>1]},{t:new Date(5),q:'글자',e:''},{o:{},l:[]}];
 for(const c of cases)ok(J(f(c))===J(old(c)),'① JSON 베끼기와 같은 답 '+J(c));
 const s=cases[1],c=f(s);c.rallied.push('z');c.deep.x[1].y=9;ok(s.rallied.length===2&&s.deep.x[1].y===2,'① 받은 쪽이 고쳐도 원본은 그대로');
 ok(Object.is(f({c:-0}).c,0),'① -0 은 0');
 ok(/state:r=>state\(r\)\?light\(state\(r\)\):null/.test(src('world-combat-r78.js')),'① 상태를 내주는 곳이 새 베끼기를 쓴다');});

part('② 병원 점검 함수',()=>{const t=src('hospital-maze-progression.js'),m=/inspect:([^\n]*?finalBossId:FINAL_ID\}\))/.exec(t);if(!m)throw Error('inspect 없음');
 const mk=(st)=>{let asked=0;const enemies=[{id:'a',hp:5,maxHp:9,x:1,y:2},{id:'b',hp:7,maxHp:9,boss:true,spawnState:'active'}],room={get enemies(){asked++;return enemies;}};
  const c={room,state:()=>st,copy:old,ordinary:e=>!e.boss,events:[{kind:'x',at:1}],FINAL_ID:'f'};return{f:vm.runInNewContext('('+m[1]+')',c),asked:()=>asked,c};};
 const want=(c,st)=>({state:st?old(st):null,ordinary:c.room.enemies.filter(c.ordinary).map(e=>({id:e.id,elite:e.mazeEliteR2===true,route:e.mazeRouteR1,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp})),bosses:c.room.enemies.filter(e=>e.boss||e.midboss).map(e=>({id:e.id,hp:e.hp,maxHp:e.maxHp,spawnState:e.spawnState})),events:[...c.events],browserVerified:false,GPUVerified:false,finalBossId:'f'});
 for(const st of [null,{phase:'route',rallied:['q']}]){const k=mk(st),i=k.f();const ph=i.state?.phase;ok(k.asked()===0,'② 단계만 물으면 몹을 훑지 않는다');ok(ph===st?.phase,'② 단계 답');ok(J(k.f())===J(want(k.c,st)),'② 다 물으면 옛 답과 같다');}});

part('④ Map 을 가로채지 않기',()=>{const t=src('combat-r137.js');ok(!/Map\.prototype\.set\s*=/.test(t),'④ 온 게임의 Map.set 을 바꿔치지 않는다');
 const c=vm.runInNewContext('(()=>{const F=()=>fields,solo=()=>alone;let fields=null,alone=true;'+piece(t,'burn')+';return{clear:burnClear,set:(f,a)=>{fields=f;alone=a;},has:burnMap};})()');
 const m=new Map();c.set({defs:{},statusesR4075:()=>m},true);ok(c.clear()===0,'④ 상태가 없으면 지운 것 없음');m.set('burn',{key:'burn'});ok(c.clear()===1&&m.size===0,'④ 상태가 있으면 지운다');
 m.set('burn',{});c.set({defs:{},statusesR4075:()=>m},false);ok(c.clear()===0&&m.size===1,'④ 함께 하기 모드에서는 건드리지 않는다');c.set(null,true);ok(c.clear()===0,'④ 상태 창구가 없어도 탈 없음');c.set({defs:{}},true);ok(c.clear()===0,'④ 옛 창구여도 탈 없음');
 ok(/__STORYWORLD_FIELDS_R61__=Object\.freeze\(\{[^\n]*statusesR4075:\(\)=>statuses/.test(html),'④ R61 이 상태 창구를 내준다');});

part('⑤ 문 검사 차례',()=>{const run=(line,extra)=>{const c={calls:0,...extra};vm.createContext(c);vm.runInContext(line,c);return c;};
 // R74 일반 문
 const m=/const blockedBase=blocked;blocked=function\(x,y,r=\.27,where=room\)\{if\(solo\(\)&&doors\(where\)[^\n]*/.exec(html);if(!m)throw Error('R74 문 없음');
 const D=[];for(let i=0;i<9;i++)D.push({id:'door-'+i,x:rnd()*12,y:rnd()*12,width:1+rnd()*2,depth:.4+rnd()*2});const open=new Set(['door-1','door-4']);
 const c=run(m[0],{room:{},solo:()=>true,doors:()=>D,isOpen(r,d){c0.n++;return open.has(d.id);},box:(d,x,y,r=0)=>Math.abs(d.x-x)<d.width/2+r&&Math.abs(d.y-y)<d.depth/2+r,blocked:()=>false}),c0=c;c.n=0;let same=true,asks=0;
 for(let i=0;i<4000;i++){const x=rnd()*13-.5,y=rnd()*13-.5,r=rnd()*.5;const w=D.some(d=>!open.has(d.id)&&Math.abs(d.x-x)<d.width/2+r&&Math.abs(d.y-y)<d.depth/2+r);if(c.blocked(x,y,r)!==w)same=false;asks++;}
 ok(same,'⑤ 일반 문: 4000 번 물은 답이 옛 답과 같다');ok(c.n<asks*2,'⑤ 멀리 있는 문은 열렸는지 묻지 않는다 '+c.n+'/'+asks);
 for(const [f,name] of [['world-combat-r78.js','R81'],['hospital-maze-progression.js','병원']]){const t=src(f),q=/const blockedBase=blocked;blocked=function\(x,y,r=\.27,where=room\)\{[\s\S]*?blockedBase\.apply\(this,arguments\);\s*\};/.exec(t)[0];let asked=0;const DD={'door-0':{x:3,y:3,width:2,depth:1},'door-2':{x:9,y:9,width:1,depth:3}},st={phase:'route'},fn=(id)=>{asked++;return id==='door-2'&&st.phase==='exit';};
  const k=run(q,{room:{exploration:{bossDoorId:'door-0'}},state:()=>st,controlled:()=>true,hospital:()=>true,door:id=>DD[id],phaseOpen:fn,doorPhaseOpen:fn,blocked:()=>false});let s2=true;
  for(const ph of ['route','exit']){st.phase=ph;for(let i=0;i<2000;i++){const x=rnd()*12,y=rnd()*12,r=rnd()*.5,w=Object.entries(DD).some(([id,d])=>!(id==='door-2'&&ph==='exit')&&Math.abs(x-d.x)<d.width/2+r&&Math.abs(y-d.y)<d.depth/2+r);if(k.blocked(x,y,r)!==w)s2=false;}}
  ok(s2,'⑤ '+name+' 문: 옛 답과 같다');ok(asked<2400,'⑤ '+name+' 멀리 있는 문은 단계를 묻지 않는다 '+asked);}});

part('⑥ 등불 찾기',()=>{const t=src('visual-r90-world.js'),a=t.indexOf(' const hash='),b=t.indexOf(' function family'),c0=t.indexOf(' function lightSources'),c1=t.indexOf(" const LIGHT_TOKEN");const ctx={window:{},LIGHTS_R172:4};const f=vm.runInNewContext('(()=>{const LIGHTS_R172=4;'+t.slice(a,b)+(t.includes('/* R4075:lit */')?piece(t,'lit'):'')+t.slice(c0,c1)+';return lightSources;})()',ctx);
 const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
 const want=fr=>{const found=new Map(),hero=fr.entities?.find(e=>e.hero),add=(p,path='')=>{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;const label=[p.kind,p.type,p.id,p.path,p.bodyPath,path].join(' ');if(!/portal|lamp|candle|torch|brazier|altar|shrine/i.test(label)||/extinguished/i.test(label))return;const key=p.x.toFixed(3)+':'+p.y.toFixed(3);if(found.has(key))return;found.set(key,{x:p.x,y:p.y,key,portal:/portal/i.test(label),phase:(hash(key)%6283)/1000,color:Array.isArray(p.color)?p.color:null});};
  for(const p of fr.props||[])add(p);for(const c of fr.commands||[]){const o=c.owner;if(o?.kind==='prop'||o?.kind==='portal'||/portal/i.test(o?.id||''))add(o,c.sourcePath||c.image?.src||c.image?.currentSrc||'');}
  const dist=l=>hero?Math.hypot(l.x-hero.x,l.y-hero.y):0,order=(a,b)=>(dist(a)-dist(b))||a.key.localeCompare(b.key),all=[...found.values()];return[...all.filter(l=>l.portal).sort(order).slice(0,2),...all.filter(l=>!l.portal&&dist(l)<10).sort(order)].slice(0,4);};
 const words=['lamp-1','LAMP','candle','box','extinguished-torch','portal','Portal:2','shrine',undefined,null,7,'','wall','a/torch.webp'],pick=()=>words[Math.floor(rnd()*words.length)];let same=true;
 for(let k=0;k<400;k++){const mk=()=>({x:rnd()<.05?NaN:rnd()*20,y:rnd()*20,kind:rnd()<.3?'prop':pick(),type:pick(),id:pick(),path:pick(),bodyPath:pick(),color:rnd()<.2?[1,.5,0]:null});const fr={entities:[{hero:true,x:10,y:10}],props:Array.from({length:8},mk),commands:Array.from({length:8},()=>({owner:rnd()<.1?null:mk(),sourcePath:rnd()<.5?pick():'',image:rnd()<.3?{src:pick()}:null}))};if(J(f(fr))!==J(want(fr))){same=false;break;}}
 ok(same,'⑥ 등불 400 판: 옛 답과 같다');ok(t.includes('/* R4075:lit */'),'⑥ 글자마다 한 번만 본다');});

part('⑦ 상자 찾기',()=>{const t=src('crates-r108.js'),m=/ function near\(range\)\{[^\n]*/.exec(t)[0];let asked=0;const mk=props=>vm.runInNewContext('(()=>{'+m+';return near;})()',{player:{x:5,y:5},room:{props},eligible:p=>{asked++;return p.box;},boxes:()=>props.filter(p=>{asked++;return p.box;})});
 let same=true;for(let k=0;k<300;k++){const props=Array.from({length:20},(_,i)=>({id:i,x:Math.round(rnd()*10),y:Math.round(rnd()*10),box:rnd()<.4}));let b=null,bd=2.1;for(const p of props.filter(p=>p.box)){const d=Math.hypot(p.x-5,p.y-5);if(d<=bd){bd=d;b=p;}}asked=0;if(mk(props)(2.1)!==b)same=false;}
 ok(same,'⑦ 300 판: 같은 상자를 고른다(같은 거리면 뒤의 것)');const far=Array.from({length:50},(_,i)=>({id:i,x:30+i,y:30,box:true}));asked=0;ok(mk(far)(2.1)===null&&asked===0,'⑦ 먼 물건은 상자인지 묻지 않는다');});

part('⑧ 첫 싸움 안내',()=>{const t=src('first-duel-r2071.js'),m=/const busy=[^\n]*/.exec(t)[0];const run=(ids,cls,body=[],flags={})=>{let q=0;const D={body:{classList:{contains:c=>body.includes(c)}},getElementById:id=>ids.includes(id)?{}:null,getElementsByClassName:c=>cls.includes(c)?[{}]:[],querySelector(s){q++;return s.split(',').some(x=>x[0]==='.'?cls.includes(x.slice(1)):ids.includes(x.slice(1)))?{}:null;}};
  const f=vm.runInNewContext('(()=>{'+m+';return busy;})()',{D,$:id=>D.getElementById(id),G:(f,d)=>{try{return f();}catch(_){return d;}},modal:false,loading:false,storyScene:null,...flags});return[f(),q];};
 ok(run([],[])[0]===false&&run([],[])[1]===0,'⑧ 아무것도 없으면 false, 화면을 뒤지지 않는다');for(const id of ['r309v','r309','r368v','r369v','r372v','r1138Curtain'])ok(run([id],[])[0]===true,'⑧ '+id);ok(run([],['r2066fade'])[0]===true,'⑧ r2066fade');ok(run([],[],['r376cine'])[0]===true&&run([],[],['x2069card'])[0]===true&&run([],[],[],{modal:true})[0]===true,'⑧ 그 밖의 까닭도 그대로');});

part('⑨ 새 지형 가리기',()=>{const t=src('cave-r204.js'),a=t.indexOf('const HIDE='),b=t.indexOf('\n',a),f0=t.indexOf('function hideNative'),f1=t.indexOf('function restoreNative');let tests=0;
 const run=vm.runInNewContext('(()=>{const prefs={edge:true},stats={hidden:0};'+t.slice(a,b).replace('HIDE=/','HIDE0=/').replace(/;?$/,';')+'const HIDE={test:s=>{__c.n++;return HIDE0.test(s);}};'+(t.includes('/* R4075:hide */')?piece(t,'hide'):'')+t.slice(f0,f1)+';return{hideNative,prefs,stats,HIDE0};})()',{__c:{get n(){return tests;},set n(v){tests=v;}},WeakMap});
 const node=(name,o={})=>({name,userData:{},layers:{mask:1},children:[],...o}),root=node('root');const add=(p,c)=>{c.parent=p;p.children.push(c);return c;};root.traverse=f=>{const w=o=>{f(o);o.children.forEach(w);};w(root);};
 const wall=add(root,node('wall-1')),floor=add(root,node('floor')),hedge=add(root,node('r100-hedge-top')),sea=add(root,node('regional-backdrop:last301:a')),cave=add(root,node('r204-cave')),kid=add(cave,node('wall-kid')),own=add(root,node('wall-own',{userData:{r204:true}}));const r={spatialRoot:root,__r204:{roof:null}};
 run.hideNative(r);ok(wall.layers.mask===0&&wall.userData.r204Mask===1&&floor.layers.mask===1&&hedge.layers.mask===0&&sea.layers.mask===1&&kid.layers.mask===1&&own.layers.mask===1&&run.stats.hidden===2,'⑨ 옛 답과 같은 것만 가린다');
 const n1=tests;run.hideNative(r);ok(tests===n1,'⑨ 이미 본 것의 이름은 다시 보지 않는다 '+(tests-n1));const late=add(root,node('cap-rims'));run.hideNative(r);ok(late.layers.mask===0&&run.stats.hidden===3,'⑨ 나중에 생긴 것도 바로 가린다');
 floor.name='wall-9';run.hideNative(r);ok(floor.layers.mask===0,'⑨ 이름이 바뀌면 다시 본다');r.__r204.roof={};run.hideNative(r);ok(sea.layers.mask===0,'⑨ 바다 틈이 열리면 뒷그림도 가린다');
 wall.layers.mask=1;delete wall.userData.r204Mask;run.hideNative(r);ok(wall.layers.mask===0,'⑨ 되돌린 뒤 다시 가린다');
 run.prefs.edge=false;const h2=add(root,node('r100-hedge-top'));run.hideNative(r);ok(h2.layers.mask===1,'⑨ 가장자리 설정을 끄면 울타리 윗면은 둔다');run.prefs.edge=true;run.hideNative(r);ok(h2.layers.mask===0,'⑨ 다시 켜면 가린다');});
console.log((n-bad)+'/'+n+' 통과');process.exit(bad?1:0);
