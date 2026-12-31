// R4370 — 층계가 서 있는 방은 소용돌이 대신 그 층계로 넘나든다. 실제 구역 정의·지형·꾸밈 자료 위에 덧씌우개를 얹어 잰다.
'use strict';
const lib=require('../r1620/lib.cjs'),{fs,path,vm,ROOT,SRC,RT,rd}=lib;
let bad=0,n=0;const ok=(name,v,info='')=>{n++;if(!v)bad++;console.log((v?'ok   ':'FAIL ')+name+(v?'':'  '+info));};
const FILE='stairs-walk-r4370.js',code=rd(path.join(SRC,FILE));ok('덧씌우개 파일이 있다',!!code);
const S1='sz115-S02-1',S2='sz115-S02-2',flat=o=>JSON.stringify(o,(k,v)=>v instanceof Set?[...v]:v instanceof Map?[...v]:v);
const D=lib.engine().sb.__STORYWORLD_SAMONG_SET_DATA_R1620__;
const base=lib.world(),ids=[...base.zones.keys()];
//  덧씌우개는 실제 게임처럼 구역 정의가 다 놓인 뒤, 지형을 처음 짓기 전에 얹는다
function make({pref=null,still=false}={}){const w=lib.world(),sb=w.sb,log={uses:[],hero:[],objective:0,drawn:[],toast:[],ticks:0};
 sb.localStorage={getItem:k=>k==='storyworld.r4370.stairs'?pref:null,setItem(){}};sb.matchMedia=q=>({matches:still&&/reduce/.test(q)});
 Object.assign(sb,{W:1280,H:720,zoom:1,time:0,started:true,modal:false,loading:false,route:[],command:null,settings:{reducedMotion:still},KR291:{i:'C'},keys:new Set(),layer:'DREAM',
  player:{x:0,y:0,hp:100,moving:false,direction:'front',invincible:0},room:null,cam:{x:0,y:0},__STORYWORLD_SAMONG_SET_DATA_R1620__:D,
  project:(x,y)=>({x:640+(x-y)*34,y:360+(x+y)*17}),actorHeight:()=>66,
  ctx:{commands:[],save(){},restore(){},translate(){},scale(){},beginPath(){},fill(){},fillRect(){},fillText(){},measureText:t=>({width:t.length*9}),createRadialGradient:()=>({addColorStop(){}}),scope:(o,f)=>f()},
  toast:t=>log.toast.push(t),updateHUD(){},
  interact(){log.uses.push([sb.player.x,sb.player.y]);},drawObjective(){log.objective++;},drawProp(p){log.drawn.push(p.id);},
  drawHero(){log.hero.push([sb.player.x,sb.player.y,sb.player.moving]);sb.ctx.commands.push({type:'image',kind:'image',owner:{kind:'hero',x:sb.player.x,y:sb.player.y,renderHeight:0},points:[[0,0],[10,0],[10,20],[0,20]]});},
  tick(dt=.05){sb.time+=dt;log.ticks++;},draw(){for(const p of sb.room.props)sb.drawProp(p);sb.drawObjective();sb.drawHero();}});
 if(code)vm.runInContext(code,sb,{filename:FILE});
 const A=sb.__STORYWORLD_STAIRS_R4370__;
 const enter=(id,portal=true)=>{const L=w.SM.layoutFor(w.SM.episodes.findIndex(e=>e.key===w.zones.get(id).k),w.Z.stageOf(w.zones.get(id).z),id),X=L.samongR103,mk=(k,at)=>({id:'r103:'+k+':1:1',samongR103:k,x:at.x,y:at.y,r74Prop:'obelisk',visible:true});
  sb.room={id:'h',layer:'DREAM',exploration:L,enemies:[],props:[],objective:{x:X.exit?.x,y:X.exit?.y},samongR103:{zone:id,portal:null}};
  if(id!==S1)sb.room.props.push(mk('back',{x:L.entry.x+1.6,y:L.entry.y}));if(portal&&X.exit){sb.room.samongR103.portal={x:X.exit.x,y:X.exit.y,label:'다음 구역'};sb.room.props.push(mk('portal',X.exit));}
  sb.player.x=L.entry.x;sb.player.y=L.entry.y;sb.tick(.01);return L;};
 const run=(s,dt=.05)=>{for(let t=0;t<s;t+=dt)sb.tick(dt);};
 return{w,sb,log,A,enter,run};}
