// R1703 3D 장면 변환기(dist/phase1.js) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  한 장면을 그릴 때 기록기(DrawCommands)와 장면 변환기(CommandScene)가 같은 계산을 되풀이하던 것을 줄인다.
//  ① 결과는 비트까지 그대로여야 한다: 기록한 점, 삼각형 차례, 꼭짓점 자리, 감싸는 공, 재질을 다시 만드는 때, 벽 흐림
//  ② 일의 양은 정한 만큼만: 삼각형 나누기, 화면 자리 계산, Vector3 만들기, 배열 되풀이 함수, 벽 이름표 글자
//  기대값은 이 파일 안의 옛 식(REF)과 Three.js 원본 함수로 만든다. phase1 안의 함수를 기대값으로 쓰지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const PHASE=process.env.PHASE1||path.join(RT,'dist','phase1.js');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const TURN=Math.PI*2;
let seed=1703;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},pick=a=>a[Math.floor(rnd()*a.length)];

(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href);
const count={triangulate:0,vector:0,screen:0};
const T={...three,Vector3:class extends three.Vector3{constructor(...a){super(...a);count.vector++;}},ShapeUtils:{triangulateShape:(...a)=>{count.triangulate++;return three.ShapeUtils.triangulateShape(...a);}}};

// 장면 하나를 새로 만든다. overlays 는 phase1 뒤에 불러올 오버레이 파일들.
function world({overlays=[],spatial=true}={}){
  const w={},box=vm.createContext({window:w,console,performance:{now:()=>0},setTimeout,clearTimeout,document:{baseURI:'http://x/'},URL,Float32Array,Float64Array});w.window=w;
  vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);for(const f of overlays)vm.runInContext(C(f),box);
  const P=w.StoryPhase1,projection=new P.Projection(),camera=new T.OrthographicCamera(),toScreen=projection.worldToScreen;
  projection.worldToScreen=function(...a){count.screen++;return toScreen.apply(this,a);};
  const view=(x=15,y=15,zoom=1)=>{projection.configure({width:1280,height:720,zoom,camX:x,camY:y,tile:34});projection.configureCamera(camera);};view();
  const scene=new P.CommandScene(T,{projection,camera,spatial}),pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})});
  // 이 상자 안의 배열이 부른 되풀이 함수 수
  const calls=(names,run)=>{const proto=vm.runInContext('Array.prototype',box),kept=names.map(n=>proto[n]);let n=0;names.forEach((name,i)=>{proto[name]=function(...a){n++;return kept[i].apply(this,a);};});try{run();}finally{names.forEach((name,i)=>{proto[name]=kept[i];});}return n;};
  return{P,w,box,scene,pen,projection,camera,view,calls};
}
const during=run=>{const before={...count};run();return Object.fromEntries(Object.keys(count).map(k=>[k,count[k]-before[k]]));};
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
const flat=points=>points.flatMap(p=>[p[0],p[1]]);
const owner=(o={})=>({kind:'effect',id:'e'+Math.floor(rnd()*1e9),x:14+rnd()*3,y:14+rnd()*3,...o});
const image={width:96,height:128,src:'mob.webp'};

