// R1628·R1629·R1630 7분야 심사(2026-12-24, 8.31·8.29·8.33)에서 '꼭 고칠 점'으로 짚은 자리 — CPU 검사(화면 검증 아님).
//  속 빈 기둥(RC-5·S06-11) · 초록 눈밭(S06-18) · 북부 방어선의 구덩이(S06-3) · 무너지는 상가(S06-1) · 고가도로 상판(S06-10) · 불타는 관사(S05-5) · 눈 골목(S05-4)
'use strict';
const {fs,path,vm,RT,SRC,ROOT,rd,NAMES,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,ID=k=>'sz115-'+k,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},lum=c=>{const[r,g,b]=rgb(c);return .3*r+.59*g+.11*b;},rooms=k=>W.zones.get(ID(k)).z.rooms,
 size=k=>{const a=D.art[k];return a?[a[3],a[4]]:[0,0];};
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1630/r1630-review-check.cjs'));
// ---- 속 빈 기둥: 벽 조각마다 높이가 달라(3.29~3.71) 뚜껑 밑이 벌어지고 결이 어긋났다 → 한 덩어리 상자로 감싼다 ----
const near=(L,b)=>L.walls.filter(w=>w.x>=b[2]-.3&&w.x<=b[4]+.3&&w.y>=b[3]-.3&&w.y<=b[5]+.3);
for(const[k,name]of[['RC-5','맘몬의 금고'],['S06-11','원형 발판의 공동']]){const L=W.layoutOf(ID(k)),B=Z(k).block||[],G=B.map(b=>near(L,b));
 ok(name+': 기둥이 넷, 저마다 벽 네 조각을 모두 감싼다',B.length===4&&G.every(g=>g.length===4)&&new Set(G.flat().map(w=>w.x+','+w.y)).size===16,G.map(g=>g.length));
 ok(name+': 덩어리가 벽 바깥면을 .08칸 안에서 덮는다(틈도, 떠 보이는 턱도 없다)',B.length===4&&B.every((b,i)=>{const x0=Math.min(...G[i].map(w=>w.x-w.width/2)),x1=Math.max(...G[i].map(w=>w.x+w.width/2)),y0=Math.min(...G[i].map(w=>w.y-w.depth/2)),y1=Math.max(...G[i].map(w=>w.y+w.depth/2));return[x0-b[2],b[4]-x1,y0-b[3],b[5]-y1].every(v=>v>0&&v<=.08);}),B);
 ok(name+': 윗면이 가장 높은 벽 조각보다 높고(.12칸 안), 네 기둥 높이가 같다',B.length===4&&B.every((b,i)=>{const h=Math.max(...G[i].map(w=>w.height));return b[6]>=h+.02&&b[6]<=3.71+.12;})&&new Set(B.map(b=>b[6])).size===1,B.map((b,i)=>[b[6],...G[i].map(w=>w.height)]));
 ok(name+': 옆면·윗면 그림이 있고, 예전 뚜껑 그림은 놓지 않는다',B.length===4&&B.every(b=>[b[0],b[1]].every(f=>fs.existsSync(path.join(RT,f))))&&!P(k,/(vault|pillar)cap/).length);
 ok(name+': 밑그늘이 기둥 밑변에 붙어 있다',B.length===4&&B.every(b=>(Z(k).shade||[]).some(s=>Math.abs(s[0]-b[2])<=.2&&Math.abs(s[1]-b[3])<=.2&&Math.abs(s[2]-b[4])<=.2&&Math.abs(s[3]-b[5])<=.2)),(Z(k).shade||[]).length);}
