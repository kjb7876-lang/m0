// R1556~R1558 시각 버그 전수조사 2차 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  ① 세워진 보스 문양·꽃 이펙트(R88)의 땅 아래 절반이 바닥 판에 가려 땅 높이에서 일자로 잘리던 것
//  ③ 문설주 끝이 직각으로 선 벽을 뚫고 나와 옆방 벽에 밝은 세로줄로 보이던 것(R83)
//  ④ 벽 그림이 비워진 지역에 다시 가면 문틀이 밝은 민무늬로 남던 것, 대체색이 벽 색에 덮이던 것(R83)
//  ⑤ 밝은 벽 지역의 문틀이 화면의 벽보다 훨씬 밝던 것(R118 문틀 굽기)
//  ⑥ 영웅 앞 벽 투시 가장자리의 거친 알갱이 띠가 넓던 것(R89)
//  ② 떨어진 포인트 구슬의 +N 글자가 상자보다 아래로 내려앉던 것
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const FILES=['final42-runtime-r88.js','world-doors-r83.js','world-tiles-r118.js','world-retro-r89.js','tower-full3d-r1487.js','visual-r90.js','mob-squads-r373.js','hero-fx-r102.js','fx-alpha-rules-r1369.js','fx-whiteout-r1556.js','cut-sheets-r1556.js','lauren-gravity-r561.js','awake-warm-r1246.js','vfx-r98.js','polish-r100.js'];
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
for(const f of FILES){const s=fs.readFileSync(path.join(RT,f));ok(f+' 배포 사본·목록 해시가 원본과 같다',s.toString('utf8')===C(f)&&man.get(f)===crypto.createHash('sha256').update(s).digest('hex'));}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1556/r1556-cpu-check.cjs'));

// 게임과 같은 카메라(방위 45°, 내려보는 각 30°)
class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;}
 applyQuaternion(){const h=Math.SQRT1_2;const v=this.x===1?[h,0,-h]:[-Math.sqrt(1/8),Math.sqrt(3)/2,-Math.sqrt(1/8)];[this.x,this.y,this.z]=v;return this;}toArray(){return[this.x,this.y,this.z];}}
const T={Vector3:V},PPU=60;
const right=new V(1).applyQuaternion(),up=new V(0,1).applyQuaternion();
const seen=v=>[v.x*right.x+v.y*right.y+v.z*right.z,v.x*up.x+v.y*up.y+v.z*up.z];// 직교 투영 화면 자리
const depth=v=>v.x*Math.sqrt(3/8)+v.y*.5+v.z*Math.sqrt(3/8);// 카메라 쪽으로 얼마나 가까운가
const worldToScreen=(x,y)=>{const s=seen(new V(x,0,y));return{x:s[0]*PPU,y:-s[1]*PPU};};