/* ── 옛 식(기대값) ── */
const REF={
  point:(m,dpr,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]].map(v=>v/dpr),
  multiply:(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]],
  ellipse(x,y,rx,ry,rotation,start,end,anti){
    let delta=end-start;if(!anti&&delta<0)delta=delta%TURN+TURN;if(anti&&delta>0)delta=delta%TURN-TURN;if(Math.abs(end-start)>=TURN)delta=(anti?-1:1)*TURN;
    const steps=Math.max(4,Math.ceil(Math.abs(delta)/TURN*64)),out=[];
    for(let i=0;i<=steps;i++){const a=start+delta*i/steps;out.push([x+Math.cos(rotation)*rx*Math.cos(a)-Math.sin(rotation)*ry*Math.sin(a),y+Math.sin(rotation)*rx*Math.cos(a)+Math.cos(rotation)*ry*Math.sin(a)]);}
    return{points:out,closed:Math.abs(delta)>=TURN-1e-8};
  },
  area:p=>p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*v[1],0)/2,
  clean(points){const p=[];for(const q of points)if(!p.length||Math.hypot(q[0]-p.at(-1)[0],q[1]-p.at(-1)[1])>1e-7)p.push(q);if(p.length>1&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-7)p.pop();return p;},
  // 한 겹짜리 길의 삼각형 꼭짓점(셋씩)
  fill(points){const ring=REF.clean(points);if(ring.length<3||!(Math.abs(REF.area(ring))>1e-7))return[];return three.ShapeUtils.triangulateShape(ring.map(p=>new three.Vector2(...p)),[]).flat().map(k=>ring[k]);},
  stroke(points,closed,width){const out=[],n=closed?points.length:points.length-1;for(let i=0;i<n;i++){const a=points[i],b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-7)continue;
    const dx=-(b[1]-a[1])/d*width/2,dy=(b[0]-a[0])/d*width/2,q=[[a[0]+dx,a[1]+dy],[b[0]+dx,b[1]+dy],[b[0]-dx,b[1]-dy],[a[0]-dx,a[1]-dy]];out.push(q[0],q[1],q[2],q[0],q[2],q[3]);}return out;},
  world:(scene,corners,o)=>corners.flatMap(p=>{const v=scene.worldPoint(p,o);return[v.x,v.y,v.z].map(Math.fround);}),
};
const positions=(scene,key)=>[...scene.rows.get(key).mesh.geometry.getAttribute('position').array];
const sphereOf=g=>[g.boundingSphere.center.x,g.boundingSphere.center.y,g.boundingSphere.center.z,g.boundingSphere.radius];
const trueSphere=g=>{const copy=new three.BufferGeometry();copy.setAttribute('position',new three.BufferAttribute(g.getAttribute('position').array.slice(),3));copy.computeBoundingSphere();return sphereOf(copy);};
const STYLE=['globalAlpha','globalCompositeOperation','fillStyle','strokeStyle','filter','font','textAlign','textBaseline','lineWidth','lineCap','lineJoin','shadowBlur','shadowColor'];

/* ── 배포 사본 ── */
{const files=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(RT,f))).digest('hex');
 for(const f of ['dist/phase1.js','final42-runtime-r88.js'])ok(f+' 목록 해시가 파일과 같다',files.get(f)===sha(f));
 ok('final42-runtime-r88.js 배포 사본이 원본과 같다',fs.readFileSync(path.join(RT,'final42-runtime-r88.js'),'utf8')===C('final42-runtime-r88.js'));
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1703-scene-cpu-check.cjs'));}

