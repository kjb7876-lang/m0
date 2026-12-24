// R1654 고유 스킬이 없던 중간보스 둘(꼭두각시 실안개·최초명령 코어 오염체), 3D 머리에 맞춘 이름 줄, 중간보스 몸을 가로지르던 단상 안내.
//  근거: 사용자 2026-12-10 "모든 보스들은 각자 고유의 프레임애니메이션 스킬이 1개이상은 있어야함", 2026-12-23 "모든 스토리모드 서사에맞게 보스가 공격하고 프레임애니메이션스킬 사용하도록".
//  실제 코드를 가짜 게임(qa/r1640/world.cjs)과 진짜 three.js 뼈대에 올려 확인한다. 화면 검증 아님.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const {world,C}=require('../r1640/world.cjs');const R=path.join(__dirname,'..','..'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,400));}};const T=(m,f)=>{try{f();}catch(e){ok(m+' (예외)',false,String(e.stack).slice(0,300));}};
// ── 1) 두 중간보스의 고유 스킬
const NEW={'mb-last302-v31231':{art:'strung-puppet',shape:'wall',kind:'flood',zone:'last302'},'mb-kair01-v31231':{art:'blackened-core',shape:'expand',kind:'bomb',zone:'kair01'}},ids=Object.keys(NEW);
const OLD=['boss-gimmick-data-r1640.js','boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','boss-signature-r1642.js','samong-boss-dots-r1464-data.js','samong-boss-own-r1464.js'],ALL=[...OLD,'boss-signature-r1647.js'];
const api=x=>x.w.__STORYWORLD_BOSS_IDENTITY_R1346__,row=(x,id)=>api(x).table().find(r=>r.id===id),sheet=(x,id)=>{const s=row(x,id)?.sig;return s&&api(x).sheetOf(s.sheet);},mk=(files=ALL,o={})=>{const x=world({canon:true,files,...o});x.run(.2);return x;};
T('표',()=>{const x=mk(),was=mk(OLD);const rows=api(x).table(),before=new Set(api(was).table().map(r=>r.id));ok('늘어난 줄은 이 둘뿐',rows.filter(r=>!before.has(r.id)).map(r=>r.id).sort().join()===[...ids].sort().join(),rows.filter(r=>!before.has(r.id)).map(r=>r.id));
 const labels=rows.filter(r=>r.sig).map(r=>r.sig.label||r.sig.why);
 for(const id of ids){const w=NEW[id],s=sheet(x,id),r=row(x,id);
  ok(id+' 새 시트(24칸·256px·초당 16칸)',s?.path==='assets/r1647/'+w.art+'.webp'&&s.n===24&&s.cols===6&&s.cell===256&&s.fps===16&&s.py===200&&s.tail===12&&fs.existsSync(path.join(R,'runtime-text',s.path)),s);
  ok(id+' 폭과 키를 잰 값으로',s&&s.scale>=1&&s.scale<=2.6&&s.tall>=1&&s.tall<=3,s);
  ok(id+' 못 받으면 이미 있는 그림',s&&!!api(x).sheetOf(s.alt)&&!/r1647/.test(api(x).sheetOf(s.alt).path)&&fs.existsSync(path.join(R,'runtime-text',api(x).sheetOf(s.alt).path)),s?.alt);
  ok(id+' 모양',r?.sig?.shape===w.shape,r?.sig);ok(id+' 다른 보스와 겹치지 않는 이름',(l=>l&&l.length<=12&&labels.filter(q=>q===l).length===1)(r?.sig?.label||r?.sig?.why),r?.sig);
  ok(id+' 피해·재사용은 다른 보스와 같은 기본값(따로 정하지 않는다)',r?.sig&&['dmg','cap','cd','first','hits'].every(k=>r.sig[k]===undefined),r?.sig);
  ok(id+' 재해 종류는 지금 그대로',r?.disaster===w.kind,r?.disaster);
  ok(id+' 투명도 규칙이 잘못 알아듣는 낱말 없음',!/orbit|guard|aura|halo|shield|veil|cloak|hurt|heal|rain|mist|lantern|shrine|candle/i.test(w.art));}
 const m=JSON.stringify(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')));ok('배포 목록에 새 그림 둘',ids.every(id=>m.includes('assets/r1647/'+NEW[id].art+'.webp')));
 ok('오류 없음',!x.w.__STORYWORLD_BOSS_SIGNATURE_R1647__.inspect().lastError);});
const go=(id,o={},files=ALL)=>{const x=mk(files,{zone:'dist00',...o}),p=x.E.player,e=x.E.mk(id,p.x+3,p.y,{cd:99,boss:false,midboss:true});x.E.hit(e,1);const h0=p.hp;api(x).cast(e);x.run(.75);x.E.drawn.length=0;x.E.draw();const img=x.E.drawn.map(q=>q.img||'');x.run(1);return {x,e,hit:h0-p.hp,img};};
T('쏘기',()=>{/* 맞는 횟수는 모양마다 다르므로 같은 모양을 쓰는 중간보스와 견준다 */const PEER={wall:'u201-mid',expand:'mb-dist02'};for(const id of ids){const peer=go(PEER[NEW[id].shape]),a=go(id),b=go(id,{artReady:p=>!/r1647/.test(p)});ok(id+' 쏘면 새 그림이 그려진다',a.img.some(p=>p.includes('r1647/'+NEW[id].art)),[...new Set(a.img)].slice(0,4));
  ok(id+' 새 그림을 못 받았으면 대신할 그림',!b.img.some(p=>/r1647/.test(p))&&b.img.some(Boolean),[...new Set(b.img)].slice(0,4));ok(id+' 피해는 같은 모양을 쓰는 중간보스와 같다',a.hit>0&&a.hit===peer.hit,[a.hit,peer.hit]);}});
T('경계: 보통 몹',()=>{const x=mk(),p=x.E.player,e=x.E.mk('mob-x',p.x+3,p.y,{cd:99,boss:false});ok('이름표가 다른 몹에게는 붙지 않는다',!api(x).spec(e),api(x).spec(e));});
T('끄기',()=>{const x=mk(ALL,{store:{'storyworld.r1647.signature':'{"on":false}'}}),was=mk(OLD);ok('끄면 두 줄도 없다',ids.every(id=>!row(x,id)),ids.map(id=>row(x,id)));ok('끄면 표가 예전 그대로',JSON.stringify(api(x).table())===JSON.stringify(api(was).table()));});
T('그대로인 것',()=>{const x=mk(),was=mk(OLD);const strip=r=>{const {sheet:_,temp,req,...s}=r.sig||{};return JSON.stringify([r.burst,r.r411,r.disaster,r.own,s]);};const b=Object.fromEntries(api(was).table().map(r=>[r.id,r]));const diff=api(x).table().filter(r=>b[r.id]&&strip(r)!==strip(b[r.id])).map(r=>r.id);ok('다른 보스의 이름·모양·피해·재해는 그대로',diff.length===0,diff);});
// ── 2) 단상 안내는 중간보스 몸에 걸리는 동안만 쉰다
const im={complete:true,width:100,height:100,naturalWidth:100,naturalHeight:100};
const pad=(at,o={})=>{/* 중간보스 하나와 단상 안내 한 줄. at = [발에서 오른쪽 px, 발에서 위 px] */const x=world({canon:true,...o});let pos=[...at],size=o.size||150;const e=x.E.mk('mid-x',17,15,{boss:false,midboss:true,cd:99,...o.foe});x.w.__at=()=>{const q=x.E.pr(17,15);return [q.x+pos[0],q.y-pos[1]];};x.w.__size=()=>size;x.w.__id=e.id;x.w.__im=im;
 vm.runInContext(`{const b=drawObjective;drawObjective=()=>{b();for(const t of ['C · 기억 표식','다음 기억 · 옥상'])ctx.commands.push({kind:'text',text:t,point:window.__at(),style:{globalAlpha:.9}});};const d=drawEnemy;drawEnemy=e=>{if(e.id===window.__id&&e.hp>0){const q=project(e.x,e.y),S=window.__size();ctx.commands.push({kind:'image',owner:{id:'enemy:'+e.id,kind:'enemy'},image:window.__im,sourcePath:'assets/mobs/x.webp',sourceRect:[0,0,100,100],points:[[q.x-S/2,q.y-S],[q.x+S/2,q.y-S],[q.x+S/2,q.y],[q.x-S/2,q.y]],style:{globalAlpha:1}});}d(e);};}`,x.c);
 const read=t=>vm.runInContext('ctx.commands.filter(c=>c.kind==="text"&&c.text==='+JSON.stringify(t)+').map(c=>c.style?.globalAlpha??1)[0]',x.c);const run=s=>{const v=[];for(let i=0;i<Math.round(s*60);i++){x.run(1/60);x.E.draw();v.push(read('C · 기억 표식'));}return v;};
 return {x,e,run,now:()=>read('C · 기억 표식'),other:()=>read('다음 기억 · 옥상'),move:(...p)=>{pos=p;},grow:s=>{size=s;}};};
T('안내',()=>{const a=pad([0,60]);a.run(1);ok('몸을 가로지르는 안내는 쉰다',a.now()===0,a.now());ok('다른 글은 그대로',a.other()===.9,a.other());
 const b=pad([0,-40]);b.run(1);ok('발아래로 비켜 있으면 보인다',b.now()===.9,b.now());const c=pad([220,60]);c.run(1);ok('옆으로 비켜 있으면 보인다',c.now()===.9,c.now());const d=pad([0,190]);d.run(1);ok('머리 위로 비켜 있으면 보인다',d.now()===.9,d.now());
 a.move(220,60);const back=a.run(2);ok('비키면 다시 보인다',back.at(-1)===.9,back.at(-1));ok('비키자마자 번쩍 켜지지 않는다(반 초 넘게 기다린다)',back.slice(0,28).every(v=>v===0),back.slice(0,30).findIndex(v=>v>0));
 const f=pad([0,60]);f.run(1);let flips=0,was=f.now()>0;for(let i=0;i<20;i++){f.move(i%2?0:220,60);for(const v of f.run(.2)){if((v>0)!==was){flips++;was=v>0;}}}ok('경계를 오가도 깜빡이지 않는다',flips===0,flips);
 const g=pad([0,60]);g.run(1);g.e.hp=0;g.run(1.2);ok('중간보스가 쓰러지면 다시 보인다',g.now()===.9,g.now());
 const h=pad([0,60],{foe:{midboss:false}});h.run(1);ok('보통 몹이 지나가는 것은 상관하지 않는다',h.now()===.9,h.now());const k=pad([0,60],{foe:{spawnState:'hidden'}});k.run(1);ok('아직 나타나지 않은 중간보스도 상관하지 않는다',k.now()===.9,k.now());
 const big=pad([0,170]);big.run(.5);const w0=big.now();big.grow(300);big.run(.5);ok('몸이 커지면 그 키로 잰다',w0===.9&&big.now()===0,[w0,big.now()]);});
// ── 3) 3D 로 보이는 보스의 이름은 3D 머리 위에
(async()=>{const T3=await import('file://'+path.join(R,'..','docs/vendor/three/build/three.module.js'));
/* 게임 화면에서 바로 잰 단위: 카메라를 마주 보는 판 위의 한 칸이 몇 px 인가(가로로 한 칸 = 대각선 (1,-1) 의 1/√2). 카드 카메라는 18도, 게임 카메라는 30도 내려다보고 둘 다 45도 돌아 있다(2026-12-24 게임 안 카메라 실측 39.1px = 34 × 확대 × √2) */
const W0=world({canon:true}),PX=(W0.E.pr(16,14).x-W0.E.pr(15,15).x)/Math.SQRT2,lookUp=d=>new T3.Vector3(0,1,0).applyEuler(new T3.Euler(-d*Math.PI/180,Math.PI/4,0,'YXZ')),CARD=lookUp(18),GAME=lookUp(30);
/* 뼈: 몸 → 머리 → 두건, 몸 → 날개. 상자 꼭짓점: 몸통 0~1.2, 머리 1.2~1.6, 두건 끝 1.8(뒤로 .1), 날개 끝 2.6(머리가 아님) */
const model=(o={})=>{const head9=o.head!==false,B={body:new T3.Bone(),head:new T3.Bone(),hood:new T3.Bone(),wing:new T3.Bone()};B.body.add(B.head,B.wing);B.head.add(B.hood);B.head.position.y=1.2;B.hood.position.y=.3;B.wing.position.y=1;const scene=new T3.Group(),g=new T3.Group();g.add(scene);scene.add(B.body);
 const V=[[0,0,0,0],[.2,1.2,.1,0],[-.2,1.2,-.1,0],[.1,1.6,.1,head9?1:0],[-.1,1.6,-.1,head9?1:0],[0,1.4,.12,head9?1:0],[0,1.8,0,head9?2:0],[.8,2.6,0,head9?3:0]],geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(V.flatMap(v=>v.slice(0,3)),3));geo.setAttribute('skinIndex',new T3.Uint16BufferAttribute(V.flatMap(v=>[v[3],0,0,0]),4));geo.setAttribute('skinWeight',new T3.Float32BufferAttribute(V.flatMap(()=>[1,0,0,0]),4));
 const mesh=new T3.SkinnedMesh(geo,new T3.MeshBasicMaterial());scene.add(mesh);scene.updateMatrixWorld(true);let reads=0;mesh.bind(new T3.Skeleton([B.body,B.head,B.hood,B.wing]));const get=geo.attributes.position.getX.bind(geo.attributes.position);geo.attributes.position.getX=i=>{reads++;return get(i);};
 const L={state:'ready',eid:null,quad:{visible:true},g,scene,mesh,scale:1.5,h:0,hv:0,target:3,A:{T:T3,bones:{head:B.head}},...o.L};const set=()=>{g.position.set(17,L.h+L.hv,15);scene.scale.setScalar(L.scale);g.updateMatrixWorld(true);};set();return {L,B,set,reads:()=>reads,/* 진짜 뼈대로 옮긴 점의 화면 높이(px) */px(list){const v=new T3.Vector3();return Math.max(...list.map(i=>{v.fromBufferAttribute(geo.attributes.position,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);return (GAME.y*(L.h+L.hv)+v.sub(g.position).dot(CARD))*PX;}));}};};
const HEAD=[3,4,5,6];
const fight=(m,o={})=>{const x=world({canon:true,...o}),row=x.data.ROWS[o.zone||'dist00'],e=x.E.mk(row.ids[0],17,15,{cd:99});m.L.eid=e.id;const api3={kinds:{other:'a',boss:'b'},live:k=>k==='boss'?m.L:k==='other'?{state:'loading'}:null};if(o.api!==false)x.w.__STORYWORLD_BOSS3D_R1590__=api3;const foot=()=>x.E.pr(e.x,e.y).y,name=()=>vm.runInContext('ctx.commands.filter(c=>c.kind==="text"&&c.text==='+JSON.stringify(e.name)+').map(c=>c.point[1])[0]',x.c);
 return {x,e,foot,api3,engine:()=>foot()-x.E.nameLine(e),up:()=>foot()-name(),go:(s,f)=>{const v=[];for(let i=0;i<Math.round(s*60);i++){f?.(i/60);m.set();x.run(1/60);x.E.draw();v.push(foot()-name());}return v;}};};
const above=(f,h)=>f.up()>=h+3&&f.up()<=h+12;
T('3D 이름',()=>{let m=model(),f=fight(m);const h=m.px(HEAD),wing=m.px([7]);f.go(1);ok('엔진 자리가 머리보다 높게 떠 있으면 머리 위로 내린다',f.engine()>h+12&&above(f,h),[f.up(),h,f.engine()]);ok('날개·무기 끝은 머리로 치지 않는다',wing>h+12&&f.up()<wing,[f.up(),wing]);
 ok('다른 글자가 비켜 설 자리도 그 줄이다',Math.abs(f.x.g.nameLine(f.e)-(f.foot()-f.up()))<3,[f.x.g.nameLine(f.e),f.foot()-f.up()]);ok('점 읽기는 모델마다 한 번(이어지는 장면에서 다시 훑지 않는다)',m.reads()<=8*4,m.reads());
 m=model({L:{scale:2.6}});f=fight(m);f.go(1);const tall=m.px(HEAD);ok('머리가 엔진 자리보다 높으면 위로 올린다',tall>f.engine()&&above(f,tall),[f.up(),tall,f.engine()]);
 m=model({L:{scale:2.2,hv:.4,h:.2}});f=fight(m);f.go(1);const fly=m.px(HEAD);ok('떠 있는 만큼(호버·들림) 함께 올라간다',above(f,fly),[f.up(),fly]);
 m=model({L:{scale:2.2}});f=fight(m);f.go(1);const still=f.up();m.B.body.position.y=.5;f.go(1);const up=m.px(HEAD);ok('몸을 일으킨 자세의 머리를 따라간다',up>still+12&&above(f,up),[f.up(),up,still]);
 m.B.body.position.y=0;m.B.body.rotation.z=1.2;const fall=f.go(.5);ok('숙이면 천천히 내려온다(초당 40px 까지)',fall.every((v,i)=>!i||fall[i-1]-v<=40/60+.01),fall.slice(0,3));f.go(6);const low=m.px(HEAD);ok('숙인 머리 위로 내려온다',above(f,low),[f.up(),low]);
 m=model({head:false,L:{scale:2.2}});f=fight(m);f.go(1);const all=m.px([0,1,2,3,4,5,6,7]);ok('머리 뼈에 붙은 점이 없는 모델(코어)은 몸 전체의 꼭대기로',above(f,all),[f.up(),all]);});
T('2D 와 3D 사이',()=>{let m=model({L:{quad:{visible:false}}}),f=fight(m);const base=f.engine();f.go(.5);ok('3D 가 아직 안 보이면 엔진 자리 그대로',Math.abs(f.up()-base)<1e-6,[f.up(),base]);const h=m.px(HEAD);m.L.quad.visible=true;f.go(.1);ok('몸이 3D 로 바뀌면 이름도 바로 옮긴다',above(f,h),[f.up(),h]);
 m.L.quad.visible=false;f.go(.1);ok('2D 로 돌아가면 바로 엔진 자리로',Math.abs(f.up()-base)<1e-6,[f.up(),base]);
 m=model();f=fight(m);m.L.eid='다른 보스';f.go(.5);ok('다른 보스의 3D 는 보지 않는다',Math.abs(f.up()-f.engine())<1e-6,[f.up(),f.engine()]);});
T('깨진 값',()=>{const same=(t,f)=>{f.go(.5);ok(t,Math.abs(f.up()-f.engine())<1e-6&&!f.x.g.inspect().lastError,[f.up(),f.engine(),f.x.g.inspect().lastError]);};let m=model();same('3D 쪽이 없어도 엔진 자리',fight(m,{api:false}));m=model();let f=fight(m);f.x.w.__STORYWORLD_BOSS3D_R1590__={kinds:{boss:'b'},live(){throw Error('x');}};same('3D 쪽이 깨져도 엔진 자리',f);
 m=model();f=fight(m);m.L.mesh=undefined;same('모델이 치워졌어도 엔진 자리',f);m=model();f=fight(m);m.set=()=>m.B.head.matrixWorld.elements.fill(NaN)&&m.B.hood.matrixWorld.elements.fill(NaN);same('뼈가 아직 안 놓였으면(NaN) 엔진 자리',f);
 m=model({L:{scale:60}});f=fight(m);f.go(1);ok('너무 큰 값이어도 120px 넘게 옮기지 않는다',f.up()-f.engine()<=120+1e-6&&Number.isFinite(f.up()),f.up()-f.engine());});
// ── 4) 배포 연결
for(const f of ['boss-gimmick-r1640.js','boss-signature-r1647.js'])ok('배포본과 원본이 같다 '+f,RT(f)===C(f));
ok('자동 검사에 들어 있다',/node r96\/qa\/r1654\/r1654-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'..','.github/workflows/pages.yml'),'utf8')));
console.log(`R1654 CPU ${n-bad}/${n} ok`);process.exit(bad?1:0);})();