// ---- ① ----
{const w={},c=vm.createContext({window:w,console,setTimeout,clearTimeout,performance:{now:()=>0},document:{baseURI:'http://x/'},URL,WeakMap,Map,Set});w.window=w;
 vm.runInContext(fs.readFileSync(path.join(RT,'dist','phase1.js'),'utf8'),c);const P=c.window.StoryPhase1.CommandScene.prototype,raw=P.worldPoint;
 vm.runInContext(C('final42-data-r88.js'),c);vm.runInContext(C('final42-runtime-r88.js'),c);
 const S={T,camera:{quaternion:{x:0,y:0,z:0,w:1}},projection:{pixelsPerUnit:PPU,tile:1,zoom:1,width:1,height:1,worldToScreen,screenToWorld:(x,y)=>({x,y})}};
 const O=(o={})=>({kind:'effect',x:10,y:10,r88Final42:true,r88Layer:'afterActor',groundAligned:false,...o}),at=worldToScreen(10,10);
 const pt=(o,dx,dy,f=P.worldPoint)=>f.call(S,[at.x+dx,at.y+dy],o),near=(a,b)=>Math.abs(a-b)<1e-9;
 const same=(a,b)=>near(a.x,b.x)&&near(a.y,b.y)&&near(a.z,b.z);
 for(const layer of['afterActor','overlay','beforeActor']){const o=O({r88Layer:layer});
  for(const dy of[1,20,60,120]){const v=pt(o,30,dy),r=pt(o,30,dy,raw);ok(`${layer}: 발밑 ${dy}px 아래 꼭짓점이 바닥 위에 있다`,v.y>0,v.y);
   ok(`${layer}: ${dy}px 화면 자리는 그대로`,near(seen(v)[0],seen(r)[0])&&near(seen(v)[1],seen(r)[1]));
   ok(`${layer}: ${dy}px 뒤로 밀리지 않는다`,depth(v)>=depth(r)-1e-9);}
  ok(`${layer}: 땅 위 꼭짓점은 한 치도 안 바뀐다(벽 가림 그대로)`,same(pt(o,-25,-80),pt(o,-25,-80,raw)));
 }
 // 사각형 전체: 네 꼭짓점이 모두 바닥 위면 안쪽 점도 모두 바닥 위다
 const q=[[-60,-60],[60,-60],[60,60],[-60,60]].map(p=>pt(O(),...p));ok('가운데가 기준점인 문양 네 꼭짓점이 모두 바닥 위',q.every(v=>v.y>0),q.map(v=>v.y));
 for(const [n,o] of[['바닥에 눕는 예고',O({r88Layer:'ground',groundAligned:true})],['다른 이펙트',O({r88Final42:false})],['몹 몸',{kind:'enemy',x:10,y:10}],['주인 없음',undefined]]){
  let a,b;try{a=pt(o,10,50);b=pt(o,10,50,raw);}catch(e){ok('회귀: '+n,false,String(e));continue;}ok('회귀: '+n+'은 그대로',same(a,b));}
}
// ---- ② ----
{const h=fs.readFileSync(path.join(RT,'index.html'),'utf8'),src=h.match(/function r71DrawPointBeacon\([\s\S]*?\n\}/)[0];
 for(const [capturing,amount] of[[true,1],[true,7],[false,3]]){let owner=null,text=null,box=null;const noop=()=>{},g=new Proxy({commands:[],scope:(o,f)=>{owner=o;f();},fillRect:(...a)=>{box=a;},fillText:(...a)=>{text=a;}},{get:(t,k)=>k in t?t[k]:noop,set:()=>true});
  vm.runInNewContext(src+';r71DrawPointBeacon({x:5,y:5,id:"a",amount:'+amount+'},'+capturing+')',{r71SightPointAllowed:()=>true,project:()=>({x:300,y:300}),W:900,H:600,zoom:1,time:0,r71BeaconSelection:new Map(),ctx:g,sprite:noop,R71_POINT_ART:'p',r71VisualDiagnostics:{},Math,Number});
  ok(`+${amount}: 글자가 상자 한가운데`,text&&box&&text[1]===box[0]+box[2]/2&&Math.abs(text[2]-(box[1]+box[3]/2))<1e-9,[text,box]);
  ok(`+${amount}: 상자만 위로 뜨지 않는다(글자 노드는 화면 자리 그대로)`,owner&&!owner.renderHeight,owner?.renderHeight);}
}
// ---- ③④ ----
{const src=C('world-doors-r83.js'),drawn=[],asked=[];let cached=null,CS=class{material(c){return{color:{hex:c.style?.fillStyle,setHex(v){this.hex=v;}},userData:{}};}applySpatialPolicy(){}};
 const g=new Proxy({scope:(o,f)=>{drawn.push(o);f();},getTransform:()=>({a:1,b:0,c:0,d:1})},{get:(t,k)=>k in t?t[k]:()=>{},set:()=>true});
 const c=vm.createContext({console,localStorage:{getItem:()=>null},ctx:g,W:4000,H:4000,TILE:34,zoom:1,project:(x,y)=>({x:2000+(x-y)*17,y:(x+y)*8.5}),player:{},solo:()=>true,
  readyImage:p=>cached===p?{image:{width:9,height:9}}:null,addImage:p=>{asked.push(p);},ensureImages:async()=>{},regionById:{},compileWorld(){},enterRegion:async()=>{},restoreSave:async()=>{},drawProp(){},
  StoryArtR74:{atlases:{props:{path:'props',cells:[]}}},Math,Number,JSON,Set,Map,WeakMap,Object,Array,Error,Promise,setTimeout,room:null,layer:'STORY',__STORYWORLD_WORLD_R74__:{isOpen:()=>false},StoryPhase1:{CommandScene:CS}});c.window=c;
 let err=null;try{vm.runInContext(src,c);}catch(e){err=String(e.stack);}const A=c.__STORYWORLD_WORLD_DOORS_R83__;ok('문 오버레이가 검사 틀에서 돈다',A&&!err,err);
 if(A){const J=.24,wall=(x,y,width,depth,height=2.85)=>({x,y,width,depth,height}),D=(o={})=>({id:'door-0',x:20,y:20,width:6,depth:.24,axis:'y',...o});
  const ends=(L,d)=>{const raw=A.geometry(d,false).parts,parts=A.trimJambs?A.trimJambs(L,d,raw):raw,l=parts.find(p=>p.id==='left-jamb'),r=parts.find(p=>p.id==='right-jamb'),k=d.axis==='x'?'y':'x';return[l.a[k],l.b[k],r.a[k],r.b[k]];};
  let e=ends({walls:[wall(23,22.5,.24,5),wall(17,22.5,.24,5)]},D());ok('직각 벽(두께 .24) 속에서 문설주가 끝난다',e[3]<23.12&&e[3]>23&&e[0]>16.88&&e[0]<17,e);ok('문 쪽 가장자리는 그대로',e[1]===17&&e[2]===23,e);
  e=ends({walls:[wall(22.5,23,5,.24)]},D({axis:'x',width:.24,depth:6}));ok('세로로 난 문도 같다',e[3]<23.12&&e[3]>23&&Math.abs(e[0]-(17-J))<1e-9,e);
  for(const [n,L] of [['옆으로 이어진 벽만 있으면',{walls:[wall(11.5,20,11,.24),wall(26.5,20,7,.24)]}],['뒤쪽에만 직각 벽이 있으면',{walls:[wall(23,17.4,.24,5)]}],['멀리 있는 벽은',{walls:[wall(25,22.5,.24,5)]}],['낮은 가구 상자는',{walls:[wall(23,22.5,.24,5,1)]}],['두꺼운 벽은',{walls:[wall(23,22.5,1,5)]}],['벽이 없으면',{}]]){e=ends(L,D());ok('회귀: '+n+' 원래 폭',Math.abs(e[3]-23-J)<1e-9&&Math.abs(e[0]-17+J)<1e-9,e);}
  const door=D(),r={id:'murder01',layer:'STORY',exploration:{worldWardR81:{},surface:{art:{path:'rock.png',wallRect:[0,0,9,9],r81Palette:{wall:0x718895}}},worldR74:{style:'x',doors:[door]},walls:[]}},prop={id:'p',r74Door:door,x:20,y:20};let e2=null;
  try{A.draw(prop,r);A.draw(prop,r);}catch(x){e2=String(x.stack);}ok('벽 그림이 비워져 있으면 다시 부른다(두 번째 방문)',asked.filter(p=>p==='rock.png').length===2,[asked,e2]);
  asked.length=0;cached='rock.png';try{A.draw(prop,r);}catch(_){}ok('회귀: 그림이 있으면 부르지 않는다',asked.length===0,asked);
  const mat=kind=>new CS().material({kind,style:{fillStyle:'#34383a'},owner:{r83WardDoor:true,r83WallTint:0x718895}}).color.hex;ok('민무늬 대체 칠은 어두운 색 그대로',mat('fill')==='#34383a',mat('fill'));ok('회귀: 벽 그림에는 지역 벽 색을 곱한다',mat('image')===0x718895);}
}
// ---- ⑤ ----
{const src=C('world-tiles-r118.js').match(/function bakeFrame\([\s\S]*?return c;\}/)[0],bake=v=>{let out=null;const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:Uint8ClampedArray.from({length:512*220*4},(_,i)=>i%4===3?255:v)}),putImageData:id=>{out=id.data;}})})};vm.runInNewContext('('+src+')',{document,Math,Object})({},'x');return out[0];};
 const v=[0,57,140,170,200,255].map(bake);ok('밝은 벽 문틀 밝기가 어두운 벽의 1.25배 안',v[3]/v[1]<=1.25&&v[4]/v[1]<=1.35,v);ok('밝은 벽일수록 밝다',v.every((x,i)=>!i||x>=v[i-1])&&v[4]>v[1],v);}