/* ── ① 기록기 ── */
{const {pen}=world();let bad=[];
 for(let k=0;k<400;k++){
  pen.reset(pick([1,1.25,1.5,2]));let m=[1,0,0,1,0,0];const move=(a)=>{m=REF.multiply(m,a);};
  const tx=rnd()*900-100,ty=rnd()*600-100,turn=rnd()*7-3,sx=(rnd()-.3)*3,sy=rnd()*2;
  pen.translate(tx,ty);move([1,0,0,1,tx,ty]);if(k%2){pen.rotate(turn);move([Math.cos(turn),Math.sin(turn),-Math.sin(turn),Math.cos(turn),0,0]);}if(k%3===0){pen.scale(sx,sy);move([sx,0,0,sy,0,0]);}
  const start=pick([0,0,0,-0,rnd()*6-3,Math.PI/2]),end=pick([start+TURN,start-TURN,TURN,start+rnd()*6,start-rnd()*6,start+99]),anti=rnd()<.3,shape=[rnd()*9,rnd()*9,rnd()*90,rnd()*50,k%4?0:rnd()*6,start,end,anti];
  pen.beginPath();pen.ellipse(...shape);const want=REF.ellipse(...shape),got=pen.paths[0];
  if(pen.paths.length!==1||got.closed!==want.closed||!same(flat(got.points),flat(want.points.map(p=>REF.point(m,pen.dpr,...p)))))bad.push(shape);
 }
 ok('원·호 400개의 점이 옛 식과 비트까지 같다(각도 0에서 도는 온전한 원 포함)',!bad.length,bad.slice(0,2));
}
{const {pen}=world();pen.reset(1.25);const want=[];pen.setTransform(1.3,.2,-.4,.9,37,11);const m=[1.3,.2,-.4,.9,37,11];
 pen.drawImage(image,3,4);want.push([[3,4],[99,4],[99,132],[3,132]]);pen.drawImage(image,3,4,-20,30);want.push([[3,4],[-17,4],[-17,34],[3,34]]);pen.drawImage(image,1,2,30,40,5,6,7,8);want.push([[5,6],[12,6],[12,14],[5,14]]);
 ok('그림 네 모서리가 옛 식과 같다(2·4·8개짜리 인자)',pen.commands.length===3&&pen.commands.every((c,i)=>same(flat(c.points),flat(want[i].map(p=>REF.point(m,1.25,...p))))));
 for(const [name,args] of [['무한대 자리',[Infinity,0]],['NaN 너비',[0,0,NaN,5]],['너비 0',[0,0,0,5]],['원본 폭 0',[0,0,0,5,1,1,1,1]],['원본 폭 음수',[0,0,-3,5,1,1,1,1]]]){pen.drawImage(image,...args);ok('기록하지 않는다: '+name,pen.commands.length===3);}
 let threw='';try{pen.drawImage(image,1,2,3);}catch(e){threw=e.message;}ok('인자 수가 틀리면 예전처럼 던진다',threw==='Unsupported drawImage overload',threw);
}
{const {pen}=world();pen.reset(1);const paint=k=>{for(const [i,key] of STYLE.entries())pen[key]=typeof pen[key]==='number'?.1*(i+k):key+k;};
 paint(1);const kept=STYLE.map(k=>pen[k]);pen.translate(4,5);const matrix=pen.matrix.slice();pen.clips=['c'];pen.save();paint(2);pen.translate(9,9);pen.clips=[];pen.restore();
 ok('save/restore 뒤 열세 값·행렬·자르기가 모두 돌아온다',same(STYLE.map(k=>pen[k]),kept)&&same(pen.matrix,matrix)&&pen.clips.length===1);
 pen.restore();ok('짝이 없는 restore 는 아무 일도 안 한다',same(STYLE.map(k=>pen[k]),kept));
 // 오버레이가 기록기에 단 접근자(setter)와 늘린 style() 도 예전처럼 거친다
 let set=0,held=1;Object.defineProperty(pen,'globalAlpha',{configurable:true,get:()=>held,set:v=>{set++;held=v;}});pen.globalAlpha=.7;pen.save();pen.globalAlpha=.2;set=0;pen.restore();ok('restore 가 오버레이의 setter 를 거친다',set===1&&held===.7,{set,held});
 const base=pen.style;pen.lineDash=3;pen.style=function(){return{...base.call(this),lineDash:this.lineDash};};pen.save();pen.lineDash=8;pen.restore();ok('오버레이가 style() 에 더한 값도 돌아온다',pen.lineDash===3,pen.lineDash);
}
{const {pen,calls}=world();pen.reset(1.25);
 const n=calls(['map','every','flatMap','reduce'],()=>{for(let i=0;i<20;i++){pen.save();pen.translate(i,i);pen.drawImage(image,0,0,30,40);pen.beginPath();pen.arc(5,5,20,0,TURN);pen.fill();pen.restore();}});
 ok('일의 양: 그림 20장·원 20개를 기록할 때 배열 되풀이 함수를 부르지 않는다',n===0,n);
}

/* ── ② 길 → 삼각형, 꼭짓점 자리, 감싸는 공 ── */
const shapes=[];
const regular=(n,dir,r=60,turn=0,sx=1,sy=1)=>Array.from({length:n},(_,i)=>{const a=turn+dir*i/n*TURN;return[640+Math.cos(a)*r*sx,360+Math.sin(a)*r*sy];});
for(let n=3;n<=256;n+=n<70?1:31)for(const dir of [1,-1])shapes.push([`정${n}각형 ${dir>0?'시계':'반시계'}`,regular(n,dir,30+n,rnd()*6)]);
for(let k=0;k<120;k++){// 각도만 제멋대로인 볼록 다각형(타원 위의 점)
  const n=3+Math.floor(rnd()*40),angles=Array.from({length:n},()=>rnd()*TURN).sort((a,b)=>a-b);if(k%2)angles.reverse();shapes.push(['볼록 '+n,angles.map(a=>[600+Math.cos(a)*90,340+Math.sin(a)*(20+k)])]);}