// 엔진: 진짜 메시로 서는가(가짜 THREE)
{class V{constructor(){this.set=(...a)=>{this.v=a;return this;};this.setHex=h=>{this.hex=h;return this;};this.setScalar=()=>this;this.copy=()=>this;this.getRGB=()=>({r:1,g:1,b:1});this.setRGB=()=>this;}}
 const mk=()=>{class O{constructor(g,m){this.children=[];this.userData={};this.position=new V();this.layers={set:v=>{this.layer=v;}};this.geometry=g;this.material=m;this.name='';}add(...c){this.children.push(...c);}remove(){}}
  return{Group:class extends O{},Mesh:class extends O{},BufferGeometry:class{constructor(){this.attributes={};this.groups=[];}setAttribute(k,a){this.attributes[k]=a;return this;}setIndex(i){this.index=i;}addGroup(...a){this.groups.push(a);}computeVertexNormals(){this.normals=true;}computeBoundingSphere(){}},Float32BufferAttribute:class{constructor(a,n){this.array=Array.from(a);this.itemSize=n;}},BufferAttribute:class{constructor(a,n){this.array=a;this.itemSize=n;}setUsage(){return this;}},MeshBasicMaterial:class{constructor(o){Object.assign(this,o);this.isMeshBasicMaterial=true;}},Texture:class{constructor(i){this.image=i;}},Color:V,Vector3:V,DoubleSide:2,FrontSide:0,SRGBColorSpace:'srgb',LinearMipmapLinearFilter:1008,AdditiveBlending:2,DynamicDrawUsage:1};};
 const run=(id,pref)=>{const e=engine({pref}),r=new e.sb.StoryPhase1.ThreeRenderer(),L=W.layoutOf(id);r.T=mk();r.spatialResources=new Set();e.sb.room={id,layer:'DREAM',props:[],enemies:[],exploration:Object.assign({},L,{surface:{art:{path:'x'}}}),samongR103:L.samongR103,samongR115:{zone:id}};r.createSpatial({}, {path:'x'});return{err:e.A.inspect().lastError,m:(r.added||[]).filter(o=>o.name==='r1620-block')};};
 const a=run(ID('RC-5')),B=Z('RC-5').block||[],tops=a.m.map(o=>{const p=o.geometry.attributes.position.array;let y=0;for(let i=1;i<p.length;i+=3)y=Math.max(y,p[i]);return y;});
 ok('엔진: 기둥마다 메시 하나가 지형 바로 밑에 선다(영웅이 뒤에 설 때 벽과 함께 열리는 자리)',B.length===4&&a.m.length===4,[a.m.length,a.err]);
 ok('엔진: 메시 윗면이 자료의 높이와 같고, 벽처럼 깊이를 쓴다(뒤의 물건을 가린다)',a.m.length===4&&tops.every((y,i)=>Math.abs(y-B[i][6])<1e-6)&&a.m.every(o=>[].concat(o.material).every(m=>m.depthWrite!==false&&!m.transparent)),tops);
 ok('엔진: 옆면과 윗면이 한 메시라 따로 남지 않는다',a.m.length===4&&a.m.every(o=>[].concat(o.material).length===2&&o.geometry.groups.length===2&&o.geometry.normals));
 ok('경계: 기둥 자료가 없는 구역과 꺼 둔 때에는 만들지 않는다',a.m.length===4&&!run(ID('S06-23')).m.length&&!run(ID('RC-5'),'{"on":false}').m.length);}
{const s=rd(path.join(SRC,'world-retro-r89.js')),m=/ function roleByName\(name\)\{[\s\S]*?\n \}/.exec(s),f=m&&vm.runInNewContext('('+m[0].trim()+')');
 ok('가려짐: 벽 뒤에 선 영웅을 여는 창(R89)이 기둥 덩어리도 함께 연다',!!f&&f('r1620-block')==='cap');
 ok('회귀: 울타리 윗면·벽·지붕·바닥·표식의 구분은 그대로다',!!f&&f('r100-hedge-top')==='cap'&&f('r1332-outer-cap')==='cap'&&f('sz115-RC-5-wall:3')==='wall'&&f('hospital-roof')==='roof'&&f('annex-ground:DREAM')==='floor'&&f('r1620-floor')==='floor'&&f('r89-skirt')===null&&f('x')===null);}