// ---- ⑥ ----
{const m=C('world-retro-r89.js').match(/keep=i==0\?smoothstep\(([\d.]+),1\.,rr\)/),a=m&&+m[1];ok('투시 가장자리 알갱이 띠가 반지름의 1/10 이하(0 은 아니다)',a&&1-Math.sqrt(a)<=.1&&a<1,a);}
// ---- ⑧ 고른 적 이름과 우두머리 금빛 이름표 ----
{const paint=C('visual-r90.js').match(/function paintTarget\(c,e\)\{[\s\S]*?\n \}/)[0],plate=C('mob-squads-r373.js').match(/(?:const PLATES[^\n]*\n)?function plate\(e\)\{[\s\S]*?ctx\.restore\(\);[^\n]*\}/)[0],api=(C('mob-squads-r373.js').match(/plates:[^\n]*/)||[''])[0];
 const run=(target,leaders,dt=0)=>{const out=[],noop=()=>{},mk=who=>new Proxy({fillText:(t,x,y)=>out.push({who,t,x,y})},{get:(o,k)=>k in o?o[k]:k==='measureText'?(t=>({width:t.length*11})):noop,set:()=>true});
  const g={project:(x,y)=>({x,y}),W:900,H:600,zoom:1,time:10,actorHeight:()=>66,SIZE:1.15,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),stats:{},ctx:mk('gold'),c:mk('white'),Math,Number,String,Map,Object};g.window=g;vm.createContext(g);
  vm.runInContext(plate+';'+paint+';window.__STORYWORLD_MOB_SQUADS_R373__={'+api.replace(/\}\);?\s*$/,'')+'};',g);for(const l of leaders){g.L=l;vm.runInContext('plate(L)',g);}g.time+=dt;g.T=target;vm.runInContext('paintTarget(c,T)',g);return out;};
 const m=(id,x,y,o={})=>({id,x,y,name:o.name||id,hp:5,maxHp:9,...o}),L=m('검은 실 우두머리',400,300,{squadLeaderR373:true}),clash=o=>o.some(a=>a.who==='white'&&o.some(b=>b.who==='gold'&&Math.abs(a.x-b.x)<(a.t.length+b.t.length)*5.5&&Math.abs(a.y-b.y)<12));
 let o=run(L,[L]);ok('고른 적이 우두머리면 이름은 한 번만(금빛)',o.length===1&&o[0].who==='gold',o);
 o=run(m('약방 아낙',380,296),[L]);ok('곁의 우두머리 이름표와 겹치지 않게 비켜 쓴다',o.length===2&&!clash(o),o);
 o=run(m('약방 아낙',380,296),[L,m('둘째 우두머리',390,280,{squadLeaderR373:true})]);ok('이름표가 둘이어도 안 겹친다',o.length===3&&!clash(o),o);
 o=run(m('먼 적',100,300),[L]);const far=o.find(q=>q.who==='white');ok('회귀: 멀리 있으면 원래 자리',far&&far.x===100&&far.y===300-66-12-5,o);
 o=run(m('약방 아낙',380,296),[L],1);ok('회귀: 지난 장면의 이름표는 피하지 않는다',o.find(q=>q.who==='white')?.y===296-66-12-5,o);
 o=run(m('보스',400,300,{boss:true}),[]);ok('회귀: 보스 이름은 여기서 쓰지 않는다',!o.length,o);
 o=run(m('끝 적',400,79),[]);ok('경계: 화면 맨 위에서도 이름이 안 나간다',o[0]?.y>=12,o);}
// ---- ⑨ 솟는 돌가시 시트가 밝게 더해져 흰 덩어리가 되던 것 ----
{const f=C('hero-fx-r102.js').match(/function patGround\([\s\S]*?\n(?=function )/)[0];
 for(const seed of [1,7,42]){const got=[],after=[],ctx={globalCompositeOperation:'lighter'};const g={ctx,window:{__STORYWORLD_PIXELFX_R163__:{has:()=>true,frameAt:(n,v,x,y,o)=>got.push({n,x,y,op:ctx.globalCompositeOperation,o})}},rnd:(a,b=0)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q);},TAU:Math.PI*2,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),smooth:u=>u,Z:()=>1,rgba:()=>'#fff',ring:()=>after.push(ctx.globalCompositeOperation),SPR:()=>null,disc(){},Math};
  vm.runInNewContext(f+';patGround(300,200,100,{a:[1,2,3],b:[4,5,6]},.45,'+seed+',12,.78)',g);
  ok('돌가시는 불투명 그림으로 그린다('+seed+')',got.length>=2&&got.every(q=>q.op==='source-over'),got.map(q=>q.op));
  ok('앞쪽(아래) 돌가시가 뒤쪽을 가린다('+seed+')',got.every((q,i)=>!i||q.y>=got[i-1].y),got.map(q=>q.y));
  ok('회귀: 뒤따르는 빛 고리는 원래 합성 그대로('+seed+')',after.length===1&&after[0]==='lighter'&&ctx.globalCompositeOperation==='lighter',after);
  ok('회귀: 돌가시 자리·크기·투명도('+seed+')',got.every(q=>q.n==='mob-stone'&&q.o.alpha===.78&&q.o.h>=70&&q.o.h<=95&&Math.abs(q.x-300)<=85&&Math.abs(q.y-200)<=43),got);}
}
// ---- ⑩ 겹친 빛이 새하얀 덩어리로 타지 않는다 ----
{let src='',err=null;try{src=C('fx-whiteout-r1556.js');}catch(e){err=String(e.message);}ok('흰 덩어리 막기 오버레이가 있다',!!src,err);
 const boot=()=>{const store={},c=vm.createContext({console,Math,Number,Map,WeakMap,Object,Array,String,Float32Array,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},document:{createElement:()=>{let px=[255,255,255,255];return{getContext:()=>({clearRect(){},drawImage:im=>{px=im.px;},getImageData:(x,y,w,h)=>({data:Uint8ClampedArray.from({length:w*h*4},(_,i)=>px[i%4])})})};}}});c.window=c;vm.runInContext(src,c);return c.__STORYWORLD_FX_WHITEOUT_R1556__;};
 const white={px:[255,255,255,255]},blue={px:[40,90,255,255]},im=(x,y,a,o={})=>({kind:'image',image:o.im||white,sourceRect:[0,0,64,64],points:[[x,y],[x+120,y],[x+120,y+120],[x,y+120]],owner:{kind:o.k||'effect',id:'r102:3'},style:Object.freeze({globalAlpha:a,globalCompositeOperation:o.op||'lighter'}),mutable:o.m});
 const sum=L=>L.reduce((s,c)=>s+c.style.globalAlpha,0);
 if(src){let A=boot(),L=[.78,.78,.78,.78].map(a=>im(300,200,a));for(let i=0;i<2;i++)A.limit(L);ok('네 장이 겹쳐도 더해지는 흰빛 합 .62 이하',sum(L)<=.62&&sum(L)>.5,sum(L));ok('비율이 고르게 준다',L.every(c=>Math.abs(c.style.globalAlpha-L[0].style.globalAlpha)<1e-6),sum(L));
  L=Array.from({length:14},(_,i)=>im(300+i*6,200+i*4,.33));A.limit(L);A.limit(L);const mid=L.filter(c=>c.points[0][0]<=360&&c.points[1][0]>=370);ok('조금씩 비켜 겹친 열네 장도 .75 이하',sum(mid)<=.75,sum(mid));
  L=[im(300,200,.55)];ok('회귀: 한 장은 그대로',A.limit(L)===0&&L[0].style.globalAlpha===.55);
  L=[im(100,200,.55),im(500,200,.55)];A.limit(L);ok('회귀: 떨어진 두 장은 그대로',sum(L)===1.1,sum(L));
  L=[1,2,3,4].map(()=>im(300,200,.6,{im:blue}));A.limit(L);ok('회귀: 색이 있는 빛은 그대로',Math.abs(sum(L)-2.4)<1e-9,sum(L));
  L=[1,2,3].map(()=>im(300,200,.6,{op:'source-over'}));A.limit(L);ok('회귀: 보통 합성은 그대로',Math.abs(sum(L)-1.8)<1e-9);
  L=[1,2,3].map(()=>im(300,200,.6,{k:'enemy'}));A.limit(L);ok('회귀: 몸 그림은 그대로',Math.abs(sum(L)-1.8)<1e-9);
  L=[1,2,3,4].map(()=>im(300,200,.9,{m:true}));A.limit(L);ok('경계: 매번 바뀌는 그림도 오류 없이 어림값으로',sum(L)<3.6&&!A.inspect().lastError,[sum(L),A.inspect().lastError]);
  L=[im(300,200,.7),{...im(300,200,.7),points:[[NaN,0],[1,0],[1,1],[0,1]]},null,{kind:'text'}];ok('경계: 깨진 좌표·빈 명령에도 멈추지 않는다',A.limit(L)===0&&A.limit([])===0&&A.limit(null)===0);
  A.set(false);L=[im(300,200,.78),im(300,200,.78)];ok('끄면 손대지 않는다',A.limit(L)===0&&sum(L)===1.56);}
 ok('R1369 가 한 장씩 다듬은 뒤에 부른다',/process\(cmds,this\);\}catch\(e\)\{fail\(e\);\}try\{window\.__STORYWORLD_FX_WHITEOUT_R1556__\?\.limit\(cmds\)/.test(C('fx-alpha-rules-r1369.js')));
 const h=fs.readFileSync(path.join(RT,'index.html'),'utf8');ok('스크립트 태그 한 번씩',['fx-whiteout-r1556.js','cut-sheets-r1556.js'].every(f=>h.split('<script src="./'+f+'"></script>').length===2));}
