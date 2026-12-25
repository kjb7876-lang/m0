/* R1741 보스방 쉰네 곳의 물건이 앞벽·지붕에 잘려 보이지 않는가(CPU 계산. 그림을 그려 본 것은 아니다).
   벽은 높이 2.85칸, 화면에서 한 칸(x+1, y+1) 앞설 때마다 물건을 .8165칸 낮게 덮는다. 물건 그림을 네모로 어림해 잰 점 가운데 벽에 덮이는 몫을 센다. */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const WALL=2.85,DROP=.8165,LIMIT=.2;
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();await h.start();
 const Z=JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const O={},B=__STORYWORLD_BOSS_ROOMS_R1741__,S=__STORYWORLD_STORY_SET_R1740__;
  for(const id of [...Object.keys(B.ROOMS),...Object.keys(B.WARDS||{})]){const r=getRoom(id,'STORY'),L=r.exploration,m=S.rowsOf(r);O[id]={on:L.bossRoomR1741===id,now:[...(B.cells(id)||[])],cells:L.floorCells.map(c=>c[0]+':'+c[1]),line:(m?.floor?m.floor(m.z.decal||[]).line:[]).map(l=>l[3]),rows:(m?.rows||[]).map(p=>[p.r1740,p.gx,p.gy,p.up,p.left,p.right,p.height,p.base])};}return JSON.stringify(O);})()`));
 const veil=(F,[,gx,gy,up,left,right,height,base],wall=WALL)=>{let n=0,hid=0;const f=(x,y)=>F.has(Math.floor(x)+':'+Math.floor(y));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){const s=(i+.5)/6-1,a=(s<0?s*left:s*right)*.8/68,v=-base*.6*(1-Math.abs(s))+(height*.95-base*.4)*(j+.5)/12+up,z=v/41.64;n++;let X=gx+a,Y=gy-a,seen=f(X,Y),out=false;
   if(!seen){/* 처음부터 벽 속: 동·남쪽 앞벽으로 넘어간 점만 덮인다 */for(let k=1;k<=24;k++){const x=gx+a*k/24,y=gy-a*k/24;if(f(x,y))continue;const px=gx+a*(k-1)/24,py=gy-a*(k-1)/24,cx=Math.floor(x)!==Math.floor(px),cy=Math.floor(y)!==Math.floor(py);out=(a>0&&cx&&!cy||a<0&&cy&&!cx)&&z<wall;break;}}
   for(let t=.05;!out&&t<3.5;t+=.05){if(f(X+t,Y+t))seen=true;else if(seen){out=z<wall-DROP*t;break;}}if(out)hid++;}return hid/n;};
 // 재는 법부터 확인: 넓은 방 가운데는 0, 앞벽에 바싹 붙은 낮은 물건은 거의 다, 뒷벽에 붙은 물건은 0
 {const F=new Set();for(let y=0;y<20;y++)for(let x=0;x<20;x++)F.add(x+':'+y);const p=(x,y)=>['t',x,y,0,30,30,60,14];ok('재는 법: 방 가운데 0, 앞벽 곁은 가림, 뒷벽 곁은 0',veil(F,p(10,10))===0&&veil(F,p(19.4,10))>.8&&veil(F,p(10,19.4))>.8&&veil(F,p(10,.5))===0&&veil(F,p(.5,10))===0,[p(10,10),p(19.4,10),p(10,19.4),p(10,.5),p(.5,10)].map(q=>veil(F,q)));}
 const ids=Object.keys(Z);let all=0;ok('보스방 쉰네 곳 모두 새 윤곽',ids.length===54&&ids.every(id=>Z[id].on),ids.filter(id=>!Z[id].on));
 for(const id of ids){const z=Z[id],F=new Set(z.cells),N=new Set(z.now),mine=z.rows.filter(p=>N.has(Math.floor(p[1])+':'+Math.floor(p[2]))||N.has(Math.floor(p[1]+.2)+':'+Math.floor(p[2]+.2)));all+=mine.length;
  const bad=mine.map(p=>[p[0].split('/')[1],+p[1].toFixed(1),+p[2].toFixed(1),+veil(F,p).toFixed(2)]).filter(p=>p[3]>LIMIT);ok(`${id}: 물건 ${mine.length}개 모두 벽에 가리는 몫이 20% 아래`,!bad.length,bad);
  // 바닥에 그은 선이 문 앞뜰 모서리(9,11) 뒤로 숨어 두 토막 나지 않는다
  const cut=[];for(const q of z.line)for(let i=0;i+1<q.length;i+=2){const x=q[i],y=q[i+1];if(x>7&&x<10&&y>9.5&&y<12&&!F.has('8:11')&&F.has('9:11')){for(let t=.05;t<2;t+=.05)if(!F.has(Math.floor(x+t)+':'+Math.floor(y+t))){cut.push([x,y]);break;}}}
  if(z.line.length)ok(`${id}: 바닥 선이 벽 모서리에서 끊기지 않는다`,!cut.length,cut);}
 console.log(`R1741 veil cpu: ${pass}/${pass+fail} passed (물건 ${all}개)`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
