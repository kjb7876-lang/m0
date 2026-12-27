// R3273 심사 권고 모음 — CPU 검사(화면 검증 아님)
//  ① 페르소나 적중 초승달은 휘두른 날이 닿을 때쯤(거리에 따라 .03~.06초 뒤) 보인다. 피해 시각·다른 영웅은 그대로.
//  ② 몹 독 웅덩이의 김은 땅 주인으로 그려 3D 영웅 다리 뒤에 깔리고, 폭발 시트를 못 받았을 때 연보라 원 도형이 나오지 않는다.
//  ③ 새 시트 셋의 흠(sheet-check.py)
const {world,FILES,R}=require('../r1559/world.cjs'),fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{spawnSync}=require('child_process');
const ALL=[...new Set([...FILES,'hero-hit-r2400.js','persona-basic-r3270.js'])];
const out=[],ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.message||e).slice(0,200);}out.push(p);console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+(d||'').slice(0,320)));};
const W=(form,o={})=>{const calls=[],x=world({files:ALL,calls,hero:'lauren',...o});x.w.__STORYWORLD_PERSONA_HERO_R1113__={formActive:()=>form};x.H=x.w.__STORYWORLD_HERO_HIT_R2400__;x.e=x.E.mk('a',o.ex??2,o.ey??0);x.calls=calls;x.run(.05);return x;};
const shot=(x,re)=>{x.calls.length=0;x.E.draw();return x.calls.filter(c=>re.test(c.path));},HIT=/hit-persona/;
const lag=(form,d,own,re)=>{const x=W(form,{ex:d,ey:0});if(!x.H.hit(x.e,{own,heavy:false,dx:1,dy:0}))return 'hit 거절';for(let i=0;i<=40;i++){if(shot(x,re).length)return i*.005;x.E.tick(.005);}return 'none';};
ok('페르소나 적중 그림: 코앞은 .03초쯤, 사거리 끝은 .06초쯤 뒤에 보인다',()=>{const a=lag(true,.4,true,HIT),b=lag(true,3.1,true,HIT);return a>=.025&&a<=.045&&b>=.05&&b<=.066&&b>a||[a,b];});
ok('아주 멀어도 .06초를 넘지 않는다',()=>{const a=lag(true,9,true,HIT);return a>=.05&&a<=.066||a;});
ok('라우렌 본인은 예전처럼 바로 보인다',()=>{const a=lag(false,3.1,true,/hit-lauren/);return a===0||a;});
ok('소환수가 때린 몫(own=false)은 바로 보인다',()=>{const a=lag(true,3.1,false,HIT);return a===0||a;});
ok('R3270 초승달을 끄면 늦추지 않는다',()=>{const x=W(true,{ex:3,store:{'storyworld.r3270.personaBasic':'off'}});x.H.hit(x.e,{own:true,heavy:false,dx:1,dy:0});return shot(x,HIT).length===1;});
ok('늦춰도 열두 칸을 0번부터 끝까지 다 쓰고, 끝나면 사라진다',()=>{const x=W(true,{ex:3});x.H.hit(x.e,{own:true,heavy:false,dx:1,dy:0});const f=[];for(let i=0;i<70;i++){const c=shot(x,HIT)[0];if(c)f.push(c.r[0]/192+c.r[1]/192*6);x.run(.01);}const u=[...new Set(f)];return u.length===12&&u[0]===0&&u.at(-1)===11&&shot(x,HIT).length===0||u;});
ok('연타(.05초 간격 셋)는 예전처럼 한 장이고, 늦춤 때문에 계속 처음으로 돌아가지 않는다',()=>{const x=W(true,{ex:3});let m=0;for(let i=0;i<3;i++){x.H.hit(x.e,{own:true,heavy:false,dx:1,dy:0});x.run(.05);m=Math.max(m,shot(x,HIT).length);}const c=shot(x,HIT)[0];return m===1&&x.H.inspect().stats.spawned===1&&!!c&&c.r[0]/192+c.r[1]/192*6>=2||[m,x.H.inspect().stats,c?.r];});
ok('피해·체력·공격 대기는 늦춤과 상관없다(이 파일 묶음이 있으나 없으나 같다)',()=>{const run=f=>{const x=world({files:f,calls:[],hero:'lauren'});x.w.__STORYWORLD_PERSONA_HERO_R1113__={formActive:()=>true};const e=x.E.mk('a',2,0);x.run(.05);for(let i=0;i<240;i++){x.E.attack();x.run(1/60);}return JSON.stringify(x.E.log)+e.hp+x.E.player.attackCD.toFixed(6);};return run(ALL)===run(ALL.filter(f=>!/hero-hit-r2400/.test(f)));});
// ② R1210
const rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=rd('client-source/dys-ranged-r1210.js');
function dys({miss=null}={}){let own=null,alpha=1,st=[],fill='';const calls=[],shapes=[],asked=[];
 const ctx={filter:'none',globalCompositeOperation:'source-over',get globalAlpha(){return alpha;},set globalAlpha(v){alpha=v;},set fillStyle(v){fill=v;},save(){st.push(alpha);},restore(){alpha=st.pop()??1;},translate(){},rotate(){},scale(){},setLineDash(){},drawImage(im,...a){calls.push({p:im.path,a:alpha,own,args:a});},commands:[],scope:(o,f)=>{const b=own;own=o;try{return f();}finally{own=b;}}};
 ctx.stroke=()=>shapes.push({k:'stroke',own});ctx.fill=()=>shapes.push({k:'fill',own,fill});for(const k of ['beginPath','moveTo','lineTo','ellipse','arc','closePath','fillRect','strokeRect'])ctx[k]=()=>{};
 const c={console,Math,Object,Map,Set,WeakMap,WeakSet,JSON,Number,String,Array,Date,performance:{now:()=>0},ctx,time:10,zoom:1,W:1280,H:720,TILE:32,settings:{},started:true,loading:false,player:{x:5,y:5,hp:100,maxHp:100},room:{id:'q',enemies:[]},effects:[],projectiles:[],actorHeight:()=>60,project:(x,y)=>({x:(x-y)*32+640,y:(x+y)*16+200}),localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete',addEventListener(){},querySelector:()=>null,getElementById:()=>null},addEventListener(){},addImage:p=>asked.push(p),readyImage:p=>miss?.test(p)?null:{image:{path:p,width:2048,height:256,naturalWidth:2048,naturalHeight:256}},drawEffect(){},hurt(){},tick(){},draw(){},blocked:()=>false,setInterval(){},setTimeout(){}};c.window=c;c.globalThis=c;vm.createContext(c);vm.runInContext(src,c);
 return {c,calls,shapes,asked,A:c.__STORYWORLD_DYS_RANGED_R1210__};}
const at=(kind,age,o)=>{const w=dys(o);w.A.demo(kind,3,1,null);w.c.time=10+age;w.c.tick(0);const f=w.c.effects.find(e=>e.type==='r1210-fx');w.shapes.length=w.calls.length=0;if(f)w.c.drawEffect(f);return w;};
ok('독 웅덩이의 김은 땅 주인으로(3D 다리 뒤), 짙기 .7 까지',()=>{const g=at('radiation',1.2).calls.filter(q=>/toxic-mist/.test(q.p));return g.length>0&&g.every(q=>q.own?.groundAligned===true&&q.a<=.7+1e-9&&q.a>.3)||g;});
ok('날아가는 동안의 김은 공중 그림 그대로(땅 주인이 아님)',()=>{const g=at('radiation',.3).calls.filter(q=>/toxic-mist/.test(q.p));return g.length>0&&g.every(q=>!q.own?.groundAligned)||g;});
ok('폭발 시트를 못 받았을 때 연보라 원 도형을 그리지 않는다(먹 튐은 그대로, 시트는 다시 부른다)',()=>{const w=at('bomb',.9,{miss:/bomb-blast/});return !w.shapes.some(s=>s.k==='fill')&&w.calls.some(q=>/ink-dispersal/.test(q.p))&&w.asked.some(p=>/bomb-blast/.test(p))||[w.shapes,w.calls.map(q=>q.p),w.asked];});
ok('폭발 시트가 있으면 예전과 같은 한 장',()=>{const g=at('bomb',.9).calls.filter(q=>/bomb-blast/.test(q.p));return g.length===1||g.length;});
ok('시트가 하나도 없어도 오류가 없다',()=>['bomb','radiation'].every(k=>{const i=at(k,.9,{miss:/./}).A.inspect();return !i.lastError||i.lastError;}));
// ③·연결
ok('새 시트 셋의 흠이 없다(sheet-check.py)',()=>{const r=spawnSync('python3',[path.join(__dirname,'sheet-check.py')],{encoding:'utf8'});return r.status===0||(r.stdout+r.stderr).split('\n').filter(l=>/FAIL|Error/.test(l)).join(' ').slice(0,300);});
ok('연결: 원본=배포 사본=목록, CI',()=>{const m=new Map(JSON.parse(rd('runtime-manifest.json')).files.map(f=>[f.path,f.sha256])),b=[],sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');for(const s of ['hero-hit-r2400.js','dys-ranged-r1210.js'])if(rd('client-source/'+s)!==rd('runtime-text/'+s))b.push('사본 '+s);for(const s of ['hero-hit-r2400.js','dys-ranged-r1210.js','assets/r3272/rose-pillar.webp','assets/r3272/seoha-r.webp','assets/r3272/lauren-q.webp'])if(m.get(s)!==sha(path.join(R,'runtime-text',s)))b.push(s);if(!fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r3273-cpu-check'))b.push('CI');return !b.length||b;});
const n=out.filter(Boolean).length;console.log(`R3273 CPU ${n}/${out.length}`);process.exit(n===out.length?0:1);