for(let k=0;k<60;k++){const n=5+Math.floor(rnd()*9);shapes.push(['별 '+n,Array.from({length:n*2},(_,i)=>{const a=(k%2?-1:1)*i*Math.PI/n,r=i%2?20+rnd()*30:70;return[620+Math.cos(a)*r,350+Math.sin(a)*r];})]);}
for(let k=0;k<60;k++){const n=4+Math.floor(rnd()*6);shapes.push(['제멋대로(스스로 겹침) '+n,Array.from({length:n},()=>[500+rnd()*200,300+rnd()*150])]);}
shapes.push(['두 바퀴 도는 길',Array.from({length:24},(_,i)=>{const a=i/12*TURN,r=40+i;return[640+Math.cos(a)*r,360+Math.sin(a)*r];})],['별 모양 5각(볼록 꺾임이지만 두 바퀴)',Array.from({length:5},(_,i)=>{const a=i*2/5*TURN;return[640+Math.cos(a)*50,360+Math.sin(a)*50];})],
  ['같은 점이 이어짐',[[600,300],[600,300],[700,300],[700,400],[700,400],[600,400],[600,300]]],['한 줄에 놓인 점',[[600,300],[650,300],[700,300],[700,400],[600,400]]],['거의 곧은 변',[[600,300],[650,300-1e-9],[700,300],[700,400],[600,400]]],['가는 바늘',[[600,300],[700,300.0001],[600,300.0002]]],['아주 작은 삼각형',[[600,300],[600.001,300],[600,300.001]]],
  ['넓이 없음',[[600,300],[650,300],[700,300]]],['점 두 개',[[600,300],[700,400]]]);
{const {scene,pen}=world({spatial:false}),bad=[];let drawn=0;
 for(const [name,points] of shapes)for(const pass of ['처음','고침']){// 처음 만들 때(geometry)와 다음 장면에서 고칠 때(updatePath) 두 길
  const o=pass==='처음'?owner({id:'shape'}):{...scene.keptOwner,x:scene.keptOwner.x+.25};scene.keptOwner=o;if(pass==='처음')scene.clear();
  pen.reset(1);pen.scope(o,()=>{pen.beginPath();points.forEach((p,i)=>i?pen.lineTo(...p):pen.moveTo(...p));pen.closePath();pen.fill();});scene.render(pen.commands);
  const row=scene.rows.get('shape:0'),corners=REF.fill(points);if(!corners.length){if(row)bad.push([name,pass,'없어야 함']);continue;}drawn++;
  if(!row||!same(positions(scene,'shape:0'),REF.world(scene,corners,o)))bad.push([name,pass,'자리']);else if(!same(sphereOf(row.mesh.geometry),trueSphere(row.mesh.geometry)))bad.push([name,pass,'공']);
 }
 ok(`도형 ${shapes.length}가지의 삼각형 차례·꼭짓점·감싸는 공이 Three.js 원본과 비트까지 같다(${drawn}번)`,!bad.length&&drawn>600,bad.slice(0,4));
}
{const {scene,pen}=world({spatial:false}),bad=[];
 // 구멍이 있는 길·두 조각·짝홀 규칙: 삼각형 합 넓이와 구멍 자리로 본다
 const area=key=>{const a=scene.rows.get(key).mesh.geometry.getAttribute('position').array;let s=0;for(let i=0;i<a.length;i+=9)s+=new three.Triangle(new three.Vector3().fromArray(a,i),new three.Vector3().fromArray(a,i+3),new three.Vector3().fromArray(a,i+6)).getArea();return s;};
 const one=(id,draw,rule)=>{pen.reset(1);pen.scope(owner({id,x:15,y:15}),()=>{pen.beginPath();draw();pen.fill(rule);});scene.render(pen.commands);return area(id+':0');};
 const big=one('big',()=>pen.rect(600,300,100,100)),small=one('small',()=>pen.rect(620,320,40,40)),near=(a,b)=>Math.abs(a-b)<1e-6*big;
 ok('반대로 도는 안쪽 길은 구멍이다',near(one('hole',()=>{pen.rect(600,300,100,100);pen.moveTo(620,320);pen.lineTo(620,360);pen.lineTo(660,360);pen.lineTo(660,320);pen.closePath();}),big-small));
 ok('짝홀 규칙의 안쪽 길은 구멍이다',near(one('evenodd',()=>{pen.rect(600,300,100,100);pen.rect(620,320,40,40);},'evenodd'),big-small));
 ok('떨어진 두 조각은 둘 다 칠한다',near(one('two',()=>{pen.rect(600,300,100,100);pen.rect(800,320,40,40);}),big+small));
}
{// 그림·선·자르기·땅에 누운 것·문 판·자리 없는 주인
 const {scene,pen}=world({spatial:false}),bad=[];let n=0;const owners=[()=>owner(),()=>owner({renderHeight:1.7}),()=>owner({groundAligned:true}),()=>owner({x:undefined}),()=>owner({y:NaN,renderHeight:NaN}),()=>owner({r83DoorPlane:{ax:14,ay:15,bx:17,by:15.5}})];
 for(let k=0;k<240;k++){const o={...pick(owners)(),id:'o'+k%30};pen.reset(1.25);const line=[[rnd()*900,rnd()*500],[rnd()*900,rnd()*500],[rnd()*900,rnd()*500]],mirrored=rnd()<.3?-1:1;let want;
  if(k%2){pen.scope(o,()=>pen.drawImage(image,300,200,90*mirrored,120));const p=pen.commands[0].points;want=[0,1,2,0,2,3].map(i=>p[i]);}
  else{pen.lineWidth=1+rnd()*5;const closed=rnd()<.5;pen.scope(o,()=>{pen.beginPath();line.forEach((p,i)=>i?pen.lineTo(...p):pen.moveTo(...p));if(rnd()<.2)pen.lineTo(...line[2]);if(closed)pen.closePath();pen.stroke();});const c=pen.commands[0];want=REF.stroke(c.paths[0].points,closed,c.lineWidth);}
  scene.render(pen.commands);const key=pen.commands[0].key;if(!scene.rows.has(key)){n++;continue;}
  if(!same(positions(scene,key),REF.world(scene,want,o)))bad.push([k,o]);else if(!same(sphereOf(scene.rows.get(key).mesh.geometry),trueSphere(scene.rows.get(key).mesh.geometry)))bad.push([k,'공']);
 }
 ok('그림·선의 꼭짓점이 worldPoint 를 하나씩 물은 값과 같다(땅에 누운 것·문 판·자리 없는 주인 포함)',!bad.length&&n<120,[n,bad.slice(0,3)]);
}