// ---- S06-18 초록 눈밭 ---------------------------------------------------------------------------------
{const k='S06-18',L=D.look[ID(k)]||{},[r,g,b]=rgb(L.floor||0),bank=decal(k,/snowbank/),dr=decal(k,/snowdune/),T=P(k,/^s6_(snowturret|snowprone|warmech)/),gl=(Z(k).glow||[]).filter(q=>{const[a,c,d]=rgb(q[4]);return c>a*1.3&&c>d*1.1;});
 ok('눈밭: 눈에서 솟은 것마다 밑에 가장자리가 풀리는 눈 둔덕이 깔린다',T.length>=6&&T.every(q=>bank.some(d=>far(mid(d),q)<=1.0&&d[3]-d[1]>=2.6)),[T.length,bank.length]);
 ok('눈밭: 밝은 눈 언덕이 여섯 넘게, 한가운데에도 있다',dr.length>=6&&dr.some(d=>far(mid(d),{x:30,y:44})<=8),dr.length);
 ok('눈밭: 바닥이 옅은 초록이고 초록 빛이 다섯 넘게',g>=r*1.10&&g>=b*1.0&&gl.length>=5,[[r,g,b],gl.length]);}
// ---- S06-3 구덩이 --------------------------------------------------------------------------------------
{const c=decal('S06-3',/crater/),kind=new Set(c.map(d=>d[0]));ok('방어선: 구덩이가 다섯, 모양이 셋 넘고 같은 모양이 이웃하지 않는다',c.length>=5&&kind.size>=3&&c.every(a=>{const q=c.filter(b=>b!==a).sort((p,r)=>far(mid(p),mid(a))-far(mid(r),mid(a)))[0];return q[0]!==a[0]||!!(q[5]?.turn)!==!!(a[5]?.turn)||!!(q[5]?.flip)!==!!(a[5]?.flip);}),[c.length,[...kind]]);}
// ---- S06-1 상가 ----------------------------------------------------------------------------------------
{const k='S06-1',st=rooms(k)[0],s=P(k,/^s6_shop\d_n/).filter(q=>Math.abs(q.y-st.y)<=1.8).sort((a,b)=>a.x-b.x).map(q=>q.k),per=[1,2,3,4].filter(p=>s.length>p&&s.slice(p).filter((v,i)=>v===s[i]).length>=(s.length-p)*.6),road=P(k,/^s6_(halfcolumn|roofturret)/).filter(q=>q.y>st.y+3.2&&q.y<st.y+st.h-1&&q.x>st.x&&q.x<st.x+st.w),big=P(k,/^s6_fallroof/);
 ok('상가: 열 채 넘는 가게가 여섯 갈래 넘고, 같은 차례가 되풀이되지 않는다',s.length>=10&&new Set(s).size>=6&&!per.length&&s.every((v,i)=>!i||v!==s[i-1]),s);
 ok('상가: 길 위에 장난감처럼 작은 기둥이 없고, 떨어진 옥상은 영웅 키의 두 배 넘는 덩어리다',!road.length&&big.length>=2&&big.every(q=>size(q.k)[0]>=3.4*2*34*.8),[road.length,big.map(q=>size(q.k))]);}
