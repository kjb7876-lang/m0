/* R2760 무한생존 무대의 벽과 조형물(CPU: 실제 엔진을 Node 에서 돌려 무대를 하나씩 들어가 본다. 그림을 그려 본 것은 아니다).
   화면에 그리는 지형(엔진 loadDescriptor 가 읽는 __STORYWORLD_EXPLORATION__.layout)과 걸어 다니는 지형(room.exploration)이 같은 것이어야 한다. */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,700)));};
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();
 const R=JSON.parse(await h.run(`(async()=>{const V=__STORYWORLD_SURVIVAL_R600__,EX=()=>window.__STORYWORLD_EXPLORATION__,out={stages:[],story:[]};
  const ST=['dist00','ep1a10','ep1b06','kair01','murder02'];for(const id of ST)out.story.push([id,EX().layout(id)?.floorCells?.length||0]);
  out.start=String(await V.start('hwando','normal'));const ids=V.stageIds();out.ids=ids.length;out.state0=String(room&&room.id)+":"+V.active();
  for(let i=0;i<ids.length;i++){let e='';try{await V.qaGo(i);}catch(q){e=String(q).slice(0,90);}const L=room.exploration,D=EX().layout(room.id),W=L.walls,A=L.survivalR600?.arena,S=__STORYWORLD_STORY_SET_R1740__,m=A?S.rowsOf(room):null,q={i,key:ids[i],id:room.id,layer:room.layer,e,arena:!!A,same:D===L,dw:D?.walls?.length,w:W.length,rows:m?.rows.length||0,back:(m?.rows||[]).filter(p=>p.gy-A.y0<1.6||p.gx-A.x0<1.6).length,out:[],hung:[],hid:[],near:[],gap:[]};
   if(A){for(const p of m?.rows||[]){if(p.up){const w=W.some(w=>p.flip?Math.abs(w.x-p.gx)<=.6&&Math.abs(p.gy-w.y)<=w.depth/2:Math.abs(w.y-p.gy)<=.6&&Math.abs(p.gx-w.x)<=w.width/2);if(!w)q.hung.push([p.r1740,+p.gx.toFixed(1),+p.gy.toFixed(1)]);continue;}
     const f=p.foot.length?p.foot:[[0,0,0,0]],x0=Math.min(...f.map(v=>v[0]))+p.gx,x1=Math.max(...f.map(v=>v[2]))+p.gx,y0=Math.min(...f.map(v=>v[1]))+p.gy,y1=Math.max(...f.map(v=>v[3]))+p.gy;if(x0<A.x0+.05||y0<A.y0+.05||x1>A.x1-.05||y1>A.y1-.05)q.out.push([p.r1740,+p.gx.toFixed(1),+p.gy.toFixed(1)]);
     if(p.height>1.2&&(A.x1-p.gx<2.4||A.y1-p.gy<2.4)&&!p.up)q.hid.push([p.r1740,+p.gx.toFixed(1),+p.gy.toFixed(1)]);
     if(Math.hypot(p.gx-A.cx,p.gy-A.cy)<4)q.near.push([p.r1740,+p.gx.toFixed(1),+p.gy.toFixed(1)]);}
    for(const b of m?.boxes||[])if(b[0]<A.x0||b[1]<A.y0||b[2]>A.x1||b[3]>A.y1)q.out.push(['box',+b[0].toFixed(1),+b[1].toFixed(1)]);
    // 네 모서리: 두 벽이 겹치는 바깥 모서리 점까지 벽이 있어야 이가 빠져 보이지 않는다
    for(const[x,y]of[[A.x0-.11,A.y0-.11],[A.x1+.11,A.y0-.11],[A.x0-.11,A.y1+.11],[A.x1+.11,A.y1+.11]])if(!W.some(w=>Math.abs(x-w.x)<=w.width/2&&Math.abs(y-w.y)<=w.depth/2))q.gap.push([x,y]);}
   out.stages.push(q);}
  out.state=JSON.stringify(V.inspect().stats);
  room.enemies=[];room.engaged=false;projectiles=[];hazards=[];delayed=[];for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const go=()=>enterRegion('kair01',null,{layer:'STORY',travel777R72:true,noStory:true,restore:true,difficultyR63:'normal'});await go();/* 생존 밖으로 나가는 첫 부름은 타이틀로 보낸다(원래 규칙) */for(let i=0;i<50;i++)await Promise.resolve();out.backOk=String(await go())+loading;out.back=[V.active(),room.id,!!room.survivalR600,EX().layout(room.id).type===room.exploration.type,EX().layout('kair01').walls.length,!!EX().layout('kair01').survivalR600];
  return JSON.stringify(out);})()`));
 const S=R.stages,bad=k=>S.filter(q=>Array.isArray(q[k])?q[k].length:q[k]);
 ok('무한생존이 시작되고 무대를 모두 돈다',R.start==='true'&&S.length===R.ids&&R.ids>=56&&S.every(q=>q.arena&&!q.e),[R.start,R.ids,R.state0,...S.filter(q=>!q.arena||q.e).slice(0,6)]);
 ok('눈에 보이는 지형과 걸어 다니는 지형이 같다(모든 무대)',S.every(q=>q.same),[S.filter(q=>!q.same).length,...S.filter(q=>!q.same).slice(0,8).map(q=>[q.key,q.layer,q.dw,q.w])]);
 ok('무대 네 모서리에서 벽이 맞물린다',!bad('gap').length,[bad('gap').length,bad('gap')[0]?.gap]);
 ok('조형물·막힘이 벽에 끼거나 벽 밖에 있지 않다',!bad('out').length,[bad('out').reduce((n,q)=>n+q.out.length,0),...bad('out').slice(0,6).map(q=>[q.key,q.out.length,q.out[0]])]);
 ok('벽에 거는 물건이 허공에 뜨지 않는다',!bad('hung').length,[bad('hung').reduce((n,q)=>n+q.hung.length,0),...bad('hung').slice(0,6).map(q=>[q.key,q.hung.length,q.hung[0]])]);
 ok('키 큰 물건이 앞벽 뒤에 묻히지 않는다',!bad('hid').length,[bad('hid').reduce((n,q)=>n+q.hid.length,0),...bad('hid').slice(0,6).map(q=>[q.key,q.hid.length,q.hid[0]])]);
 ok('정화 코어 둘레 4칸은 비어 있다',!bad('near').length,bad('near').slice(0,6).map(q=>[q.key,q.near]));
 ok('들어가기 전 본편 지형은 그대로 이야기 지도다',R.story.every(q=>q[1]>0&&q[1]!==9435),R.story);
 ok('무한생존을 나오면 본편 지역은 다시 이야기 지도다',!R.back[0]&&!R.back[2]&&R.back[3]&&R.back[4]>50&&!R.back[5],[R.backOk,...R.back]);
 ok('지역 물건을 버리지 않고 뒷벽·바닥에 남긴다',S.reduce((n,q)=>n+q.rows,0)>=1400&&S.reduce((n,q)=>n+q.back,0)>=600,[S.reduce((n,q)=>n+q.rows,0),S.reduce((n,q)=>n+q.back,0)]);
 console.log(`R2760 survival cpu: ${pass}/${pass+fail} passed (무대 ${S.length})`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