/* ── ③ 일의 양 ── */
const crowd=(pen,frame)=>{pen.reset(1.25);for(let i=0;i<60;i++)pen.scope({kind:'effect',id:'fx'+i,x:14+i*.03+frame*.01,y:15},()=>{pen.save();pen.translate(500+i*3+frame,300);pen.fillStyle='rgba(10,20,30,.5)';pen.beginPath();pen.arc(0,0,20+i,0,TURN);pen.fill();pen.beginPath();pen.moveTo(0,0);pen.lineTo(40,frame);pen.stroke();pen.drawImage(image,-20,-40,40,60);pen.restore();});return pen.commands;};
{const {scene,pen}=world();for(let f=0;f<3;f++)scene.render(crowd(pen,f));
 const used=during(()=>{for(let f=3;f<13;f++)scene.render(crowd(pen,f));}),commands=60*3*10;
 ok('일의 양: 같은 꼴의 원은 삼각형을 다시 나누지 않는다(원 600번 → 0)',used.triangulate===0,used.triangulate);
 ok('일의 양: 그리기 명령 하나에 화면 자리 계산은 한 번까지',used.screen<=commands,used.screen+' / '+commands);
 ok('일의 양: 그리기 명령 하나에 Vector3 를 한 개도 만들지 않는다(카메라가 그대로일 때)',used.vector<=10,used.vector);
 ok('일의 양: 새 원이라도 같은 꼴이면 삼각형 표를 나눠 쓴다',during(()=>{const s=world();for(let f=0;f<3;f++)s.scene.render(crowd(s.pen,f));}).triangulate<=2);
}
{const s=world();for(let f=0;f<3;f++)s.scene.render(crowd(s.pen,f));let list=crowd(s.pen,3);const n=s.calls(['map','flatMap','reduce','every','flat'],()=>s.scene.render(list));
 ok('일의 양: 움직인 명령 180개를 장면에 옮길 때 배열 되풀이 함수는 명령당 한 번까지',n<=180,n);
 list=crowd(s.pen,3);const still=during(()=>s.scene.render(list));ok('그대로인 장면은 자리 계산을 하지 않는다',still.screen===0&&still.vector===0&&still.triangulate===0,still);
}

