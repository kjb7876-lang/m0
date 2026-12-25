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
// 심사(12-24, 8.36): 흰옷 입은 인형 사이에 흰옷 입은 영웅이 묻힌다 → 영웅과 겹치는 인형은 .4 이하
T('영웅과 겹치는 인형',()=>{const look=(id,o={})=>{const x=mk(ALL,{zone:'dist00'}),p=x.E.player,e=x.E.mk(id,p.x+3,p.y,{cd:99,boss:false,midboss:true});api(x).cast(e);const at=o.away?[p.x+30,p.y+30]:null;x.run(.62);if(at){p.x=at[0];p.y=at[1];}x.E.drawn.length=0;x.E.draw();const h=x.E.pr(p.x,p.y),pic=x.E.drawn.filter(q=>q.img&&/r1647/.test(q.img)).map(q=>({alpha:q.alpha,dx:Math.abs(q.mid-h.x)}));return {pic,on:pic.filter(q=>q.dx<16),off:pic.filter(q=>q.dx>90)};};
 const a=look('mb-last302-v31231');ok('겹치는 인형이 있고 모두 .4 이하',a.on.length>0&&a.on.every(q=>q.alpha<=.4),a.on.map(q=>q.alpha));ok('겹치지 않는 인형은 또렷하다',a.off.length>0&&a.off.every(q=>q.alpha>=.95),a.off.map(q=>q.alpha));
 const b=look('mb-last302-v31231',{away:true});ok('영웅이 비켜나면 모두 또렷하다',b.pic.length>0&&b.pic.every(q=>q.alpha>=.95),b.pic.map(q=>q.alpha));
 const c=look('mb-dist02'),top=q=>Math.max(...q.map(v=>v.alpha));ok('다른 보스 그림은 예전처럼 가장 가까운 하나가 또렷하다',c.on.length>0&&top(c.on)>=.85,c.on.map(q=>q.alpha));});
