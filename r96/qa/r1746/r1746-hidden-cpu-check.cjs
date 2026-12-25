/* R1746 본편 지역의 물건이 앞벽 뒤에 묻혀 있지 않은가(CPU 계산. 그림을 그려 본 것은 아니다).
   벽은 높이 2.85칸, 화면에서 한 칸(x+1, y+1) 앞설 때마다 물건을 .8165칸 낮게 덮는다. 물건 그림을 네모로 어림해 잰 점 가운데 벽에 덮이는 몫을 센다.
   벽이 낮은 흙·풀 둔덕으로 그려지는 유기 지형(LOW)은 가리지 않으므로 세지 않는다. */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,700)));};
const WALL=2.85,DROP=.8165,LOW=['village','last304','last305','last302','last303','dist00','dist01','dist02','dist04','hub','ep1b06b','last301','restLast3','restU2','restHando','restKairo'];
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();await h.start();
 const Z=JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const O={},S=__STORYWORLD_STORY_SET_R1740__,D=S.data;
  for(const id of Object.keys(D.zone)){if(!regionById[id])continue;const r=getRoom(id,'STORY'),L=r.exploration,m=S.rowsOf(r);if(!m)continue;const raw=D.zone[id].props||[],seat=D.seat?.[id]||{};O[id]={cells:L.floorCells.map(c=>c[0]+':'+c[1]),lamps:m.lamps.length,raw:raw.map(q=>q[0]),lit:raw.filter((q,i)=>D.art[q[0]]?.[10]&&!q[3]?.dark).length,seat,boxes:m.boxes,rows:m.rows.map(p=>[p.r1740,p.gx,p.gy,p.up,p.left,p.right,p.height,p.base,+p.id.split(':').pop()])};}S.set({seats:false});for(const id in O){const m=S.rowsOf(getRoom(id,'STORY'));O[id].off=m.rows.filter(p=>p.r1740).length;O[id].back=(O[id].seat&&m.rows.filter(p=>{const i=+p.id.split(':').pop(),q=D.zone[id].props[i],s=O[id].seat[i];return s!==undefined&&q&&Math.abs(p.gx-q[1])+Math.abs(p.gy-q[2])<.01;}).length);}S.set({seats:true});return JSON.stringify(O);})()`));
 const veil=(F,[,gx,gy,up,left,right,height,base],wall=WALL)=>{let n=0,hid=0;const f=(x,y)=>F.has(Math.floor(x)+':'+Math.floor(y));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){const s=(i+.5)/6-1,a=(s<0?s*left:s*right)*.8/68,v=-base*.6*(1-Math.abs(s))+(height*.95-base*.4)*(j+.5)/12+up,z=v/41.64;n++;let X=gx+a,Y=gy-a,seen=f(X,Y),out=false;
   if(!seen){/* 처음부터 벽 속: 동·남쪽 앞벽으로 넘어간 점만 덮인다 */for(let k=1;k<=24;k++){const x=gx+a*k/24,y=gy-a*k/24;if(f(x,y))continue;const px=gx+a*(k-1)/24,py=gy-a*(k-1)/24,cx=Math.floor(x)!==Math.floor(px),cy=Math.floor(y)!==Math.floor(py);out=(a>0&&cx&&!cy||a<0&&cy&&!cx)&&z<wall;break;}}
   for(let t=.05;!out&&t<3.5;t+=.05){if(f(X+t,Y+t))seen=true;else if(seen){out=z<wall-DROP*t;break;}}if(out)hid++;}return hid/n;};
 // 재는 법부터 확인: 넓은 방 가운데는 0, 앞벽에 바싹 붙은 낮은 물건은 거의 다, 뒷벽에 붙은 물건은 0
 {const F=new Set();for(let y=0;y<20;y++)for(let x=0;x<20;x++)F.add(x+':'+y);const p=(x,y)=>['t',x,y,0,30,30,60,14];ok('재는 법: 방 가운데 0, 앞벽 곁은 가림, 뒷벽 곁은 0',veil(F,p(10,10))===0&&veil(F,p(19.4,10))>.8&&veil(F,p(10,19.4))>.8&&veil(F,p(10,.5))===0&&veil(F,p(.5,10))===0,[p(10,10),p(19.4,10),p(10,19.4),p(10,.5),p(.5,10)].map(q=>veil(F,q)));}
 const ids=Object.keys(Z),walled=ids.filter(id=>!LOW.includes(id));ok('본편 지역을 모두 읽었다',ids.length>=60&&walled.length>=45,{n:ids.length,walled:walled.length});let all=0,deep=0,half=0;
 for(const id of walled){const z=Z[id],F=new Set(z.cells),v=z.rows.map(p=>[p[0].split('/')[1],+p[1].toFixed(1),+p[2].toFixed(1),+veil(F,p).toFixed(2),p[8]]),gone=v.filter(p=>p[3]>.9),sunk=v.filter(p=>p[3]>.6);all+=v.length;deep+=sunk.length;half+=v.filter(p=>p[3]>.3).length;
  ok(id+': 벽 뒤에 통째로 묻힌 물건이 없다('+v.length+'개)',!gone.length,gone);ok(id+': 60% 넘게 가린 물건은 두 개까지',sunk.length<=2,sunk);}
 ok('모든 지역을 합쳐 60% 넘게 가린 물건이 1% 아래',deep/all<.01,{deep,all});ok('30% 넘게 가린 물건이 5% 아래',half/all<.05,{half,all});
 // 옮긴 자리: 바닥 위, 물건끼리 겹치지 않음, 장면의 물건 종류가 사라지지 않음, 뺀 등불의 빛은 남음
 for(const id of ids){const z=Z[id],F=new Set(z.cells),n=Object.keys(z.seat).length;if(!n)continue;const moved=z.rows.filter(p=>Array.isArray(z.seat[p[8]])),off=moved.filter(p=>!F.has(Math.floor(p[1]+.15)+':'+Math.floor(p[2]+.15)));
  ok(id+': 옮긴 물건 '+moved.length+'개가 바닥 위에 있다',!off.length,off.slice(0,5));const names=new Set(z.rows.map(p=>p[0])),lost=[...new Set(z.raw)].filter(k=>!names.has(k));ok(id+': 장면에서 사라진 물건 종류가 없다',!lost.length,lost);
  ok(id+': 뺀 등불의 빛이 남아 있다',z.lamps>=z.lit,{lamps:z.lamps,lit:z.lit});const T=[];for(let i=0;i<z.boxes.length;i++)for(let j=i+1;j<z.boxes.length;j++){const a=z.boxes[i],b=z.boxes[j];if(a[0]<b[2]-.02&&b[0]<a[2]-.02&&a[1]<b[3]-.02&&b[1]<a[3]-.02)T.push([a,b]);}ok(id+': 물건끼리 겹쳐 서지 않는다',!T.length,T.slice(0,2));}
 // 끄면(storyworld.r1740.set 의 seats:false) 옮긴 것·뺀 것이 모두 본디 자리로 돌아온다
 {const bad=ids.filter(id=>{const z=Z[id],K=Object.keys(z.seat);return K.length&&(z.back!==K.length||z.off!==z.rows.length+K.filter(k=>z.seat[k]===0).length);});ok('끄면 옮긴 것과 뺀 것이 모두 본디 자리로 돌아온다',!bad.length,bad.map(id=>[id,Z[id].back,Object.keys(Z[id].seat).length,Z[id].off,Z[id].rows.length]).slice(0,8));}
 console.log(`R1746 hidden cpu: ${pass}/${pass+fail} passed (물건 ${all}개, 60% 넘게 가림 ${deep}, 30% 넘게 가림 ${half})`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
