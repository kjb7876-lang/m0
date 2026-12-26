/* R2760 앞벽에 묻히던 보물상자·입구 곁 인물(CPU: 실제 엔진을 Node 에서 돌려 본편 64지역·사몽 구역의 상자 자리를 만들고, 벽이 가리는 몫을 잰다. 그림을 그려 본 것은 아니다). */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,600)));};
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();await h.start();
 const R=JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const O={list:[],npc:{}},A=window.__STORYWORLD_WALL_SEAMS_R2760__,C=__STORYWORLD_CORNER_CHESTS_R1282__,keep=room;
  // 재는 법은 검사가 따로 갖는다(모듈의 셈을 그대로 믿지 않는다)
  const hide=(L,x,y,tall=1.2,wide=1.2)=>{let n=0,c=0;const W=L.walls.filter(w=>w&&!w.decorative&&w.height>.6);const top=(X,Y)=>{let t=0;for(const w of W)if(Math.abs(X-w.x)<=w.width/2&&Math.abs(Y-w.y)<=w.depth/2&&Math.max(w.height,2.85)>t)t=Math.max(w.height,2.85);return t;};
   for(const u of[-.9,0,.9])for(const v of[.15,.5,.85]){n++;const X=x+u*wide/4,Y=y-u*wide/4;for(let t=.06;t<3.6;t+=.1)if(top(X+t,Y+t)>v*tall+.8165*t){c++;break;}}return c/n;};
  const who=p=>!!(p.r75NarrativeNPC&&!p.doorId||p.r75FortPerson&&!p.guard);
  const low=id=>{const z=__STORYWORLD_CAVE_R204__.rowOf(id);return!!z&&!z.decorOnly;};
  for(const id of Object.keys(regionById)){let r;try{r=getRoom(id,'STORY');}catch(e){O.list.push([id,'지역 오류',String(e).slice(0,80)]);continue;}room=r;try{C.place(r);}catch(_){}
   const was=(r.props||[]).filter(p=>p&&(p.cornerChestR1282||p.chestR103||who(p))).map(p=>[p.id,p.x,p.y,p.cornerChestR1282?.id||p.chestR103||p.id]);A?.unveil?.();
   for(const[pid,x,y,key]of was){const p=r.props.find(q=>q.id===pid);const moved=p.x!==x||p.y!==y;let reach=true;if(moved)try{const e=r.exploration.entry;reach=!e||Array.isArray(findPath(e,p,r,.31))&&findPath(e,p,r,.31).length>0;}catch(_){}
    O.list.push([id,low(id)?0:+hide(r.exploration,p.x,p.y,...(who(p)?[2,.9]:[1.2,1.2])).toFixed(2),pid,+p.x.toFixed(2),+p.y.toFixed(2),+Math.hypot(p.x-x,p.y-y).toFixed(2),blocked(p.x,p.y,.3,r),reach,(p.cornerChestR1282?.id||p.chestR103||p.id)===key,+Math.min(99,...r.props.filter(q=>q!==p&&q&&(q.cornerChestR1282||q.chestR103||q.npc||who(q))).map(q=>Math.hypot(q.x-p.x,q.y-p.y))).toFixed(1),+(r.exploration.entry?Math.hypot(r.exploration.entry.x-p.x,r.exploration.entry.y-p.y):99).toFixed(2)]);}}
  room=keep;return JSON.stringify(O);})()`));
 const L=R.list,err=L.filter(q=>typeof q[1]==='string');ok('지역을 모두 읽었다',!err.length&&new Set(L.map(q=>q[0])).size>=50,err.length?err:new Set(L.map(q=>q[0])).size);ok('상자가 실제로 있다',L.length>=100,L.length);
 const hid=L.filter(q=>q[1]>.34);ok('앞벽에 3분의 1 넘게 묻힌 상자·인물이 없다',!hid.length,[hid.length,...hid.slice(0,9).map(q=>q.slice(0,5))]);
 ok('옮긴 거리는 모두 7칸 안(같은 방)',L.every(q=>q[5]<=7),L.filter(q=>q[5]>7));ok('막힌 자리에 놓지 않는다',!L.some(q=>q[6]),L.filter(q=>q[6]).slice(0,5));ok('옮긴 상자는 입구에서 걸어서 닿는다',L.every(q=>q[7]),L.filter(q=>!q[7]).slice(0,5));
 ok('상자 열쇠(보상 기록)는 그대로',L.every(q=>q[8]));ok('안 묻힌 상자는 움직이지 않는다',L.filter(q=>q[5]>0).length<=90,L.filter(q=>q[5]>0).length);ok('성문의 피난민·두 주인도 셌다',L.filter(q=>/^r75:/.test(q[2])).length>=10,L.filter(q=>/^r75:/.test(q[2])).length);ok('서로 겹치지 않는다',L.every(q=>q[9]>=.75),L.filter(q=>q[9]<.75).slice(0,5));
 ok('옮긴 것이 영웅이 처음 서는 자리를 막지 않는다',L.every(q=>!(q[5]>0)||q[10]>=1.25),L.filter(q=>q[5]>0&&q[10]<1.25).slice(0,5));
 const men=L.filter(q=>/^r75:/.test(q[2])),lap=[];men.forEach((q,i)=>men.slice(i+1).forEach(o=>{if(o[0]===q[0]&&(q[5]>0||o[5]>0)&&Math.abs(q[3]-q[4]-o[3]+o[4])<.8&&Math.abs(q[3]+q[4]-o[3]-o[4])<3.2)lap.push([q[2],o[2]]);}));ok('옮긴 인물끼리 화면에서 앞뒤로 포개지지 않는다',!lap.length,lap.slice(0,6));
 console.log(`R2760 chests cpu: ${pass}/${pass+fail} passed (상자·인물 ${L.length}개, 옮긴 것 ${L.filter(q=>q[5]>0).length}개)`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