/* ── ④ worldPoint 를 감싼 오버레이 ── */
{const s=world({overlays:['final42-data-r88.js','final42-runtime-r88.js']}),{scene,pen}=s,bad=[];
 const draw=o=>{pen.reset(1);pen.scope(o,()=>{pen.beginPath();pen.arc(640,420,60,0,TURN);pen.fill();pen.drawImage(image,600,330,90,190);});scene.render(pen.commands);return pen.commands;};
 for(const o of [owner({r88Final42:true}),owner({r88Final42:true,groundAligned:true}),owner({r88Final42:false}),owner({kind:'enemy'}),owner()])for(const step of [0,.2]){const moved={...o,x:o.x+step},[c,p]=draw(moved);
  if(!same(positions(scene,c.key),REF.world(scene,REF.fill(c.paths[0].points),moved))||!same(positions(scene,p.key),REF.world(scene,[0,1,2,0,2,3].map(i=>p.points[i]),moved)))bad.push(moved);}
 ok('R88 이 감싼 worldPoint 의 바닥 위 자리가 그대로 들어간다',!bad.length,bad[0]);
 for(let f=0;f<3;f++)scene.render(crowd(pen,f));const used=during(()=>{for(let f=3;f<8;f++)scene.render(crowd(pen,f));});
 ok('일의 양: R88 이 있어도 다른 주인의 명령은 하나에 한 번만 계산한다',used.screen<=60*3*5&&used.vector<=10,used);
 // 모르는 감싸기는 점마다 묻는다
 const base=s.P.CommandScene.prototype.worldPoint;let asked=0;s.P.CommandScene.prototype.worldPoint=Object.assign(function(p,o){asked++;const v=base.call(this,p,o);v.y+=o.kind==='enemy'?5:0;return v;},base);
 const o=owner({kind:'enemy'}),[c]=draw(o);asked=0;draw({...o,x:o.x+.1});const now={...o,x:o.x+.1};
 ok('뒤에 온 오버레이가 worldPoint 를 바꾸면 그 값이 들어간다(표시를 베껴 갔어도)',asked>=60&&same(positions(scene,c.key),REF.world(scene,REF.fill(pen.commands[0].paths[0].points),now)),asked);
}

/* ── ⑤ 재질을 다시 만드는 때 ── */
{const change=(kind,edit)=>{const {scene,pen}=world({spatial:false}),draw=style=>{pen.reset(1);pen.scope({kind:'effect',id:'s',x:15,y:15},()=>{Object.assign(pen,{fillStyle:'#123456',strokeStyle:'#654321'});if(kind==='image')pen.drawImage(image,600,300,50,60);else{pen.beginPath();pen.rect(600,300,50,60);pen[kind]();}});const c=pen.commands[0];c.style=style(c.style);scene.render([c]);return scene.rows.get(c.key).mesh.material;};
   const a=draw(s=>s),b=draw(edit),again=draw(edit);return[a===b?'그대로':'새로',b===again?'그대로':'새로',b];};
 const grad=(c='#ff0000')=>({kind:'radial',args:[0,0,1,0,0,9],matrix:[1,0,0,1,0,0],stops:[{offset:0,color:c},{offset:1,color:'#000'}]});
 const rows=[['fill','투명도',s=>({...s,globalAlpha:.4}),'그대로'],['fill','칠 색',s=>({...s,fillStyle:'#abcdef'}),'그대로'],['fill','필터',s=>({...s,filter:'brightness(2)'}),'그대로'],['fill','선 색(안 쓰는 값)',s=>({...s,strokeStyle:'#000'}),'그대로'],['fill','섞기 방식',s=>({...s,globalCompositeOperation:'lighter'}),'새로'],['fill','색 → 그러데이션',s=>({...s,fillStyle:grad()}),'새로'],['fill','모르는 값이 더해짐',s=>({...s,extra:1}),'그대로'],['fill','값 하나가 빠짐',s=>{const {font,...rest}=s;return rest;},'그대로'],['fill','차례만 다름',s=>Object.fromEntries(Object.entries(s).reverse()),'그대로'],
  ['stroke','선 색',s=>({...s,strokeStyle:'#00ff00'}),'그대로'],['stroke','섞기 방식',s=>({...s,globalCompositeOperation:'screen'}),'새로'],['image','필터',s=>({...s,filter:'saturate(.5)'}),'그대로'],['image','글꼴(안 쓰는 값)',s=>({...s,font:'9px x'}),'그대로'],['image','섞기 방식',s=>({...s,globalCompositeOperation:'screen'}),'새로']];
 for(const [kind,name,edit,want] of rows){const [first,second]=change(kind,edit);ok(`${kind} ${name}: 재질 ${want}, 다음 장면부터는 그대로`,first===want&&second==='그대로',[first,second]);}
 const m=change('fill',s=>({...s,fillStyle:'#abcdef',globalAlpha:.5}))[2];ok('바뀐 색과 투명도가 재질에 들어간다',m.color.getHexString()==='abcdef'&&Math.abs(m.opacity-.5)<1e-9,[m.color.getHexString(),m.opacity]);
 const f=change('image',s=>({...s,filter:'brightness(1.5)'}))[2];ok('바뀐 필터가 재질에 들어간다',Math.abs(f.userData.filter.m.elements[0]-1.5)<1e-9,f.userData.filter.m.elements[0]);
 // 같은 필터 글자를 쓰는 두 그림이 행렬을 나눠 가지면 한쪽을 바꿀 때 다른 쪽도 바뀐다
 const s=world({spatial:false}),two=(a,b)=>{s.pen.reset(1);for(const [id,filter] of [['a',a],['b',b]])s.pen.scope({kind:'effect',id,x:15,y:15},()=>{s.pen.filter=filter;s.pen.drawImage(image,600,300,50,60);});s.scene.render(s.pen.commands);return['a:0','b:0'].map(k=>s.scene.rows.get(k).mesh.material.userData.filter.m.elements[0]);};
 two('brightness(1.5)','brightness(1.5)');two('brightness(2)','brightness(2)');const got=two('brightness(3)','brightness(2)');ok('같은 필터를 쓰던 두 그림 중 하나만 바꿔도 다른 그림은 그대로',Math.abs(got[0]-3)<1e-9&&Math.abs(got[1]-2)<1e-9,got);
}

