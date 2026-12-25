// R1655 잠들지 못하는 마을(last302)의 기믹 '당겨진 실 베기': 싸움이 있는 본편 지역 가운데 기믹이 없던 단 한 곳.
//  근거: 사용자 2026-12-23 "모든 스토리모드 서사에맞게 보스가 공격하고 … 간단한 보스별기믹들도 서사에맞게 넣어줘", "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
//  정본: 주민들이 "보이지 않는 실에 끌리는 것처럼" 달려들고, 영웅은 "그 몸들을 조종하는 힘이 어디서 오는지" 찾으며 "죄 없는 주민들을 베어 넘기며" 가지 않는다. 고개를 들면 "썩어 가는 장승"이 보인다.
//  실제 코드를 가짜 게임(qa/r1640/world.cjs)에 올려 확인한다. 화면 검증 아님.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');const {world,C}=require('../r1640/world.cjs');const R=path.join(__dirname,'..','..');
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,400));}};const T=(m,f)=>{try{f();}catch(e){ok(m+' (예외)',false,String(e.stack).slice(0,300));}};
const Z='last302',MID='mb-last302-v31231',E1='l302-e1',E3='l302-e3';
const fight=(o={},zone=Z,id=MID)=>{const x=world({canon:true,zone,...o}),e=x.E.mk(id,17,15,{boss:false,midboss:true,cd:99});x.run(.1);return Object.assign(x,{e});};
const drop=(x,f,s=.9)=>{x.e.hp=x.e.maxHp*f;x.run(s);return x.g?.active?.();};
const stay=(x,q)=>{x.E.player.x=q.x+1;x.E.player.y=q.y;};
// ── 1) 표
T('표',()=>{const x=fight(),D=x.data,r=D.rowOf(Z);ok('마을에도 줄이 있다',!!r,r);if(!r)return;
 ok('주인공은 꼭두각시 실안개 하나',r.ids.join()===MID,r.ids);ok('실은 벤다',r.verb==='cut'&&r.n===1,r.verb);ok('화살표 이름은 아홉 글자 안, 다른 곳과 겹치지 않는다',r.label&&[...r.label].length<=9&&!Object.values(D.ROWS).concat(Object.values(D.DREAM)).some(q=>q.label===r.label),r.label);
 ok('보스 색은 #RRGGBB',/^#[0-9A-F]{6}$/i.test(r.tone),r.tone);
 const S=x.w.__STORYWORLD_STORY_CANON_R106__.zones[Z].blocks.flatMap(b=>b.paras.flatMap(p=>String(p).replace(/\s*\n\s*/g,' ').split(/(?<=[.?!…])\s+/)));const hit=r.lines.map(l=>S.filter(s=>l&&s.includes(l)));
 ok('문장 넷 모두 정본 이 지역의 문장 하나씩을 가리킨다',r.lines.length===4&&hit.every(h=>h.length===1),hit.map(h=>h.length));ok('네 문장이 서로 다르다',new Set(hit.map(h=>h[0])).size===4);
 const a=D.ART[r.art];ok('새 물건 그림이 있다',a&&fs.existsSync(path.join(R,'runtime-text',a.path))&&a.cell===288&&a.cols===6,a);ok('다른 지역의 물건을 빌리지 않는다',!Object.values(D.ROWS).concat(Object.values(D.DREAM)).some(q=>q.art===r.art||q.book?.some(b=>b.art===r.art)),r.art);
 ok('그림 이름에 다른 규칙이 잡는 낱말이 없다',a&&!/orbit|guard|aura|halo|shield|veil|cloak|hurt|heal|rain|mist|lantern|shrine|candle/i.test(a.path),a?.path);
 const files=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));ok('배포 목록에 그림이 있고 해시가 같다',a&&files.get(a.path)===crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',a.path))).digest('hex'),a?.path);});
T('그대로인 표',()=>{const x=fight(),D=x.data;ok('본편 표는 52줄 그대로, 마을은 따로 더한 줄',Object.keys(D.ROWS).length===52&&!(Z in D.ROWS)&&Object.keys(D.DREAM).length===21,Object.keys(D.ROWS).length);
 ok('다른 지역은 원래 줄을 그대로 준다',Object.keys(D.ROWS).every(z=>D.rowOf(z)===D.ROWS[z]&&D.rowOf({id:z,layer:'STORY'})===D.ROWS[z]));ok('없는 지역은 null',['ep1b06x','toString','constructor','',null,undefined].every(z=>D.rowOf(z)===null),[D.rowOf('toString'),D.rowOf('constructor')]);
 ok('마을을 바탕으로 쓰는 꿈 구역(S-05)은 꿈의 줄을 본다',D.rowOf({id:Z,layer:'DREAM',samongR103:{zone:'sz115-S05-6'}})===D.DREAM['sz115-S05-6']&&D.rowOf({id:Z,layer:'DREAM',samongR103:{zone:'sz115-S05-1'}})===null);
 ok('방으로 찾아도 같은 줄',D.rowOf({id:Z,layer:'STORY'})===D.rowOf(Z)&&!!D.rowOf(Z));});
// ── 2) 한 판
T('경계 65%·30%',()=>{const a=fight();ok('65.1% 에서는 나오지 않는다',!drop(a,.651));const g=drop(a,.65);ok('65% 가 되면 하나 나온다',g?.stage===1&&g.spots.length===1,g);ok('보스가 아닌 중간보스에게서',a.e.midboss&&!a.e.boss);
 ok('화살표가 물건을 가리킨다',/당겨진 실 베기/.test(JSON.stringify(a.nav.inspect().goals)),a.nav.inspect());
 a.g.finish();a.run(4);ok('풀고 나면 30.1% 까지는 다시 안 나온다',!drop(a,.301));ok('30% 에서 두 번째',drop(a,.3)?.stage===2);a.g.finish();a.run(6);ok('그 뒤로는 더 없다',!drop(a,.1));ok('오류 없음',!a.g.inspect().lastError&&a.g.inspect().stats.errors===0,a.g.inspect());});
T('베어서 푼다',()=>{const x=fight({auto:false}),g=drop(x,.65);if(!g)return ok('물건',false);const s=g.spots[0];let t=0;for(;t<8&&x.g.active();t+=.1){stay(x,s);x.E.attack(true);x.run(.1);}ok('칼로 몇 번 베면 끊긴다',!x.g.active()&&x.g.inspect().stats.solved===1&&x.g.inspect().stats.forced===0,[t,x.g.inspect().stats]);
 ok('실안개가 3초 멈춘다',x.e.r1640Open>x.E.time+1.5,[x.e.r1640Open,x.E.time]);});
T('한 판의 글',()=>{/* 글 상자는 한 번에 한 문장만 띄우므로 실제 싸움처럼 사이를 두고 본다 */const x=fight();x.E.player.hp=x.E.player.maxHp=1e6;x.E.hit(x.e,1);x.run(8);x.e.hp=640;x.run(6);x.g.finish();x.run(6);x.e.hp=290;x.run(7);x.g.finish?.();x.run(3);const at=[/^마치 보이지 않는 실에 끌리는 것처럼/,/조종하는 힘이 어디서 오는지 찾아 보았다/,/^죄 없는 주민들을 베어 넘기며/,/정작 얼굴은 그 사나운 움직임을/].map(r=>x.said.findIndex(t=>r.test(t)));
 ok('등장 → 물건이 나올 때 → 끊은 순간 → 30% 차례로 정본 문장이 뜬다',at.every((v,i)=>v>=0&&(!i||v>at[i-1])),[at,x.said]);ok('같은 문장이 두 번 나오지 않는다',x.said.every((t,i)=>x.said.indexOf(t)===i),x.said);ok('컷인은 한 번, 오류 없음',x.st.inspect().stats.cutins===1&&!x.st.inspect().stats.errors&&!x.g.inspect().stats.errors,x.st.inspect());});
// ── 3) 실에 끌리던 주민들도 함께 멈춘다
const near=(x,id,dx,dy,o={})=>x.E.mk(id,x.e.x+dx,x.e.y+dy,{boss:false,cd:.4,...o});
T('주민',()=>{const x=fight();x.w.walk=1;x.E.player.hp=x.E.player.maxHp=1e6;const a=near(x,E1,-3,2),b=near(x,E3,2,-3),far=near(x,E1,-9.5,8),wolf=near(x,'other-mob',-2,-2),dead=near(x,E1,1,1,{hp:0,spawnState:'dead',deadRecorded:true});drop(x,.65);if(!x.g.active())return ok('물건',false);x.g.finish();x.run(.1);const p=[a,b,wolf,far].map(q=>q.x);x.run(2);
 ok('끊는 순간 가까운 주민은 그 자리에 선다',a.x===p[0]&&b.x===p[1],[a.x-p[0],b.x-p[1]]);ok('주민이 아닌 몹은 그대로 움직인다',wolf.x-p[2]>1.5,wolf.x-p[2]);ok('7칸 밖의 주민은 그대로',far.x-p[3]>1.5,far.x-p[3]);ok('쓰러진 주민은 건드리지 않는다',!dead.r1640Open&&dead.hp===0,dead.r1640Open);
 const h=a.hp;x.E.hit(a,10);const h2=x.e.hp;x.E.hit(x.e,10);ok('멈춘 주민이 더 아프게 맞지는 않는다(빈틈은 실안개만)',near.length&&h-a.hp===10&&h2-x.e.hp>10,[h-a.hp,h2-x.e.hp]);
 const q=[a.x,b.x];x.run(3);ok('3초가 지나면 주민도 다시 움직인다',a.x-q[0]>1&&b.x-q[1]>1,[a.x-q[0],b.x-q[1]]);ok('오류 없음',!x.g.inspect().lastError,x.g.inspect().lastError);});
T('못 풀었을 때',()=>{const x=fight();x.E.room.difficultyR63='easy';/* R2510: 스스로 사라지는 것은 쉬움뿐이다 */x.w.walk=.01;x.E.player.hp=x.E.player.maxHp=1e6;const a=near(x,E1,-3,2);drop(x,.65);const g=x.g.active();if(!g)return ok('물건',false);x.run(40,E=>{E.player.x=x.e.x+3;E.player.y=x.e.y;x.e.hp=640;});ok('시간이 지나 사라지면 주민은 멈추지 않는다',x.g.inspect().stats.missed>=1&&!a.r1640Open,[x.g.inspect().stats,a.r1640Open]);});
T('다른 지역',()=>{const x=fight({},'dist01','mb-dist01-v31231'),id=x.data.ROWS.dist01.ids[0];x.e.nativeId=id;x.w.walk=1;x.E.player.hp=x.E.player.maxHp=1e6;const a=near(x,E1,-3,2);drop(x,.65);if(!x.g.active())return ok('물건',false);x.g.finish();x.run(.1);const p=a.x;x.run(2);ok('다른 지역에서는 둘레의 몹이 예전처럼 움직인다',a.x-p>1.5,a.x-p);});
// ── 4) 끄기·그림 없음·협동
T('안전 문',()=>{const off=fight({store:{'storyworld.r1640.gimmick':'{"on":false}'}});ok('끄면 나오지 않는다',!drop(off,.65),off.g.inspect().prefs);
 const none=fight({artReady:p=>!/strungpost/.test(p)});drop(none,.65,.9);none.run(3);ok('그림을 못 받아도 오류 없이 싸움이 이어진다',!none.g.inspect().lastError&&none.e.hp>0,none.g.inspect());
 const co=fight({coop:'host'});ok('멀티에서는 나오지 않는다',!drop(co,.65));
 const calm=fight({reduced:true});ok('움직임 줄이기에서도 풀 수 있다',!!drop(calm,.65)&&(calm.g.finish(),calm.run(1),calm.g.inspect().stats.solved===1));});
// ── 5) 실안개의 실(R981): 장승으로도 이어지고, 끊긴 동안에는 보이지 않는다
const puppet=(o={})=>{const lines=[],ctx={save(){},restore(){},beginPath(){this.a=null;},moveTo(x,y){this.a=[x,y];},quadraticCurveTo(a,b,x,y){lines.push([this.a,[x,y]]);},stroke(){}},store=new Map(Object.entries(o.store||{}));
 const w={},sb={window:w,localStorage:{getItem:k=>store.get(k)??null,setItem(){}},performance:{now:()=>0},ctx,time:20,room:{id:Z,enemies:[]},project:(x,y)=>({x:(x-y)*34,y:(x+y)*17}),console};if(o.active)w.__STORYWORLD_BOSS_GIMMICK_R1640__={active:o.active};
 vm.createContext(sb);vm.runInContext(C('midboss-puppet-r981.js'),sb);const e={id:'m',nativeId:MID,x:10,y:10,hp:5,spawnState:'active'},v=(id,x,y,q={})=>({id,nativeId:id,x,y,hp:5,spawnState:'active',...q});sb.room.enemies=[e,v(E1,12,10),v(E3,8,11)];return {P:w.__STORYWORLD_PUPPET_R981__,e,lines,sb};};
T('이어진 실',()=>{const a=puppet();ok('평소에는 주민 둘에게 실 두 가닥',a.P.threads(a.e)===2&&a.lines.length===2,a.lines.length);
 const b=puppet({active:()=>({phase:'live',spots:[{x:13,y:13,done:false}]})});ok('장승이 서 있으면 그쪽으로 한 가닥 더',b.P.threads(b.e)===3,b.lines);const L=b.lines.find(q=>Math.abs(q[1][0]-0)<1&&q[1][1]>17*26-80&&q[1][1]<17*26);ok('실 끝은 장승의 몸(발보다 위)에 닿는다',!!L,b.lines);
 const c=puppet({active:()=>({phase:'live',spots:[{x:13,y:13,done:true}]})});ok('이미 끊은 장승에는 잇지 않는다',c.P.threads(c.e)===2,c.lines.length);
 const d=puppet({active:()=>null});ok('물건이 없으면 예전 그대로',d.P.threads(d.e)===2);const z=puppet({active(){throw new Error('x');}});ok('기믹 쪽이 고장 나도 예전 그대로',z.P.threads(z.e)===2);
 const f=puppet();f.e.r1640Open=21;ok('끊긴 3초 동안에는 실이 없다',f.P.threads(f.e)===0&&!f.lines.length,f.lines.length);f.sb.time=21;ok('3초가 끝나는 순간 다시 이어진다',f.P.threads(f.e)===2);
 const g=puppet();g.e.hp=0;ok('쓰러지면 실이 없다(예전 그대로)',g.P.threads(g.e)===0);});
T('active 가 주는 자리',()=>{const x=fight();const g=drop(x,.65);if(!g)return ok('물건',false);const s=g.spots[0];ok('자리에 끊겼는지가 들어 있다',Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.done===false,s);});
// ── 6) 새로 꾸민 맵(R1620 사몽·R1740 본편)의 조형물은 room.props 밖에 있다: 물건이 그 속이나 바로 뒤에 놓이지 않는다
T('새 조형물과 겹치지 않기',()=>{/* 2026-12-24 휴대폰 화면: 장승이 생선 걸대와 장독대 사이에 끼어 섰다. 두 물건 모두 R1740 목록에만 있었다 */
 const set=(k,rows)=>({win:{[k]:{rowsOf:()=>({rows})}}}),K=['__STORYWORLD_STORY_SET_R1740__','__STORYWORLD_SAMONG_SET_R1620__'],where=(o,z=Z,id=MID)=>drop(fight(o,z,id),.65)?.spots[0];
 const ZS=[[Z,MID],['dist00','dist00-boss'],['dist06',world({files:['boss-gimmick-data-r1640.js']}).data.ROWS.dist06.ids[0]]],bad=[];let k=0;
 for(const [z,id] of ZS)for(const key of K)for(const [dx,dy,h] of [[.4,.3,93],[1.2,1.2,71],[-1.2,-1,93],[2.4,2,110]]){const f=where({},z,id);if(!f){bad.push([z,'기준 없음']);continue;}const q={x:f.x+dx,y:f.y+dy,height:h,up:0},s=where(set(key,[q]),z,id);k++;if(!s){bad.push([z,key,'없음']);continue;}const g=Math.hypot(s.x-q.x,s.y-q.y),u=q.x-s.x,v=q.y-s.y;if(g<1.6||u+v>0&&u+v<h/14&&Math.abs(u-v)<.8+h*.0145)bad.push([z,key,dx,dy,+g.toFixed(2)]);}
 ok('조형물 바로 앞뒤나 1.6칸 안에는 놓지 않는다',k===24&&!bad.length,[k,bad.length,bad.slice(0,5)]);
 const f=where({}),same=o=>{const s=where(o);return !!s&&Math.hypot(s.x-f.x,s.y-f.y)<.01;};ok('낮은 물건(키 40 이하)과 천장에 매달린 것은 자리를 막지 않는다',same(set(K[0],[{x:f.x+.4,y:f.y+.3,height:40,up:0}]))&&same(set(K[0],[{x:f.x+.4,y:f.y+.3,height:93,up:60}])));
 ok('목록이 비었거나 고장 나도 예전 자리 그대로',same(set(K[0],[]))&&same({win:{[K[0]]:{rowsOf:()=>null}}})&&same({win:{[K[0]]:{rowsOf(){throw new Error('x');}}}})&&same(set(K[0],[null,{x:NaN,y:1,height:90}])));});
// ── 7) 물건 밑동: 3D 기록기는 물건 그림을 발 자리에 세우므로 발 줄 아래쪽(받침 앞쪽·앞쪽 말뚝)은 바닥 속으로 들어가 반듯하게 잘린다 → 그 아래쪽만 바닥에 눕힌다
T('밑동',()=>{/* 가짜 게임의 그리기 기록(drawn)을 진짜 기록기(DrawCommands.drawImage)와 같은 모양의 명령으로 옮겨 준다 */
 const look=(zone,id,o={},k=1)=>{const x=fight(o,zone,id),D=x.data,ctx=vm.runInContext('ctx',x.c),E=x.E;const g=drop(x,.65);const base=E.drawn.push;let own=null;E.drawn.push=function(...a){for(const d of a){if(d.scope)own=d.scope;else if(d.art&&own){const A=Object.values(D.ART).find(q=>q.path===d.art),w=d.h,t=d.y-d.h*A.py/A.cell,l=d.x-d.h*A.px/A.cell;ctx.commands.push({kind:'image',key:'r329:shadow:'+own.id+':0',order:ctx.commands.length,owner:{id:'r329:shadow:'+own.id.replace(/^prop:/,''),kind:'effect',groundAligned:true,r329Shadow:true},sourcePath:'http://x/'+d.art,sourceRect:d.rect.slice(),points:[[l,t],[l+w,t],[l+w,t+w],[l,t+w]],style:{globalAlpha:.2}});ctx.commands.push({kind:'image',key:own.id+':0',order:ctx.commands.length,owner:{...own},sourcePath:'http://x/'+d.art,sourceRect:d.rect.slice(),imageSize:[1728,1152],points:[[l,t],[l+w,t],[l+w,t+w],[l,t+w]],style:{globalAlpha:d.alpha}});}}return base.apply(this,a);};
  E.draw();const C=ctx.commands.filter(c=>c.kind==='image');return {x,g,D,C,A:D.artOf?.(D.rowOf(zone)),body:C.filter(c=>c.owner.bodyPath&&c.sourcePath.endsWith(c.owner.bodyPath)&&!c.owner.groundAligned),flat:C.filter(c=>c.owner.groundAligned&&!c.owner.r329Shadow),shade:C.filter(c=>c.owner.r329Shadow)};};
 const q=look(Z,MID),b=q.body[0],f=q.flat[0],y=b&&q.x.E.pr(b.owner.x,b.owner.y).y;ok('물건이 그려진다',q.body.length===1,[!!q.g,q.C.length]);if(!b)return;
 ok('선 그림은 발 줄에서 끝난다',b.points[2][1]<=y+.01&&b.points[2][1]>y-1.5&&b.points[3][1]===b.points[2][1],[b.points[2][1],y]);
 ok('발 줄 아래쪽은 바닥에 눕힌다',!!f&&f.owner.groundAligned===true&&!f.owner.bodyPath&&f.points[0][1]===b.points[2][1],f&&[f.points,f.owner]);if(!f)return;
 ok('두 쪽이 한 칸을 빈틈없이 나눈다',b.sourceRect[3]+f.sourceRect[3]===288&&f.sourceRect[1]===b.sourceRect[1]+b.sourceRect[3]&&f.sourceRect[0]===b.sourceRect[0]&&f.sourceRect[2]===288&&b.sourceRect[2]===288,[b.sourceRect,f.sourceRect]);
 const H=c=>(c.points[2][1]-c.points[0][1])/c.sourceRect[3];ok('배율이 같아 그림이 늘어나지 않는다',Math.abs(H(b)-H(f))<1e-6&&Math.abs((b.points[1][0]-b.points[0][0])/288-H(b))<1e-6,[H(b),H(f)]);
 ok('투명도가 같고 열쇠·이름은 서로 다르다',f.style.globalAlpha===b.style.globalAlpha&&f.key!==b.key&&f.owner.id!==b.owner.id,[f.key,b.key]);ok('자리는 같은 물건',f.owner.x===b.owner.x&&f.owner.y===b.owner.y);
 /* 그림 둘레의 아주 옅은 번짐(알파 1/255~)도 깊이를 쓴다 → 나중에 그린 그림자가 그 자리에서 비어 네모난 밝은 띠가 됐다. 3D 는 order 순서로 그리고 선 몸은 0 이다 */
 ok('그림자는 선 그림보다 먼저 그린다',q.shade.length>=1&&q.shade.every(c=>c.order<0&&c.order>-1),q.shade.map(c=>c.order));ok('그림자는 자리·모양이 그대로다',q.shade.every(c=>c.sourceRect[3]===288&&c.points[2][1]-c.points[0][1]===c.points[1][0]-c.points[0][0]||Math.abs((c.points[2][1]-c.points[0][1])-(c.points[1][0]-c.points[0][0]))<1e-6));
 let bad=[],k=0;const D=q.D;for(const z of Object.keys(D.ROWS)){const r=D.ROWS[z];if(!r?.ids?.length)continue;let w;try{w=look(z,r.ids[0]);}catch(e){bad.push([z,String(e).slice(0,60)]);continue;}if(!w.body.length)continue;k++;for(const c of w.body){const y=w.x.E.pr(c.owner.x,c.owner.y).y;if(c.points[2][1]>y+.01)bad.push([z,+(c.points[2][1]-y).toFixed(1)]);}if(w.flat.filter(c=>/^prop:/.test(c.owner.id)).length!==w.body.length)bad.push([z,'눕힌 수',w.flat.length,w.body.length]);}
 ok('본편 모든 기믹 물건의 선 그림이 바닥 아래로 내려가지 않는다',k>=30&&!bad.length,[k,bad.length,bad.slice(0,4)]);
 {const x=fight();drop(x,.65);let e=null;try{x.E.draw();}catch(v){e=String(v);}const st=x.g.inspect();ok('경계: 그리기 명령이 없는 2D 화면에서도 그대로 한 번 그린다',!e&&!st.lastError&&x.E.drawn.filter(d=>d.art&&d.art.includes('strungpost')).length===1,[e,st.lastError]);}});
// ── 8) 배선
T('배선',()=>{const yml=fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8');ok('배포 검사에 이 파일이 있다',yml.includes('r96/qa/r1655/r1655-cpu-check.cjs'));
 for(const f of ['boss-gimmick-data-r1640.js','boss-gimmick-r1640.js','midboss-puppet-r981.js'])ok(f+' 배포 사본이 원본과 같다',fs.readFileSync(path.join(R,'runtime-text',f),'utf8')===C(f));});
console.log(JSON.stringify({pass:!bad,checks:n,failed:bad}));process.exit(bad?1:0);