// ---- ⑪ 무한의 탑 완전 3D: 벽에 몰려도 보스 머리가 화면 안 · 보스가 하얗게 타지 않는다 ----
{const src=C('tower-full3d-r1487.js'),pick=re=>(src.match(re)||[''])[0];const f=pick(/^function wallPitch\([\s\S]*?\n\}/m),g=pick(/^function bossSoftClip\([\s\S]*?\n\}/m);
 ok('벽에 몰린 때 시선 계산(wallPitch)이 있다',!!f);ok('보스 밝은 곳 눌러 주기(bossSoftClip)가 있다',!!g);
 const D=Math.PI/180;
 if(f){const w=vm.runInNewContext('const fin=Number.isFinite;'+f+';wallPitch');const ndc=(a,p,fov)=>Math.tan(a-p)/Math.tan(fov/2);
  const q={near:-54*D,camY:3.9,chestY:1.15,heroD:1.0,topY:3.4,bossD:8,fov:80*D},p=w(q),ch=Math.atan2(q.chestY-q.camY,q.heroD),tp=Math.atan2(q.topY-q.camY,q.bossD);
  ok('뒷벽: 보스 머리가 화면 안(예전엔 밖)',ndc(tp,p,q.fov)<=.95&&ndc(tp,q.near,q.fov)>1,[ndc(tp,p,q.fov),ndc(tp,q.near,q.fov)]);ok('뒷벽: 영웅 가슴도 화면 안',ndc(ch,p,q.fov)>=-.95,ndc(ch,p,q.fov));
  let good=true,bad=null;for(let cy=2.2;cy<5.4;cy+=.2)for(let hd=.3;hd<2.2;hd+=.1)for(let bd=1;bd<20;bd+=1){const o={near:-54*D,camY:cy,chestY:1.15,heroD:hd,topY:3.4,bossD:bd,fov:80*D},r=w(o);const c=ndc(Math.atan2(o.chestY-cy,hd),r,o.fov);if(!(r>=o.near-1e-9)||!(r<=.35)||(r>o.near+1e-9&&c<-.95)){good=false;bad=[o,r,c];}}ok('경계 전수: 아래로 더 숙이지 않고, 올릴 땐 영웅 가슴이 늘 화면 안',good,bad);
  ok('경계: 보스가 이미 보이면 시선 그대로',w({...q,near:-10*D})===-10*D);ok('경계: 값이 깨지면 원래 시선',w({...q,topY:NaN})===q.near&&w({...q,bossD:0,topY:undefined})===q.near);}
 if(g){const h=vm.runInNewContext(g+';bossSoftClip');const a='void main(){\n#include <opaque_fragment>\n#include <tonemapping_fragment>\n}',o=h(a);ok('밝은 곳 누르기가 톤매핑 앞에 한 번',o.indexOf('r1556 soft')>0&&o.indexOf('r1556 soft')<o.indexOf('tonemapping_fragment')&&h(o)===o);ok('경계: 자리가 없으면 그대로',h('void main(){}')==='void main(){}'&&h(undefined)===undefined);
  const m=o.match(/m>([\d.]+)\)gl_FragColor\.rgb\*=\(([\d.]+)\+([\d.]+)\*\(1\.0-exp\(\(([\d.]+)-m\)\/([\d.]+)\)\)\)\/m/);ok('식을 읽을 수 있다',!!m,o);
  if(m){const [,k,a0,b0,c0,s0]=m.map(Number),F=x=>x>k?a0+b0*(1-Math.exp((c0-x)/s0)):x;ok('어두운 곳은 그대로·이어짐',F(k)===k&&Math.abs(F(k+1e-6)-k)<1e-5&&k>=.35);ok('빛이 두 배 넘게 세도 1 을 넘지 않고 차이가 남는다',F(8)<1&&F(2)-F(1)>.05&&F(4)>F(2),[F(1),F(2),F(4)]);}}
 {const n=pick(/^const camNear=.*$/m);ok('벽에 몰린 카메라의 가까운 자르기(camNear)가 있다',!!n);if(n){const F=vm.runInNewContext('const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),fin=Number.isFinite;'+n+';camNear');ok('뒷문 두께(.38 m)를 지나친다·영웅 머리(1 m)는 안 자른다',F(1.2)>=.4&&F(1.2)<=.6&&F(.6)>=.4,[F(1.2),F(.6)]);ok('회귀: 벽에서 떨어지면 예전 값 .08·이어짐',F(0)===.08&&F(NaN)===.08&&F(.01)<.1);}ok('카메라에 쓴다',/cam\.near=/.test(src));}
 {const n=pick(/^const doorBlocks=.*$/m);ok('뒷문이 영웅을 가리는지 묻는 함수(doorBlocks)가 있다',!!n);if(n){const F=vm.runInNewContext(n+';doorBlocks');ok('카메라가 뒷문 속·뒤일 때만 문을 감춘다',F({x:0,z:11.65})&&F({x:-1.4,z:11.5})&&!F({x:0,z:11.2})&&!F({x:4,z:11.65})&&!F({x:0,z:-11.65}));}ok('카메라를 놓을 때 문 보임을 정한다',/doorBlocks\(cam\.position\)/.test(src));}
 {const n=pick(/^function bodyShift\([\s\S]*?\n\}/m);ok('영웅 몸을 골반 뼈로 제자리에 맞추는 함수(bodyShift)가 있다',!!n);if(n){const F=vm.runInNewContext('const fin=Number.isFinite;'+n+';bodyShift');const B=[{name:'Root',x:.1,z:.5},{name:'Pelvis',x:-.04,z:.41},{name:'Head',x:0,z:.6}];
   const r=F(B);ok('긴 칼 때문에 41cm 밀린 몸을 되돌린다',r&&Math.abs(r.x-.04)<1e-9&&Math.abs(r.z+.41)<1e-9,r);ok('이름이 달라도(mixamorig:Hips·hips) 찾는다',F([{name:'mixamorigHips',x:0,z:.2}])?.z===-.2&&F([{name:'mixamorig:Hips',x:0,z:.2}])?.z===-.2&&F([{name:'hips',x:0,z:.2}])?.z===-.2);ok('경계: 골반이 없으면 뿌리, 뼈가 없거나 1.2m 넘게 어긋나면 그대로',F([{name:'Root',x:0,z:.3}])?.z===-.3&&F([])===null&&F([{name:'Pelvis',x:0,z:3}])===null&&F([{name:'Pelvis',x:NaN,z:0}])===null);}ok('영웅을 세울 때 쓴다',/centreBody\(T,hero\)/.test(src));}
 ok('실제 장면에서 쓴다',/bossSoftClip\(rimShader\(/.test(src)&&/wallPitch\(\{/.test(src));}
// ---- ⑫ (2차 심사) 십자 예고 꽃이 화면을 덮지 않는다: 다섯 자리·작게·몸 위는 옅게 ----
{const src=C('vfx-r98.js'),pick=re=>(src.match(re)||[''])[0];const sp=pick(/^ function spots\([\s\S]*?\n(?= const lagged)/m);
 const F=vm.runInNewContext('const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const centre=g=>({x:g.x,y:g.y}),extent=()=>1;'+sp+';spots');
 for(const r of [1.2,2.5,4,8]){const L=F({shape:'cross',x:5,y:7,radius:r,width:.65});ok('십자 예고는 다섯 자리(반지름 '+r+')',L.length===5,L.length);
  ok('가운데와 네 팔에 고르게, 범위 안('+r+')',L.some(o=>o.x===5&&o.y===7)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>L.some(o=>Math.sign(+(o.x-5).toFixed(6))===a&&Math.sign(+(o.y-7).toFixed(6))===b&&Math.hypot(o.x-5,o.y-7)<=r&&Math.hypot(o.x-5,o.y-7)>=r*.55)),L);}
 ok('회귀: 길쭉한 범위는 3~5칸 그대로(R111)',[2,4,8].every(r=>{const n=F({shape:'line',x:0,y:0,radius:r,width:.4,angle:0}).length;return n>=3&&n<=5;}));
 ok('회귀: 원은 한 자리·작은 십자도 한 자리',F({shape:'circle',x:0,y:0,radius:3}).length===1&&F({shape:'cross',x:0,y:0,radius:1}).length===1&&F(null).length===1);
 const b=pick(/^ const SLIM=.*$/m)+'\n'+pick(/^ function bodyDim\([\s\S]*?\n(?= const newer)/m);ok('몸 위 옅게 하기(bodyDim)·크기(SLIM)가 있다',/SLIM=/.test(b)&&/bodyDim/.test(b));
 if(/bodyDim/.test(b)){const mk=(P,E)=>vm.runInNewContext('const actorHeight=()=>80,P=(x,y)=>({x:x*60,y:y*60});'+b+';({SLIM,bodyDim})',{player:P,room:{enemies:E}});
  let A=mk({x:5,y:5,hp:9},[]);ok('크기는 약 70%',A.SLIM>=.65&&A.SLIM<=.75,A.SLIM);ok('영웅 몸 위 자리는 .3 이하',A.bodyDim(5,5,100)<=.3,A.bodyDim(5,5,100));ok('떨어진 자리는 그대로',A.bodyDim(12,5,100)===1);
  A=mk({x:50,y:50,hp:9},[{x:5,y:5,hp:3},{x:9,y:9,hp:0}]);ok('살아 있는 몹 몸 위도 .3 이하, 죽은 몹은 아님',A.bodyDim(5,5,100)<=.3&&A.bodyDim(9,9,60)===1,[A.bodyDim(5,5,100),A.bodyDim(9,9,60)]);
  ok('경계: 영웅·방이 없거나 좌표가 깨져도 1',mk(undefined,[]).bodyDim(5,5,100)===1&&mk({x:NaN,y:0,hp:1},[]).bodyDim(5,5,100)===1);}
 const g=pick(/^ function drawGatherAir\([\s\S]*?\n(?= function drawBurstAir)/m),u=pick(/^ function drawBurstAir\([\s\S]*?\n(?= function drawSparkAir)/m);
 ok('예고·터짐 그림 둘 다 몸 위에서 옅게',/bodyDim\(/.test(g)&&/bodyDim\(/.test(u));
 const run=(shape,list=[])=>{const out=[];const c={clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),lagged:(k)=>k,paintFor:()=>({hit:'H',gather:'G',burst:'M'}),spots:F,extent:()=>1,actorHeight:()=>80,sigStrip:(k,e,x,y,t,size,o)=>{out.push([k,x,y,size]);return true;},paint:(id,x,y,o)=>{out.push([id,x,y,o.scale]);return true;},glow(){},contactFor:()=>null,contact(){},bodyDim:()=>1,SLIM:.7,zoom:1,list,time:10,age:()=>.2,Math};const e={major:true,g:{shape,x:0,y:0,radius:4,width:.6,angle:0},th:{},at:9.8};vm.runInNewContext(pick(/^ const newer=[\s\S]*?\n(?= )/m)+u+';drawBurstAir(e,.4)',{...c,e});return out;};
 if(u){let L=run('cross');ok('문양(큰 갈고리)은 십자 하나에 한 번만',L.filter(q=>q[0]==='M').length===1,L);ok('터지는 꽃은 다섯',L.filter(q=>q[0]==='hit').length===5,L.length);ok('회귀: 원은 문양·꽃 하나씩 원래 크기',(()=>{const q=run('circle');return q.length===2&&q.find(v=>v[0]==='hit')[3]>=80*1.8;})());
  L=run('cross',[{kind:'gather',g:{shape:'cross',x:9,y:9,radius:4,width:.6},at:9.82}]);ok('새 십자 예고가 뜨면 앞 십자의 터짐은 가운데만 남는다(동시에 다섯 안팎)',L.filter(q=>q[0]==='hit').length===1,L);
  L=run('cross',[{kind:'gather',g:{shape:'cross',x:9,y:9,radius:4,width:.6},at:9.95}]);ok('경계: 막 뜬 순간에는 툭 끊기지 않고 옅어지는 중',L.filter(q=>q[0]==='hit').length===5,L.length);}}
// ---- ⑬ (2차 심사) 완전 3D: 벽에 몰려도 카메라가 벽 너머로 물러나 영웅이 온전히 보인다 ----
{const src=C('tower-full3d-r1487.js'),pick=re=>(src.match(re)||[''])[0];const cs=pick(/^const cutSides=.*$/m),op=pick(/^const openBoxes=.*$/m),sd=pick(/^function wallSide\([\s\S]*?\n\}/m);
 ok('벽 걷어 내기 함수(cutSides·openBoxes·wallSide)가 있다',!!cs&&!!op&&!!sd);
 if(cs){const F=vm.runInNewContext(cs+';cutSides');const q=p=>['N','S','E','W'].filter(k=>F(p)[k]).join('');ok('카메라가 넘은 쪽 벽만 걷는다',q({x:0,z:13})==='S'&&q({x:0,z:-13})==='N'&&q({x:13,z:0})==='E'&&q({x:-13,z:-13})==='NW'&&q({x:0,z:0})===''&&q({x:9,z:9})==='');}
 if(sd){const F=vm.runInNewContext(sd+';wallSide');ok('벽 조각 이름 → 쪽',F('S_-10')==='S'&&F('N_fill-25')==='N'&&F('W_2')==='W'&&F('E_10')==='E'&&F('D01')==='S'&&F('D02_leaf_L')==='N'&&F('NorthLintel')==='N');ok('모서리 기둥은 두 쪽',F('corner_-1155_-1155')==='NW'&&F('corner_1155_-1155')==='NE');ok('경계: 바닥·안쪽 기둥·빈 이름은 걷지 않는다',['F03_00','F02','P01_9_8','P02','P03_W','',undefined].every(n=>F(n)===''));}
 if(op){const F=vm.runInNewContext(op+';openBoxes');const B=[{min:[-12,11.6],max:[12,12]},{min:[-12,-12],max:[-11.6,12]},{min:[-1.3,-11.9],max:[1.3,-10.5]},{min:[8.8,8.2],max:[10.1,9.5]}];const r=F(B);ok('둘레 벽은 카메라를 막지 않고 안쪽 기둥은 막는다',r.length===1&&r[0].min[0]===8.8,r);ok('경계: 목록이 없어도',F(null).length===0);}
 const m=/^const CAM_OUT=([\d.]+)/m.exec(src);ok('물러나는 한계는 바닥 끝이 화면 아래로 빠지는 13~15 m',m&&+m[1]>=13&&+m[1]<=15,m&&m[1]);
 ok('카메라 자리와 조준 둘 다 쓴다',/camCollide\(tgt,want,R\.camBoxes,\{bound:/.test(src)&&(src.match(/far,aimBoxes\(\)/g)||[]).length===2);
 const ob=pick(/^const outBound=.*$/m);ok('구석에서는 덜 물러난다(outBound)',!!ob);if(ob){const F=vm.runInNewContext('const CAM_OUT=14.2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));'+ob+';outBound');ok('벽 한쪽이면 그대로, 구석이면 13 m 안쪽, 그 사이는 끊김 없이',F({x:0,z:14.2})===14.2&&F({x:-14.2,z:14.2})<=13&&F({x:9.9,z:14})===14.2&&Array.from({length:60},(_,i)=>Math.abs(F({x:9+i*.1,z:14})-F({x:9.1+i*.1,z:14}))).every(d=>d<=.08+1e-9));}
 ok('벽을 걷은 뒤에도 카메라 자리 함수는 하나',(src.match(/^function placeCamera/gm)||[]).length===1);
 const F2=src.match(/m>([\d.]+)\)gl_FragColor\.rgb\*=\(([\d.]+)\+([\d.]+)\*\(1\.0-exp\(\(([\d.]+)-m\)\/([\d.]+)/);if(F2){const [,k,a,b,c,t]=F2.map(Number),f=x=>a+b*(1-Math.exp((c-x)/t));ok('밝은 보스 노출을 1차보다 10~15% 더 내렸다',f(3)<=(.4+.5*(1-Math.exp((.4-3)/1.6)))*.9&&f(3)>=(.4+.5*(1-Math.exp((.4-3)/1.6)))*.85,[f(3),.4+.5*(1-Math.exp((.4-3)/1.6))]);}}
// ---- ⑭ (3차 심사) 완전 3D: 카메라와 보스 사이 기둥·사슬은 비쳐 보이고, 걷은 벽의 벽등은 함께 걷고, 화로는 덜 밝다 ----
{const src=C('tower-full3d-r1487.js'),pick=re=>(src.match(re)||[''])[0];const bf=pick(/^function between\([\s\S]*?\n\}/m),ds=pick(/^const dressSide=.*$/m);
 ok('가린 기둥 고르기(between)가 있다',!!bf);
 if(bf){const F=vm.runInNewContext(bf+';between');const c={x:-12.5,z:-12.5},b={x:-4,z:-4};
  ok('카메라와 보스 사이의 기둥은 가린 것',F(c,b,{x:-9.45,z:-8.85},1.6)===true);ok('다른 구석 기둥은 아님',F(c,b,{x:9.45,z:8.85},1.6)===false&&F(c,b,{x:-9.45,z:8.85},1.6)===false);
  ok('보스 뒤 기둥은 아님',F(c,b,{x:1,z:1},1.6)===false);ok('카메라 뒤 기둥은 아님',F(c,b,{x:-14.5,z:-14.5},1.6)===false);
  ok('경계: 폭 안팎',F({x:0,z:0},{x:10,z:0},{x:5,z:1.59},1.6)===true&&F({x:0,z:0},{x:10,z:0},{x:5,z:1.61},1.6)===false);ok('경계: 카메라와 보스가 한 점이거나 값이 깨져도 아님',F(c,c,{x:-9,z:-9},1.6)===false&&F(c,null,{x:0,z:0},1.6)===false&&F({x:NaN,z:0},b,{x:0,z:0},1.6)===false);}
 const sa=/^const SEE_A=([\d.]+)/m.exec(src);ok('가린 기둥의 진하기는 .15~.2(4차 심사)',sa&&+sa[1]>=.15&&+sa[1]<=.2,sa&&sa[1]);
 ok('기둥 재질은 복제해서 바꾸고 버릴 때 함께 버린다(같이 쓰는 재질을 옅게 하지 않는다)',/function seeThrough\([\s\S]*?\.clone\(\)/.test(src));
 ok('벽등 쪽 고르기(dressSide)가 있다',!!ds);if(ds){const F=vm.runInNewContext(ds+';dressSide');ok('벽에 붙은 꾸밈만 그 벽 쪽',F({x:-8.6,z:-11.2})==='N'&&F({x:-11.2,z:4.3})==='W'&&F({x:11.3,z:0})==='E'&&F({x:0,z:11.3})==='S'&&F({x:-6,z:-6})===''&&F({x:0,z:0})==='');}
 const fd=/^const FIRE_DIM=([\d.]+)/m.exec(src);ok('화로 밝기는 약 15% 낮춤',fd&&+fd[1]>=.8&&+fd[1]<=.88,fd&&fd[1]);ok('불빛에도 같은 배율',/PointLight\(0xff9a4a,9\*FIRE_DIM/.test(src));
 const sh=pick(/^const shoulder=.*$/m);ok('물러난 만큼 어깨 너머로 비켜 영웅이 보스를 덜 가린다',!!sh);if(sh){const F=vm.runInNewContext('const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));'+sh+';shoulder');ok('방 안에서는 .55 그대로, 물러날수록 넓게(최대 1.5)',F({x:0,z:0})===.55&&F({x:0,z:14.2})>1&&F({x:-12.7,z:-12.7})>1&&F({x:0,z:30})<=1.5&&Array.from({length:80},(_,i)=>Math.abs(F({x:0,z:8+i*.1})-F({x:0,z:8.1+i*.1}))).every(d=>d<.08));}}
{const src=C('tower-full3d-r1487.js'),ti=(src.match(/^function turnIn\([\s\S]*?\n\}/m)||[''])[0];ok('어깨 너머로 비킨 만큼 조준선을 안쪽으로 돌린다(turnIn)',!!ti);
 if(ti){const F=vm.runInNewContext(ti+';turnIn');const f={x:0,y:-.1,z:-1},r={x:1,z:0};
  for(const D of [2.4,6,14]){const g=F(f,r,1.5,D,4.2),t=(D+4.2)/-g.z,side=1.5+g.x*t;ok('조준선이 보스 자리('+D+' m)에서 방 안과 같은 .55 m 옆을 지난다',Math.abs(side-.55)<1e-6,side);}
  ok('회귀: 방 안(.55)에서는 방향이 그대로',(g=>Math.abs(g.x)<1e-12&&g.y===f.y&&Math.abs(g.z+1)<1e-12)(F(f,r,.55,6,4.2)));}
 ok('쏘기도 같은 방향을 쓴다',/^function aimDir\(\)\{[^\n]*R\.aimF/m.test(src));}
{const src=C('tower-full3d-r1487.js'),df=(src.match(/^const dressDim=.*$/m)||[''])[0],fd=(src.match(/^const FIRE_DIM=.*$/m)||[''])[0];ok('빛 꾸밈 밝기 고르기(dressDim)가 있다',!!df);
 if(df){const F=vm.runInNewContext(fd+'\n'+df+';dressDim');const A=2,glass={color:{},transparent:true,opacity:.42,blending:1,isMeshBasicMaterial:true},halo={color:{},transparent:true,opacity:1,blending:A,isMeshBasicMaterial:true},stone={color:{},transparent:false,opacity:1,blending:1};
  ok('빛 유리 판은 25~45% 낮춤',F(glass,'r1431:crystal',A)>=.55&&F(glass,'r1431:crystal',A)<=.75);ok('유리 판에 붙은 불무리도 유리처럼 낮춤(겹쳐서 새하얗던 것)',F(halo,'r1431:prism_halo',A)<=.65&&F(halo,'r1431:prism_halo',A)>=.45&&F(halo,'r1431:lamp_halo',A)===.85);ok('불꽃·불무리는 15%',F(halo,'r1431:brazier_halo',A)===.85&&F(stone,'r1431:brazier_flame',A)===.85);ok('회귀: 돌·쇠·바닥 문양은 그대로',F(stone,'r1431:statue',A)===1&&F({...glass,opacity:.7},'r1431:floor_ink',A)===1&&F({...glass,opacity:.3},'r1431:floor_lines',A)===1&&F(null,'x',A)===1);}
 const rb=(src.match(/^const rimBoost=.*$/m)||[''])[0];ok('물러난 카메라에서 보스 테두리빛을 더한다(rimBoost)',!!rb);if(rb){const F=vm.runInNewContext('const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));'+rb+';rimBoost');ok('방 안은 1배, 구석은 1.4~2배, 그 이상은 없음',F(.55)===1&&F(1.5)>=1.4&&F(1.5)<=2&&F(9)===F(1.5)&&F(undefined)===1);}}
// ---- ⑮ (3차 심사) 터지는 꽃: 가운데만 밝고 바깥은 먹색 ----
{const src=C('vfx-r98.js'),m=/^ const sigPath=.*$/m.exec(src);const F=vm.runInNewContext(m[0]+';sigPath');const ink='assets/r1556/sig-hit-pale-ink.webp';
 ok('밝은 터짐만 먹색 시트로',F('hit','pale')===ink);ok('회귀: 다른 색·다른 모양은 원래 시트',F('hit','red')==='assets/r100/sig-hit-red.webp'&&F('aura','pale')==='assets/r100/sig-aura-pale.webp'&&F('gather','pale')==='assets/r100/sig-gather-pale.webp');
 const f=path.join(RT,ink);ok('새 시트가 있고 목록 해시와 같다',fs.existsSync(f)&&man.get(ink)===crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'));}
// ---- ⑯ (3차 심사) 휴대폰 보스전: 지역 이름 띠가 나침반을 덮지 않고, 보스 칸에 영어 내부 이름이 안 나온다 ----
{const src=C('polish-r100.js'),m=/^ const compassTop=.*$/m.exec(src);ok('나침반 자리 계산(compassTop)이 있다',!!m);if(m){const F=vm.runInNewContext(m[0]+';compassTop');ok('띠가 나침반 자리로 내려오면 그 아래로',F(91,42)===97);ok('띠가 위에 있으면 원래 자리',F(34,42)===null&&F(42,42)===null);ok('경계: 띠가 없으면 원래 자리',F(0,42)===null&&F(NaN,42)===null);}
 ok('나침반 자리에 쓴다',/compassTop\(/.test(src.replace(m?m[0]:'','')));
 const html=fs.readFileSync(path.join(RT,'index.html'),'utf8'),w=/const bossMove=.*?;(?=const boss=liveEnemies)/.exec(html);ok('보스 무기 이름 옮기기(bossMove)가 있다',!!w);if(w){const F=vm.runInNewContext(w[0]+'bossMove');for(const k of ['caster','cleave','claws','ranged','none','',undefined,'constructor','r1313-hwando-weapon'])ok('한국말로: '+k,/^[가-힣 ]+$/.test(F(k)),F(k));}ok('영어 이름을 그대로 붙이지 않는다',!html.includes("'근접 예고 · '+boss.weapon"));}
// ---- ⑰ 맞을 때 솟는 검은 그림자(R1286 ③): 새까만 덩어리가 아니라 결이 비치고, 끝에서 뚝 끊기지 않고 옅어진다 ----
{const px=C('pixelfx-r163.js'),ts=(/^function tintedSheet\([\s\S]*?^(?=\/\/ play\()/m.exec(px)||[''])[0];ok('물들이는 함수를 읽었다',!!ts);
 // 원본 시트의 대표 빛깔: 테두리 먹·바위 속·주황 결·흰 속, 그리고 빈 점과 반투명 점
 const SRC=[[40,44,56,255],[84,76,80,255],[180,110,50,255],[235,232,225,255],[0,0,0,0],[180,110,50,128]];
 const mk=()=>{const g={Math,Map,Infinity,fail:e=>{throw e;},stats:{},window:{},meta:null,out:[]};g.document={createElement:()=>{const c={getContext:()=>({drawImage(){},getImageData:()=>({data:Uint8ClampedArray.from(SRC.flat())}),putImageData:d=>{c.d=Array.from(d.data);}})};return c;}};
  vm.createContext(g);vm.runInContext('const tinted=new Map();let tintedPx=0;const sheetPx=c=>1;'+ts+';this.F=tintedSheet;',g);return g.F;};
 const F=mk(),im={width:6,height:1},B={a:[14,10,18],b:[72,60,88]},al=c=>[0,1,2,3,4,5].map(i=>c.d[i*4+3]);
 const plain=F('x',im,{...B}),veil=F('x',im,{...B,veil:.8});
 ok('회귀: veil 이 없으면 비침은 원본 그대로(다른 기술·몹 이펙트)',al(plain).join()==='255,255,255,255,0,128',al(plain));
 ok('색은 veil 과 상관없이 같다',[0,1,2,3].every(i=>[0,1,2].every(k=>plain.d[i*4+k]===veil.d[i*4+k])));
 const a=al(veil);ok('테두리는 남고 밝은 결일수록 비친다',a[0]>=240&&a[0]>a[1]&&a[1]>a[2]&&a[2]>=a[3]&&a[2]<=120,a);ok('결 차이가 눈에 보일 만큼(테두리와 결 100 이상)',a[0]-a[2]>=100,a);
 ok('경계: 빈 점은 비어 있고 반투명 점은 더 진해지지 않는다',a[4]===0&&a[5]<=128&&a[5]>0,a);
 ok('veil 있는 시트와 없는 시트를 따로 저장하고 다시 쓴다',plain!==veil&&F('x',im,{...B})===plain&&F('x',im,{...B,veil:.8})===veil);
 for(const v of [0,NaN,undefined,-1])ok('경계: veil '+v+' 은 원본 비침',al(mk()('x',im,{...B,veil:v})).join()===al(plain).join());ok('경계: veil 이 1 보다 커도 음수로 넘치지 않는다',al(mk()('x',im,{...B,veil:5})).every(v=>v>=0&&v<=255));
 const eg=C('ego-cloud-r1286.js'),sh=(/^function shadow\([\s\S]*?hitShadows\+\+;\}$/m.exec(eg)||[''])[0],cs=(/^const SIDE=.*$/m.exec(eg)||[''])[0];ok('그림자 부르는 곳을 읽었다',!!sh&&!!cs);
 const run=dash=>{const plays=[];const g={window:{__STORYWORLD_PIXELFX_R163__:{play:(n,x,y,o)=>plays.push(o)}},stats:{dashHits:0,hitShadows:0}};vm.createContext(g);vm.runInContext("const RUP='pvfx-earth-rupture';let self=false,lastShadow=-9;const ownsR1340=()=>false,P=()=>({x:5,y:6}),T=()=>10,foeOf=()=>({x:4,y:6}),dashing=()=>"+dash+';'+cs+sh+';shadow({});',g);return plays;};
 const LIFE=1;/* 20칸, 초당 20칸 */
 for(const [nm,L,n] of [['보통 적중',run(false),2],['돌진 적중',run(true),1]]){ok(nm+': 솟는 수는 그대로',L.length===n,L);ok(nm+': 결이 비치게 부른다',L.every(o=>o.tint.veil>=.6&&o.tint.veil<=1),L);
  ok(nm+': 끝나기 전에 옅어지기 시작해 마지막 칸은 20% 아래',L.every(o=>o.fade>0&&o.until>10&&o.until<=10+LIFE+1e-9&&(o.until-(10+LIFE-.05))/o.fade<=.2),L);ok(nm+': 솟는 앞부분은 옅어지지 않는다',L.every(o=>o.until-o.fade>=10.4),L);ok(nm+': 여전히 보인다',L.every(o=>o.alpha>=.5&&o.alpha<=.75),L);}}
// ---- ⑱ 몹이 순간 이동할 때의 검은 연기: 어둡게 물들이는 모든 부름은 결이 비친다 ----
{const lum=a=>.3*a[0]+.59*a[1]+.11*a[2];let n=0;for(const f of ['combat-flow-r425.js','mob-gaze-r268.js','mob-flank-r230.js','stranded-r280.js','mob-motion-r286.js'])C(f).split('\n').forEach((line,i)=>{if(!/pvfx-void-implosion|\bpuff\(/.test(line))return;
  for(const m of line.matchAll(/tint:(?:o\.tint\|\|)?\{a:\[(\d+),(\d+),(\d+)\],b:\[[\d,]+\]([^}]*)\}/g)){if(lum(m.slice(1,4).map(Number))>=40)continue;n++;const v=/,veil:([\d.]+)/.exec(m[4]);ok(f+':'+(i+1)+' 검은 연기에 결이 비친다',!!v&&+v[1]>=.6&&+v[1]<=1,m[0]);}});
 ok('검은 연기를 부르는 곳을 모두 읽었다(9곳)',n===9,n);
 ok('회귀: 핏빛 조각 깨짐(R178)은 그대로',/a:\[100,6,16\],b:\[255,90,90\]\}/.test(C('effects-r178.js')));}
const bad=checks.filter(c=>!c.pass);for(const c of bad)console.log('FAIL',c.name,JSON.stringify(c.detail)??'');console.log(`R1556 CPU ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