/* ── ⑥ 영웅을 가린 벽 흐리기(R54) ── */
{const {P,projection,view,calls,w}=world(),fade=P.contextualWallOcclusion54,walls=[],wallRows=new Map();
 for(let i=0;i<80;i++){const wall={x:8+rnd()*14,y:8+rnd()*14,width:pick([.24,1,5]),depth:pick([.24,1,5]),height:pick([2.85,2,0]),angle:pick([0,0,.6])};const mesh=new three.Mesh(new three.BufferGeometry(),i%5?new three.MeshBasicMaterial({opacity:i%3?1:.9}):[new three.MeshBasicMaterial(),new three.MeshBasicMaterial({opacity:.5})]);mesh.userData.originalWall=wall;if(i%17===16)mesh.visible=false;if(i%19===18)delete mesh.userData.originalWall;walls.push({wall,mesh});wallRows.set(i,{mesh});}
 // 옛 식 그대로: 배우의 아홉 점 가운데 하나라도 벽 그림자 안에 있고 배우가 벽 뒤에 있으면 흐려진다
 const inside=(p,q)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>q[1])!==(p[j][1]>q[1])&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r;};
 const hullOf=(v,o)=>{const a=v.angle||0,ca=Math.cos(a),sa=Math.sin(a),pts=[];for(const h of [0,v.height||0])for(const [x,y] of [[-v.width/2,-v.depth/2],[v.width/2,-v.depth/2],[v.width/2,v.depth/2],[-v.width/2,v.depth/2]]){const p=projection.worldToScreen(v.x+x*ca+y*sa,v.y-x*sa+y*ca,h);pts.push([p.x-o.x,p.y-o.y]);}pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),half=l=>{const h=[];for(const p of l){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p);}return h;};return half(pts).slice(0,-1).concat(half(pts.slice().reverse()).slice(0,-1));};
 const covered=(v,e,zoom)=>{if(!((v.x+v.y)/2>(e.x+e.y)/2+.04))return false;const o=projection.worldToScreen(v.x,v.y),hull=hullOf(v,o),xs=hull.map(p=>p[0]),ys=hull.map(p=>p[1]),s=projection.worldToScreen(e.x,e.y),h=(e.height||66)*zoom;
  return[.30,.58,.82].some(t=>[-.13,0,.13].some(x=>{const q=[s.x+h*x-o.x,s.y-h*t-o.y];return q[0]>=Math.min(...xs)&&q[0]<=Math.max(...xs)&&q[1]>=Math.min(...ys)&&q[1]<=Math.max(...ys)&&inside(hull,q);}));};
 const renderer={projection,wallRows,spatialResources:new Set()},alpha=new Map(),bad=[];let hits=0,time=0;w.__STORYWORLD_SIGHT24__={enabled:true,pointVisible:(x,y)=>(Math.floor(x*3)+Math.floor(y*3))%5!==0};
 for(let f=0;f<60;f++){const zoom=f<40?1:1.3;view(15+f*.01,15,zoom);time+=f===30?.5:.016;
  const entities=Array.from({length:14},(_,i)=>({alive:i!==5,hero:i===0,enemy:i>0&&i!==6,x:9+(i*37%13)+Math.sin(f/9+i),y:9+(i*53%13)+Math.cos(f/7+i),height:i%4?undefined:120})),frame={zone:'dist06',viewport:{zoom},time,entities};
  fade(renderer,frame);const seen=entities.filter(e=>e.alive&&(e.hero||e.enemy&&w.__STORYWORLD_SIGHT24__.pointVisible(e.x,e.y))),dt=f?Math.max(0,Math.min(.1,f===30?.5:.016)):0;let faded=0;
  walls.forEach(({mesh},i)=>{const v=mesh.userData.originalWall;if(!v||!mesh.visible)return;const hit=seen.some(e=>covered(v,e,zoom)),target=hit?.42:1;if(hit)hits++;let a=alpha.get(i);if(a===undefined){if(target===1){if(mesh.userData.occlusion54)bad.push([f,i,'괜히 만듦']);return;}a=1;}
   a+=(target-a)*(1-Math.exp(-dt*(target<a?14:5)));if(Math.abs(a-target)<.002)a=target;alpha.set(i,a);if(a<.995)faded++;const state=mesh.userData.occlusion54,m=[mesh.material].flat()[0];
   if(!state||Math.abs(state.alpha-a)>1e-12||Math.abs(m.opacity-state.baseOpacity[0]*a)>1e-12||m.depthWrite!==(a>=.995&&state.baseDepth[0]))bad.push([f,i,state?.alpha,a]);});
  if(renderer.occlusionStats54.fadedWalls!==faded||renderer.occlusionStats54.admittedActors!==seen.length)bad.push([f,'집계',renderer.occlusionStats54.fadedWalls,faded]);}
 ok('벽 80개·배우 14명·60장면의 벽 흐림이 옛 식과 같다(확대가 바뀌어도, 안 보이는 배우 빼고)',!bad.length&&hits>100,[hits,bad.slice(0,3)]);
 const frame={zone:'dist06',viewport:{zoom:1.3},time:time+.016,entities:[{alive:true,hero:true,x:15,y:15}]};fade(renderer,frame);ok('바뀐 것이 없으면 벽 윤곽을 다시 만들지 않는다',renderer.occlusionStats54.hullsBuilt===0,renderer.occlusionStats54.hullsBuilt);
 const busy={...frame,entities:Array.from({length:30},(_,i)=>({alive:true,enemy:true,x:10+i%6,y:10+i/6}))};w.__STORYWORLD_SIGHT24__=undefined;
 const n=calls(['join','map','flatMap','some'],()=>fade(renderer,busy));ok('일의 양: 벽마다 이름표 글자를 짓거나 배우 점 배열을 다시 훑지 않는다(벽 80개에 배열 되풀이 함수 40번까지)',n<=40,n);
 const before=[...alpha.values()].length;fade(renderer,{...busy,zone:'ep1a08'});ok('병원(ep1a08)은 예전처럼 건너뛴다',[...alpha.values()].length===before);
}