const G=make(),lay=id=>G.w.SM.layoutFor(G.w.SM.episodes.findIndex(e=>e.key===G.w.zones.get(id).k),G.w.Z.stageOf(G.w.zones.get(id).z),id);
const boxOf=(id,name)=>{const p=D.zone[id].props.find(q=>q[0]===name),b=D.art[name][7][0];return[p[1]+b[0],p[2]+b[1],p[1]+b[2],p[2]+b[3]];};
const gap=(b,p)=>Math.hypot(Math.max(b[0]-p.x,0,p.x-b[2]),Math.max(b[1]-p.y,0,p.y-b[3]));

// 1. 자리: 층계 바로 앞, 영웅이 설 수 있는 바닥
const foot=(name,id,at,stair,side)=>{const L=lay(id),b=boxOf(id,stair),hit=(x,y,r)=>G.w.wall(L,x,y,r)||(D.zone[id].solid||[]).some(s=>x>s[0]-r&&x<s[2]+r&&y>s[1]-r&&y<s[3]+r);
 ok(name+' 층계 첫 단 바로 앞이다',gap(b,at)>0&&gap(b,at)<=1,gap(b,at)+' '+flat(at));ok(name+' 층계가 바라보는 쪽이고 폭 안이다',side==='s'?at.y>b[3]&&at.x>b[0]&&at.x<b[2]:at.x>b[2]&&at.y>b[1]&&at.y<b[3],flat([at,b]));
 ok(name+' 설 수 있다',!hit(at.x,at.y,.3));};
foot('현관 다음 길:',S1,lay(S1).samongR103.exit,'s2_stairup_n','s');foot('복도 다음 길:',S2,lay(S2).samongR103.exit,'s2_stairup_n','s');
{G.enter(S2);const q=G.sb.room.props.find(p=>p.samongR103==='back');foot('복도 이전 길:',S2,q,'s2_stairup_w','e');
 const L=lay(S2),e=L.entry,d=Math.hypot(e.x-q.x,e.y-q.y);ok('복도에는 서쪽 층계에서 내려선 자리로 들어온다',d<=2.2,d);ok('들어온 자리에 설 수 있다',!G.w.wall(L,e.x,e.y,.3)&&gap(boxOf(S2,'s2_stairup_w'),e)>.3);
 // 순찰자가 도는 길이 들어온 자리에서 멀다(들어오자마자 들키지 않게)
 const seg=(p,a,b)=>{const t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2)));return Math.hypot(a.x+(b.x-a.x)*t-p.x,a.y+(b.y-a.y)*t-p.y);};
 const m=Math.min(...L.samongR103.patrol.flatMap(r=>r.map((a,i)=>seg(e,a,r[(i+1)%r.length]))));ok('들어온 자리는 순찰 길에서 10칸 넘게 떨어진다',m>10,m);}
// 2. 다른 방은 한 글자도 바뀌지 않는다
{const diff=ids.filter(id=>id!==S1&&id!==S2&&flat(base.layoutOf(id))!==flat(lay(id)));ok('나머지 구역 '+(ids.length-2)+'곳의 지형·문 자리가 그대로다',ids.length>50&&!diff.length,diff.join());
 const strip=L=>flat({...L,entry:0,samongR103:{...L.samongR103,exit:0,centre:0}});ok('두 방도 바닥·벽은 그대로다',strip(base.layoutOf(S1))===strip(lay(S1))&&strip(base.layoutOf(S2))===strip(lay(S2)));}