// 심사 권고(12-24): 코어 몇 개가 벽 윗면에 서 보인다(벽 너머 옆방 바닥이 벽에 가려서) → 보스와 사이에 벽이 있는 자리에는 솟지 않는다
T('벽 너머',()=>{const spots=(id,wall)=>{const x=mk(ALL,{zone:'dist00',...(wall?{wall}:{})}),p=x.E.player,e=x.E.mk(id,p.x+3,p.y,{cd:99,boss:false,midboss:true});x.run(.1);api(x).cast(e);return {p,e,s:api(x).inspect().lastSpots.map(q=>[+(q[0]+p.x).toFixed(1),+(q[1]+p.y).toFixed(1)])};};
 const a=spots('mb-kair01-v31231'),far=Math.max(...a.s.map(q=>q[1])),y=(a.p.y+far)/2+.3,W=[0,y,30,y+.5],b=spots('mb-kair01-v31231',W);ok('벽이 없으면 벽 자리 너머에도 솟는다',a.s.some(q=>q[1]>y+.8),a.s);ok('벽 너머에는 솟지 않는다',b.s.length>0&&b.s.every(q=>q[1]<y),b.s);
 ok('벽 이쪽은 그대로 솟는다',b.s.length>=a.s.filter(q=>q[1]<y-3).length&&b.s.length>=3,[b.s.length,a.s.filter(q=>q[1]<y-3).length]);
 /* 카메라 쪽(화면 아래) 벽은 키(2.85칸)만큼, 화면에서 재면 대각선 약 3.4칸 뒤까지 바닥을 가린다. 영웅을 노리지 않는 자리 하나를 골라 그 앞 .5·1.2·2·3칸에 얇은 벽을 세운다 */
 const free=a.s.filter(q=>Math.hypot(q[0]-a.p.x,q[1]-a.p.y)>1.2).sort((m,n)=>n[1]-m[1])[0];
 for(const d of [.5,1.2,2,3]){const w=spots('mb-kair01-v31231',[0,free[1]+d,30,free[1]+d+.24]),left=w.s.filter(q=>q[1]>free[1]+d-3.1&&q[1]<free[1]+d&&Math.hypot(q[0]-w.p.x,q[1]-w.p.y)>1.2);ok('앞벽 '+d+'칸 뒤: 밑동이 벽에 가리는 자리에는 솟지 않는다',!left.length,left);ok('앞벽 '+d+'칸 뒤: 스킬은 그대로 나온다',w.s.length>=1,w.s);}
 {const w=spots('mb-kair01-v31231',[0,free[1]+4.5,30,free[1]+4.74]);ok('경계: 4.5칸 앞 벽은 가리지 않으니 그 자리를 남긴다',w.s.some(q=>Math.hypot(q[0]-free[0],q[1]-free[1])<.3),w.s);}
 const c=spots('mb-dist02',W);ok('다른 보스의 자리는 바꾸지 않는다',c.s.some(q=>q[1]>y+.8),c.s);});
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
/* 뼈: 몸 → 머리 → 두건, 몸 → 날개. 상자 꼭짓점: 몸통 0~1.2, 머리 1.2~1.6, 두건 끝 1.8(뒤로 .1), 날개 끝 2.6(머리가 아니고 이름 글자 폭 밖) */
const model=(o={})=>{const head9=o.head!==false,B={body:new T3.Bone(),head:new T3.Bone(),hood:new T3.Bone(),wing:new T3.Bone()};B.body.add(B.head,B.wing);B.head.add(B.hood);B.head.position.y=1.2;B.hood.position.y=.3;B.wing.position.y=1;const scene=new T3.Group(),g=new T3.Group();g.add(scene);scene.add(B.body);
 const V=[[0,0,0,0],[.2,1.2,.1,0],[-.2,1.2,-.1,0],[.1,1.6,.1,head9?1:0],[-.1,1.6,-.1,head9?1:0],[0,1.4,.12,head9?1:0],[0,1.8,0,head9?2:0],[2,2.6,0,head9?3:0],...(o.more||[])],geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(V.flatMap(v=>v.slice(0,3)),3));geo.setAttribute('skinIndex',new T3.Uint16BufferAttribute(V.flatMap(v=>[v[3],0,0,0]),4));geo.setAttribute('skinWeight',new T3.Float32BufferAttribute(V.flatMap(()=>[1,0,0,0]),4));
 const mesh=new T3.SkinnedMesh(geo,new T3.MeshBasicMaterial());if(o.see){mesh.material.alphaTest=.45;mesh.material.map={flipY:false,image:{width:64,height:64,see:o.see}};}scene.add(mesh);scene.updateMatrixWorld(true);let reads=0;mesh.bind(new T3.Skeleton([B.body,B.head,B.hood,B.wing]));const get=geo.attributes.position.getX.bind(geo.attributes.position);geo.attributes.position.getX=i=>{reads++;return get(i);};
 if(o.faces)geo.setIndex(o.faces);if(o.uv)geo.setAttribute('uv',new T3.Float32BufferAttribute(V.flatMap((_,i)=>o.uv[i]||[.9,.9]),2));const L={state:'ready',eid:null,quad:{visible:true},g,scene,mesh,scale:1.5,h:0,hv:0,target:3,A:{T:T3,bones:{head:B.head}},...o.L};if(o.mirror){L.card=true;L.A.mirror=o.mirror;}const set=()=>{g.position.set(17,L.h+L.hv,15);scene.scale.setScalar(L.scale);g.updateMatrixWorld(true);};set();return {L,B,set,reads:()=>reads,/* 진짜 뼈대로 옮긴 점의 화면 높이(px) */px(list){const v=new T3.Vector3();return Math.max(...list.map(i=>{v.fromBufferAttribute(geo.attributes.position,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);return (GAME.y*(L.h+L.hv)+v.sub(g.position).dot(CARD))*PX;}));}};};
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
// 심사(12-24, 8.36): 머리만 재니 타락천사 기사의 이름이 검은 날개 위에 얹히고, 발록은 칼끝이 글자에 닿았다 → 글자 폭 안에 든 날개·무기 끝도 잰다
T('날개와 무기',()=>{const S=1.5,half=f=>f.e.name.length*5.6,/* 화면에서 가로로 px 만큼 떨어지고 높이가 y 인 점 */tip=(px,y)=>{const d=px/(PX*Math.SQRT1_2)/S/2;return [d,y,-d,3];};let f0=fight(model()),W=half(f0);const run=(more,s=1,o={})=>{const m=model({more,...o}),f=fight(m);f.go(s);return {m,f,up:f.up(),head:m.px(HEAD),tip:m.px(more.map((_,i)=>8+i))};};
 const a=run([tip(W*.5,2.3)]);ok('글자 폭 안에 든 날개 끝 위로 올린다',a.tip>a.head+15&&above(a.f,a.tip),[a.up,a.head,a.tip]);const b=run([tip(W*.95,2.3)]);ok('글자 끝에 걸치는 날개도 잰다',above(b.f,b.tip),[b.up,b.tip]);
 const c=run([tip(W+12,2.3)]);ok('글자 폭 밖으로 벗어난 날개는 상관하지 않는다',above(c.f,c.head),[c.up,c.head,c.tip]);const d=run([tip(-W*.5,2.3)]);ok('왼쪽 날개도 같다',above(d.f,d.tip),[d.up,d.tip]);
 const e=run([tip(W*.5,1.2)]);ok('머리보다 낮은 어깨·날개는 상관하지 않는다',above(e.f,e.head),[e.up,e.head]);
 /* 성긴 면: 세 점이 모두 글자 폭 밖이어도 그 사이의 막은 글자를 가로지른다 */const n=8,g=run([tip(-W*2,2.2),tip(W*2,2.2),tip(W*2,.6)],1,{faces:[0,1,2,n,n+1,n+2]});ok('점이 성긴 넓은 막이 글자를 가로지르면 그 위로',above(g.f,g.tip),[g.up,g.head,g.tip]);
 /* 거울처럼 뒤집어 그리는 카드 */const h=run([tip(W*.5,2.3),tip(-(W+40),2.9)],1,{mirror:-1});ok('뒤집혀 보이는 카드에서도 글자 폭 안의 점만',h.up<h.m.px([9])-10,[h.up,h.m.px([8]),h.m.px([9])]);});
