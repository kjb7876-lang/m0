// R1740 지역마다 제 문 — CPU 검사(화면 검증 아님).
//  62개 지역의 진행 문이 모두 같은 참나무 문짝이라 병원·공장·꿈속에도 중세 나무문이 섰다. 서사에 맞춰 꾸민 지역은 꾸밈 자료(zone.door)의 제 문짝을 쓴다.
//  문이 열리고 닫히는 판정·폭·길찾기는 그대로(그림만 바꾼다). 그림이 아직 안 읽혔거나 꺼 두었으면 예전 문짝.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process');
const {ROOT,src,engine}=require('./lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const WANT=['hando01','hando02','hando03','murder01','murder02','murder04','murder03','cult01','cult02','cult05','cult06','cult03','cult04','kair01','kair04','kair05','kair06','kair07','kair08','kair09','kair10','kair02','kair03','last304','last305','last301','last303','u203','u206','u205','u204','u202','u201','ep1b09','ep1b08','ep1b07','ep1b06','ep1b06b','ep1b05','ep1b04','ep1b03','ep1b02','ep1b01','ep1a11','ep1a10','ep1a09b','ep1a09','dist06','dist05','dist04','dist03','dist02','dist01','dist00'];
const E=engine(),D=E.A.data,Z=D.zone,file=p=>path.join(ROOT,'r96/runtime-text',p),has=Object.keys(Z).filter(id=>Z[id].door);
ok('1~8부 쉰네 지역에 제 문 그림이 있다',WANT.every(id=>Z[id]?.door),WANT.filter(id=>!Z[id]?.door));
ok('두 지역이 같은 문을 쓰지 않는다',new Set(has.map(id=>Z[id].door)).size===has.length&&has.length>=6,has.length);
const bytes=has.map(id=>fs.existsSync(file(Z[id].door))?fs.readFileSync(file(Z[id].door)):Buffer.alloc(0));
ok('문 그림 파일이 있고 서로 다른 그림이다',bytes.every(b=>b.length>8000)&&new Set(bytes.map(b=>b.toString('base64'))).size===has.length,has.filter((id,i)=>bytes[i].length<=8000));
let size=null;try{size=JSON.parse(execFileSync('python3',['-c','import json,sys\nfrom PIL import Image\nprint(json.dumps([[*Image.open(f).size,min(Image.open(f).convert("RGBA").getchannel("A").getextrema())] for f in sys.argv[1:]]))',...has.map(id=>file(Z[id].door))]).toString());}catch(e){size=String(e).slice(0,200);}
ok('정면 쌍문 한 장(1024×704, 가운데가 이음매, 비치는 곳 없음)',Array.isArray(size)&&size.length>=6&&size.every(s=>s[0]===1024&&s[1]===704&&s[2]===255),size);
// 문 양식 표(R832)와 함께 돌려 본다
function theme(o={}){const want=[],im={naturalWidth:1024,naturalHeight:704},e=engine(o.set||{}),store=o.off?{'storyworld.r832.doors':'{"on":false}'}:{};
 const g={console,Math,Object,JSON,Set,Map,localStorage:{getItem:k=>store[k]||null,setItem(){}},readyImage:p=>(o.ready??true)?{image:im,p}:null,addImage:p=>want.push(p)};g.window=g;if(!o.bare)g.__STORYWORLD_STORY_SET_R1740__=e.A;vm.createContext(g);vm.runInContext(src('doors-theme-r832.js'),g);return{want,leaf:r=>g.__STORYWORLD_DOOR_THEME_R832__.leaf(r)};}
const room=id=>({id,layer:'STORY'});
{const t=theme();const L=WANT.map(id=>t.leaf(room(id)));ok('그 지역에 들어가면 제 문짝이 나온다',L.every((l,i)=>l&&l.family==='r1740:'+WANT[i]&&l.images.length===1&&Math.abs(l.aspect-(1024/704)/(Math.sqrt(1.5)/Math.sqrt(1.25)))<1e-9),L.map(l=>l&&l.family));
 ok('제 문이 없는 지역은 예전 규칙 그대로(조선 마을은 조선 판문, 나머지는 원래 문짝)',t.leaf(room('last302'))?.family==='A'&&t.leaf(room('ep1a08'))===null);ok('이야기 지역이 아니거나 방이 없으면 null',t.leaf({id:'cult01',layer:'DREAM'})===null&&t.leaf(null)===null);}
{const t=theme({ready:false});ok('그림이 아직이면 읽기만 부탁하고 예전 문짝',t.leaf(room('cult01'))===null&&t.want.length===1&&t.want[0]===Z.cult01?.door,t.want);}
ok('꾸밈을 끄면 예전 문짝',theme({set:{off:true}}).leaf(room('cult01'))===null);ok('문 양식을 끄면 예전 문짝',theme({off:true}).leaf(room('cult01'))===null);ok('꾸밈 모듈이 없어도 멈추지 않는다',theme({bare:true}).leaf(room('cult01'))===null);
// 문틀: 반반으로 갈린 벽 그림(cult05)은 어두운 벽돌 쪽만
{const f=D.look.ep1b06b?.frame;ok('눈보라 속의 소년은 문틀을 통나무 자리에서만 뜬다(벽 그림 맨 위 빈 띠·눈 줄·창문을 떠서 새까만 판으로 보이지 않게)',Array.isArray(f)&&f.length===4&&f[0]>=1400&&f[0]+f[2]<=2048&&f[1]>=500&&f[1]+f[3]<=950&&f[2]>=200&&f[3]>=200,f);}
{const f=D.look.cult05?.frame;ok('두 현실의 집은 문틀을 한쪽 벽에서만 뜬다(흰 띠가 문 위에 남지 않게)',Array.isArray(f)&&f.length===4&&f[0]>=1024&&f[0]+f[2]<=1024+512&&f[1]>=0&&f[1]+f[3]<=1024,f);ok('문틀 굽기가 그 자리를 쓴다',/bakeFrame\(row\.image,path,spec\.frame\)/.test(src('world-tiles-r118.js')));}
// 문틀은 화면에 보이는 벽과 같은 결·같은 빛깔: 벽 그림을 지역 밝기 → 수묵 → 지역 빛깔 차례로 똑같이 거쳐 굽는다
{const baked=[],mk=(px,all=px)=>{const e=engine({pre:sb=>{sb.readyImage=p=>px?{image:{width:2048,height:1024,p}}:null;sb.document.createElement=()=>{const c={width:0,height:0,getContext:()=>({drawImage(...a){c.from=a;},getImageData:(x,y,w,h)=>({data:Uint8ClampedArray.from({length:w*h*4},(_,i)=>i%4===3?255:w<128?all:px)}),putImageData:d=>{c.out=[...d.data.slice(0,3)];baked.push(c);}})};return c;};
   const s2={console,Math,JSON,Object,Number,String,Array,WeakMap,WeakSet,Map,Set,isFinite,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:()=>null,addEventListener(){},readyState:'complete'},addEventListener(){},setTimeout,setInterval:()=>0,room:null};s2.window=s2;vm.createContext(s2);vm.runInContext(src('ink-wash-r1055.js'),s2);sb.__STORYWORLD_INK_WASH_R1055__=s2.__STORYWORLD_INK_WASH_R1055__;}});return e;};
 const R0=id=>({id,layer:'STORY',exploration:{planR1740:id},props:[]}),e=mk(110),F=e.A.frame,a=F?.(R0('cult01')),b=F?.(R0('cult02'));
 ok('꾸민 지역의 문틀은 그 지역 벽 그림에서 뜬다',a?.path===D.look.cult01.dir+D.look.cult01.file+'.webp'&&a.image&&a.rect?.[2]===a.image.width&&a.rect[3]===a.image.height,a&&{p:a.path,r:a.rect});
 const q=(c,h)=>c&&h&&(()=>{const n=c.out.map((v,i)=>v/h[i]);return Math.max(...n)-Math.min(...n)<Math.max(...n)*.2;})();
 ok('문틀 빛깔 = 그 지역 빛깔(붉은 회당은 붉게, 배양 공장은 푸르게)',!!a&&!!b&&q(a.image,Z.cult01.hue)&&q(b.image,Z.cult02.hue)&&a.image.out[0]>a.image.out[1]*1.2&&b.image.out[1]>b.image.out[0]*1.1,[a?.image.out,b?.image.out]);
 ok('같은 지역은 한 번만 굽는다',!!F&&(()=>{const n=baked.length;F(R0('cult01'));F(R0('cult01'));return baked.length===n;})());
 ok('화면 빛깔 그대로 굽고 색을 또 곱하지 않는다',a?.tint===0xffffff);
 {const v=(p,q)=>mk(p,q).A.frame?.(R0('cult01'))?.image.out?.[0];ok('뜬 자리가 벽 전체보다 어두우면 벽 밝기로 맞춘다(시커먼 문틀 방지), 한도 안에서',v(50,110)>v(50,50)*1.15&&v(110,60)<v(110,110)&&Number.isFinite(v(1,255)),[v(50,50),v(50,110),v(110,110),v(110,60)]);}
 // 바깥 지역: 문이 흙 언덕에 오려 붙은 단색 판으로 보이지 않게, 어두운 나무 기둥 결에 지역 빛깔만 옅게
 {const OUT=['last302','last303','last304','last305','dist00','dist01','dist02','dist04'],fr=OUT.map(id=>[id,F?.(R0(id))]),post='assets/r1740/doors/post-wood.webp';
  ok('바깥 여덟 지역의 문틀은 나무 기둥 그림에서 뜬다',fr.every(([,f])=>f?.path===post&&f.tint===0xffffff),fr.map(([k,f])=>[k,f?.path]));
  ok('바깥 문틀은 어디서나 나무빛이다(붉은 기가 푸른 기보다 짙고, 지역 빛깔로 물든 판이 아니다)',fr.every(([,f])=>f&&f.image.out[0]>f.image.out[2]*1.08&&f.image.out[1]>f.image.out[2]&&f.image.out[1]<f.image.out[0]*1.05),fr.map(([k,f])=>[k,f?.image.out]));
  ok('그래도 지역마다 빛깔이 조금 다르다',new Set(fr.map(([,f])=>f?.image.out?.join())).size>=6,fr.map(([,f])=>f?.image.out));
  ok('실내 지역은 지금처럼 제 벽 그림에서 뜬다',['cult01','kair05','u205','ep1b01'].every(id=>F(R0(id))?.path!==post));
  ok('나무 기둥 그림이 아직이면 넘긴다',mk(0).A.frame(R0('last303'))===null);ok('나무 기둥 그림 파일이 있다',fs.existsSync(file(post))&&fs.statSync(file(post)).size>8000);
  ok('나무 기둥 그림도 미리 읽어 둔다',/POSTS\.has\([^)]*\)\?\[POST\]/.test(src('story-set-r1740.js')));}
 ok('벽 그림이 아직이면 넘긴다(예전 문틀이 답한다)',(()=>{const g=mk(0).A.frame;return!!g&&g(R0('cult01'))===null;})());
 ok('꾸미지 않은 지역·빈 방이면 넘긴다',!!F&&F(R0('last302x'))===null&&F(null)===null);
 ok('문틀 훅이 이 지역의 답을 가장 먼저 쓴다',/art\(r\)\{let a=null;try\{a=window\.__STORYWORLD_STORY_SET_R1740__\?\.frame\?\.\(r\)\|\|null;/.test(src('world-tiles-r118.js')));}
// 벽 그림보다 문이 먼저 그려지면 옛 벽 색(청록)이 재질에 굳어, 그림이 온 뒤에도 문 위에 청록색 판으로 남았다 → 색은 장면마다 맞춘다
{const calls=[];class CS{material(){return{color:{hex:0xffffff,setHex(v){this.hex=v;}},userData:{}};}applySpatialPolicy(row){calls.push(row);}}
 const g={console,Math,Number,JSON,Set,Map,WeakMap,Object,Array,Error,Promise,setTimeout,localStorage:{getItem:()=>null},ctx:{},W:9,H:9,TILE:34,zoom:1,project:()=>({x:0,y:0}),player:{},solo:()=>true,readyImage:()=>null,addImage(){},ensureImages:async()=>{},regionById:{},compileWorld(){},enterRegion:async()=>{},restoreSave:async()=>{},drawProp(){},StoryArtR74:{atlases:{props:{path:'p',cells:[]}}},room:null,layer:'STORY',__STORYWORLD_WORLD_R74__:{isOpen:()=>false},StoryPhase1:{CommandScene:CS}};g.window=g;vm.createContext(g);vm.runInContext(src('world-doors-r83.js'),g);
 const c=tint=>({kind:'image',owner:{r83WardDoor:true,r83WallTint:tint}}),k=new CS(),row={mesh:{material:k.material(c(0x698c91)),renderOrder:0}};k.applySpatialPolicy(row,c(0x698c91));const h0=row.mesh.material.color.hex;k.applySpatialPolicy(row,c(0xffffff));
 ok('벽 그림이 늦게 와도 문틀 색이 따라 바뀐다(청록색 판이 남지 않는다)',h0===0x698c91&&row.mesh.material.color.hex===0xffffff,[h0,row.mesh.material.color.hex]);
 const leaf={mesh:{material:{color:{hex:7,setHex(v){this.hex=v;}}}}};k.applySpatialPolicy(leaf,{kind:'image',owner:{r83WardDoor:true}});ok('문짝 색은 건드리지 않는다',leaf.mesh.material.color.hex===7);
 const other={mesh:{material:{color:{hex:7,setHex(v){this.hex=v;}}}}};k.applySpatialPolicy(other,{kind:'image',owner:{r83WallTint:5}});ok('문이 아닌 것은 건드리지 않는다',other.mesh.material.color.hex===7);}
ok('배포 연결: CI 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1740/r1740-doors-cpu-check.cjs'));
const f=rows.filter(x=>!x).length;console.log(`R1740 doors cpu: ${rows.length-f}/${rows.length} passed`);process.exit(f?1:0);