// 3. 누르면 걸어 오른 뒤 한 번만 넘어간다
const press=(g,id=S1,at=null)=>{const L=g.enter(id),q=at||L.samongR103.exit;g.sb.player.x=q.x;g.sb.player.y=q.y;g.log.uses.length=0;g.sb.interact();return q;};
{const g=make(),q=press(g);ok('누른 순간에는 아직 넘어가지 않는다',g.log.uses.length===0&&!!g.A?.climbing?.());
 g.sb.interact();g.sb.interact();g.run(.4);g.sb.ctx.commands.length=0;g.sb.drawHero();const c=g.sb.ctx.commands.find(x=>x.type==='image');
 ok('오르는 동안 영웅이 층계 위쪽으로 옮겨 그려진다',c&&c.points[0][1]<-8&&c.points[0][0]>4,flat(c));ok('오르는 동안 걷는 모습이다',g.log.hero.at(-1)?.[2]===true);
 ok('그린 뒤 영웅의 진짜 자리·상태는 그대로다',g.sb.player.x===q.x&&g.sb.player.y===q.y&&g.sb.player.moving===false);
 ok('오르는 동안 다치지 않는다',g.sb.player.invincible>0);g.run(1.6);ok('다 오르면 원래 넘어가기가 꼭 한 번 불린다',g.log.uses.length===1,g.log.uses.length);ok('1.5초 안에 끝난다',!g.A?.climbing?.());
 ok('넘어갈 때 자리는 층계 앞이다',g.log.uses[0]&&Math.hypot(g.log.uses[0][0]-q.x,g.log.uses[0][1]-q.y)<.01);}
{const g=make();const L=g.enter(S2),q=g.sb.room.props.find(p=>p.samongR103==='back');g.sb.player.x=q.x+.5;g.sb.player.y=q.y;g.sb.interact();ok('이전 구역도 서쪽 층계로 걸어 오른다',!!g.A?.climbing?.()&&!g.log.uses.length);g.run(2);ok('이전 구역으로 한 번 넘어간다',g.log.uses.length===1);}
// 4. 경계
{const g=make();const L=g.enter(S1,false);Object.assign(g.sb.player,L.samongR103.exit);g.sb.interact();ok('아직 열리지 않은 층계는 오르지 않는다',!g.A?.climbing?.()&&g.log.uses.length===1);}
{const g=make(),L=lay(S1);press(g,S1,{x:L.samongR103.exit.x,y:L.samongR103.exit.y+3});ok('층계에서 세 칸 떨어지면 오르지 않는다',!g.A?.climbing?.()&&g.log.uses.length===1);}
{const g=make();press(g);g.run(.2);g.sb.player.hp=0;g.run(2);ok('오르다 쓰러지면 넘어가지 않는다',!g.log.uses.length&&!g.A?.climbing?.());}
{const g=make();press(g);g.run(.2);g.enter(S2);g.run(2);ok('오르다 방이 바뀌면 거둔다',!g.log.uses.length&&!g.A?.climbing?.());}
{const g=make();press(g);g.run(.2);g.sb.modal=true;g.run(2);ok('창이 떠 있는 동안 넘어가지 않는다',!g.log.uses.length);g.sb.modal=false;g.run(2);ok('창을 닫으면 이어서 한 번 넘어간다',g.log.uses.length===1);}
{const g=make({still:true});press(g);g.run(.35);ok('움직임 줄이기면 짧게 넘어간다',g.log.uses.length===1);}
{const g=make();const L=g.enter(S1),r=g.sb.room;Object.assign(g.sb.player,L.samongR103.exit);r.props=r.props.filter(p=>p.samongR103!=='portal');g.sb.interact();ok('사념체가 문을 거둔 동안에는 오르지 않는다',!g.A?.climbing?.()&&g.log.uses.length===1);}
// 5. 보이는 것
{const g=make();g.enter(S1);g.log.objective=0;g.log.drawn.length=0;g.sb.draw();ok('층계 방에는 소용돌이 표식을 그리지 않는다',g.log.objective===0);ok('층계 방에는 다음 문 그림을 그리지 않는다',!!g.A&&!g.log.drawn.some(i=>/portal/.test(i)));
 g.enter(S2);g.log.drawn.length=0;g.sb.draw();ok('층계 방에는 이전 문 그림을 그리지 않는다',!!g.A&&!g.log.drawn.some(i=>/back|portal/.test(i)));
 const other=ids.find(i=>i==='sz115-S02-3');g.enter(other);g.log.objective=0;g.log.drawn.length=0;g.sb.draw();ok('층계 없는 방의 문과 표식은 그대로다',g.log.objective===1&&g.log.drawn.some(i=>/back/.test(i)));
 press(g,other);ok('층계 없는 방은 누르는 즉시 넘어간다',g.log.uses.length===1);
 const h=make();h.enter(S1);const t=h.w.sb.__STORYWORLD_SAMONG_ZONES_R115__.hudText(h.sb.room,h.w.zones.get(S1).z).text;ok('안내 글이 층계를 가리킨다',/층계/.test(t)&&!/문/.test(t),t);}