{// 기록기 반만 떼어 쓰는 검사(r1329d)와 도구가 있다: 클래스 글만으로도 같은 명령을 만들어야 한다
 const text=fs.readFileSync(PHASE,'utf8'),from=text.indexOf('class DrawCommands {'),alone={},box=vm.createContext({window:alone,console});let error=null,cut=null;
 vm.runInContext(text.slice(from,text.indexOf('\n}\n',from)+2)+'\nwindow.D=DrawCommands;',box);
 const paint=pen=>{pen.reset(2);pen.save();pen.globalAlpha=.4;pen.translate(40,30);pen.beginPath();pen.arc(3,4,9,0,TURN);pen.fill();pen.beginPath();pen.ellipse(3,4,9,5,.3,0,-TURN,true);pen.stroke();pen.restore();pen.beginPath();pen.arc(1,1,4,.2,2);pen.fill();return JSON.stringify(pen.finish());};
 try{cut=paint(new alone.D({canvas:{},makeCanvas:()=>({})}));}catch(e){error=String(e);}
 ok('기록기 클래스만 떼어 내도 원·저장·되돌리기가 같은 명령을 만든다',cut!==null&&cut===paint(world().pen),error);
}
{// R83 문 덧대기 도구(qa/r83/door-patch.cjs)는 문 면 계산·기하 비교·기하 기억 세 곳의 문장을 찾는다. 이미 들어 있으면 한 글자도 바꾸지 않아야 한다
 const source=fs.readFileSync(PHASE,'utf8');let same=false,error;try{same=require('../r83/door-patch.cjs').patchRenderer(source)===source;}catch(e){error=String(e.message);}
 ok('R83 문 덧대기 도구가 찾는 문장이 그대로 있다',same,error);
}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
console.log('R1703 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
})().catch(error=>{console.error(error);process.exitCode=1;});