// ---- S06-10 상판 ---------------------------------------------------------------------------------------
{const s=P('S06-10',/^s6_deckslab/);ok('고가도로: 떨어진 상판이 교각과 짝이 맞게 크다(가로 네 칸 남짓)',s.length>=2&&s.every(q=>{const z=(Z('S06-10').solid||[]).find(b=>q.x>=b[0]&&q.x<=b[2]&&q.y>=b[1]&&q.y<=b[3]);return z&&Math.max(z[2]-z[0],z[3]-z[1])>=3.6;}),s);}
// ---- S05-5 불타는 관사 ---------------------------------------------------------------------------------
{const k='S05-5',w=P(k,/^s5_burnwin/),f=P(k,/^s5_(fire|winfire)\d/).filter(q=>q.o.w),sets=w.map(q=>f.filter(a=>Math.hypot(a.x-q.x,a.y-q.y)<=.95)),sig=w.map((q,i)=>sets[i].map(a=>a.k.replace(/_?[a-f]$/,'')+(a.o.alt?'~':'')+Math.round(10*((a.x-q.x)+(a.y-q.y)))+'/'+a.o.up).join('|')),hang=D.hang;
 ok('관사: 창마다 불이 있고, 불의 짜임이 창 셋 가운데 하나 꼴로도 되풀이되지 않는다',w.length>=8&&sets.every(s=>s.length>=1)&&new Set(sig).size>=4,sig);
 ok('관사: 불밑이 창턱에 닿는다 — 창 아래쪽 넷 가운데 하나 안에서 타오른다',w.length>=8&&sets.every((s,i)=>s.some(a=>a.o.up<=w[i].o.up+.25*41.64*1.9)),w.map((q,i)=>[q.o.up,...sets[i].map(a=>a.o.up)]).slice(0,4));
 ok('관사: 타다 남은 불씨는 바닥 그림이 아니라 불 곁의 깔개로만 있다',decal(k,/embers/).length>=5&&decal(k,/embers/).every(d=>P(k,/^s5_(fire|burn)/).some(q=>far(mid(d),q)<=2.6)),decal(k,/embers/).length);}
// ---- S05-4 눈 골목 -------------------------------------------------------------------------------------
{const k='S05-4',c=Z(k).cap?.color,rs=rooms(k),e=decal(k,/snowbank|wallsnow/),has=rs.filter(r=>e.some(d=>{const m=mid(d);return m.x>=r.x-1&&m.x<=r.x+r.w+1&&m.y>=r.y-1&&m.y<=r.y+r.h+1;}));
 ok('골목: 담 위에 눈이 얹혔다(담 윗면이 밝은 눈빛)',c!=null&&lum(c)>=120,c);
 ok('골목: 방의 열에 여덟 넘게 담 밑에 눈이 쌓였다',has.length>=rs.length*.8,[has.length,rs.length]);}
{const k='S05-6',r=rooms(k),last=r[r.length-1],q=P(k,/./).filter(p=>p.x>=last.x-1&&p.x<=last.x+last.w+1&&p.y>=last.y-1&&p.y<=last.y+last.h+1);ok('불탄 거리: 마지막 방이 비어 있지 않다(물건 여덟 넘게)',q.length>=8,q.length);}
{const c=P('S06-23',/^s6_hang_cable/),b=P('S06-23',/^s6_console/);ok('통제실: 늘어진 선이 조작반에 겹치지 않는다(화면 왼쪽·오른쪽으로 두 칸 넘게)',c.length>=3&&c.every(q=>b.every(a=>Math.abs((q.x-q.y)-(a.x-a.y))>=2||Math.abs(q.x+q.y-a.x-a.y)>=7)),c.map(q=>[q.x,q.y]));}
// ---- 눈빛 ----------------------------------------------------------------------------------------------
{const snow=/(snowbank|snowdune|wallsnow)/,all=['S06-18','S05-4'].flatMap(k=>decal(k,snow)),src=rd(path.join(SRC,'samong-set-r1620.js'));
 ok('눈빛: 흰 눈 깔개는 먹빛 종이색을 거치지 않는다(거치면 모래처럼 누렇게 가라앉는다)',all.length>=20&&all.every(d=>d[5]?.raw===1)&&/if\(o\.raw\)me\.userData\.r1055Skip=true/.test(src),all.length);
 ok('눈빛 회귀: 눈이 아닌 깔개는 그대로 먹빛을 거친다',['S06-3','S05-5','RC-5'].every(k=>decal(k,/./).every(d=>!d[5]?.raw)));}
console.log(bad?'R1630 심사 고침 '+bad+'/'+n+' 실패':'R1630 심사 고침 '+n+'/'+n+' 통과');process.exit(bad?1:0);