/* 원화를 오려 붙인 카드 보스(컨트롤러 따위)는 자락 둘레가 투명하다. 보이지 않는 곳은 머리도 날개도 아니다. see(u,v) = 그림의 그 자리가 보이는가 */
T('비치는 카드',()=>{const S=1.5,tip=(px,y)=>{const d=px/(PX*Math.SQRT1_2)/S/2;return [d,y,-d,3];},W=fight(model()).e.name.length*5.6;const run=(o,broken=false)=>{const m=model({mirror:1,...o}),f=fight(m),doc=vm.runInContext('document',f.x.c),make=doc.createElement;let im=null;
  doc.createElement=t=>{if(t!=='canvas')return make.call(doc,t);const c={width:0,height:0,getContext:()=>({clearRect(){},drawImage(i){if(broken)throw Error('SecurityError');im=i;},getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);for(let q=0;q<w*h;q++)d[q*4+3]=im?.see?.((q%w+.5)/w,(Math.floor(q/w)+.5)/h)?255:0;return {data:d};}})};return c;};f.go(1);return {m,f,up:f.up(),head:m.px(HEAD)};};
 const n=8,more=[tip(-W*2,2.2),tip(W*2,2.2),tip(W*2,.6)],faces=[0,1,2,3,4,6,n,n+1,n+2],uv={8:[0,0],9:[.4,0],10:[.4,1]},wing=(see,b)=>run({more,faces,uv,see},b);const a=wing(u=>u>.5);ok('투명한 자락은 이름을 밀지 않는다',above(a.f,a.head),[a.up,a.head,a.m.px([8,9])]);
 const b=wing(()=>true);ok('보이는 자락은 피한다',above(b.f,b.m.px([8,9])),[b.up,b.m.px([8,9])]);const c=wing(()=>true,true);ok('그림을 읽지 못하면 머리만 잰다',above(c.f,c.head)&&!c.f.x.g.inspect().lastError,[c.up,c.head,c.f.x.g.inspect().lastError]);
 const d=run({faces:[0,1,2,3,4,6],uv:{3:[.5,1],4:[.5,1],6:[.5,0]},see:(u,v)=>v>.5});ok('두건 끝이 투명하면 보이는 데까지만',above(d.f,(d.head+d.m.px([3,4]))/2)&&d.up<d.head+3,[d.up,d.head,d.m.px([3,4])]);});
T('휘두르는 무기',()=>{const S=1.5,m=model({more:[[0,1.5,0,3]]}),f=fight(m);f.go(1);const calm=f.up(),h=m.px(HEAD);ok('내린 칼은 이름을 밀지 않는다',above(f,h),[calm,h]);const up=()=>{m.B.wing.position.y=2.1;},dn=()=>{m.B.wing.position.y=1;};
 up();const quick=f.go(.5);dn();const after=f.go(.3);ok('휘두르느라 반 초 치켜든 칼에는 튀지 않는다',Math.max(...quick,...after)-calm<4,Math.max(...quick,...after)-calm);
 up();f.go(1.4);const hi=m.px([8]);ok('들고 버티는 칼은 피한다',hi>h+15&&above(f,hi),[f.up(),hi]);dn();const back=f.go(.5);ok('내린 뒤에는 천천히 돌아온다',back.every((v,i)=>!i||back[i-1]-v<=40/60+.01),back.slice(0,3));f.go(5);ok('제자리로 돌아온다',above(f,h),[f.up(),h]);
 const q=model({more:[[0,2.6,0,3]]}),g=fight(q);g.go(.05);ok('처음 나타날 때는 기다리지 않고 바로 비켜 선다',above(g,q.px([8])),[g.up(),q.px([8])]);
 const z=model({more:[[0,9,0,3]]}),k=fight(z);k.go(1);ok('아주 긴 무기에도 120px 넘게 옮기지 않는다',k.up()-k.engine()<=120+1e-6,k.up()-k.engine());});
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