// 6. 끄기
{const g=make({pref:'0'});const id=S1,L=g.enter(id);ok('끄면 자리가 예전 그대로다',flat(L.samongR103.exit)===flat(base.layoutOf(id).samongR103.exit));press(g);ok('끄면 누르는 즉시 넘어간다',g.log.uses.length===1);}
// 7. 연결
{const h=rd(path.join(RT,'index.html'));ok('index.html 에 한 번 실린다',h.split('<script src="./'+FILE+'"></script>').length===2);ok('층계 자료·사몽 코드 뒤에 실린다',h.indexOf(FILE)>h.indexOf('samong-set-r1620.js')&&h.indexOf(FILE)>h.indexOf('samong-r103.js'));
 ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(FILE));ok('배포 검사 줄에 있다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('r4370-cpu-check.cjs'));
 ok('문 위 청록 소용돌이(R165)가 층계 방에서 빠진다',/STAIRS_R4370/.test(rd(path.join(SRC,'effects-r165.js'))));}
// 8. 문 안으로 들어가기·내려서기(R4371 심사 권고): 문턱을 넘는 끝에는 깊이가 층계 그림 뒤로 넘어가 문틀·벽이 영웅과 무기를 가린다, 내려설 때는 층계 가운데로 온다
{const g=make(),q=press(g),p=D.zone[S1].props.find(r=>r[0]==='s2_stairup_n'),line=p[1]+p[2],shot=()=>{g.sb.ctx.commands.length=0;g.sb.drawHero();return g.sb.ctx.commands.find(c=>c.kind==='image');},
  same=c=>{const o=c.owner,a=g.sb.project(o.x,o.y),b=g.sb.project(q.x,q.y);return Math.hypot(a.x-b.x-c.points[0][0],a.y-o.renderHeight*41.64-b.y-c.points[0][1]);};
 g.run(.6);const m=shot();ok('층계 가운데를 오르는 동안은 층계 그림보다 앞에 선다',m.owner.x+m.owner.y>line+.5,m.owner.x+m.owner.y-line);ok('앞에 선 동안 3D 자리와 그림 자리가 같다',same(m)<.5,same(m));
 while(g.A.climbing()&&g.A.climbing().t<.18+.92*.83)g.sb.tick(.01);const e=shot();ok('문턱을 넘으면 층계 그림 뒤로 들어간다',e.owner.x+e.owner.y<line-.9,e.owner.x+e.owner.y-line);ok('뒤로 들어가도 화면 자리가 튀지 않는다',same(e)<.5,same(e));
 g.sb.modal=true;g.run(.3);g.sb.modal=false;g.run(.2);const w=shot();ok('넘어가기 전 글이 뜨는 동안에도 영웅은 문 안에 있어 보이지 않는다',!w);}
{const g=make();press(g);g.run(1.3);g.enter(S2);g.sb.tick(.01);const s=g.A.stairsOf(S2).back,far=[];ok('건너편에서 내려서는 모습으로 나타난다',g.A.arriving()!==null);let n=0,last=null;
 for(let i=0;i<60&&g.A.arriving()!==null;i++){g.sb.ctx.commands.length=0;g.sb.drawHero();const c=g.sb.ctx.commands.find(c=>c.kind==='image'),b=g.sb.project(g.sb.player.x,g.sb.player.y),f=g.sb.project(s.x,s.y),X=b.x+c.points[0][0]-f.x,Y=b.y+c.points[0][1]-f.y,d=Math.hypot(X/34,Y/17);last=[c.points[0][0],c.points[0][1]];
  /* 첫 단보다 높이 떠 있으면(Y<0) 층계 위다. 서쪽 층계의 가운데 줄: x 로 k 칸 들어가면 화면은 (-34k, -17k-높이), 높이는 문턱까지 고르게 오른다 */const k=-X/34,line=-17*k-41.64*k*1.26/2.55;if(Y<-2){n++;far.push(Math.abs(Y-line)<2?k:NaN);}g.sb.tick(.03);}
 ok('층계 위에 있는 동안은 가운데 줄을 밟고 내려온다',n>=6&&!far.some(Number.isNaN)&&far.every((v,i)=>!i||v<=far[i-1]+1e-6),flat(far));ok('다 내려서면 진짜 자리에 이어진다',last&&Math.hypot(...last)<6,flat(last));}
console.log(`R4370: ${n-bad}/${n}`);process.exit(bad?1:0);
