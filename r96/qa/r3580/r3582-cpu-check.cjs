// R3582 제72문의 그림자(R1241)가 뒤에 서 있으면서 보스·영웅의 몸을 검게 덮던 것. 실제 파일을 vm 에서 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}};
const src=fs.readFileSync(path.join(R,'client-source/boss72-shadows-r1241.js'),'utf8');
function world(boss,hero,center){const A=[];let ga=1;const st=[];const ctx={save(){st.push(ga);},restore(){ga=st.pop();},get globalAlpha(){return ga;},set globalAlpha(v){ga=v;},drawImage(im){A.push([cur,im.src,ga]);},beginPath(){},ellipse(){},fill(){},stroke(){},scope(o,fn){const c=cur;cur=o;fn();cur=c;}};let cur=null;
 const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,started:true,loading:false,modal:false,storyScene:null,player:{hp:99,invincible:0,...hero},ctx,room:{id:'ep1b01',enemies:[]},effects:[],TILE:34,zoom:1,project:(x,y)=>({x:(x-y)*22+480,y:(x+y)*11}),actorHeight:()=>60,readyImage:p=>({image:{src:p,width:2304,height:256,naturalWidth:2304}}),blocked:()=>false,hurt:()=>'hit',drawEffect(){},tick(){},settings:{},console};
 sb.window.window=sb.window;vm.createContext(sb);vm.runInContext(src,sb);const b={id:'b',nativeId:'mb-ep1b01',name:'교만의 잔향 · 제72문',boss:true,hp:1000,maxHp:1000,damage:20,spawnState:'active',radius:.6,...boss};sb.room.enemies.push(b);
 if(center)sb.window.__STORYWORLD_HIT_CENTER_R259__={centreOf:e=>e===b?center(sb.project(b.x,b.y)):null};
 const out=[];for(let i=0;i<30*26;i++){sb.time+=1/30;sb.tick(1/30);const m=sb.effects.find(x=>x?.type==='r1241-fx');A.length=0;if(m)sb.drawEffect(m);for(const [o,s,a] of A)if(/rise/.test(s))out.push({x:o.x,y:o.y,a,g:o.groundAligned});}return {out,b,sb};}
const P=(x,y)=>[(x-y)*22+480,(x+y)*11];
{const h=200,w=150,W=world({x:14,y:12},{x:13,y:12},q=>({cx:q.x,top:q.y-h,bottom:q.y,h,w}));const {out,b}=W;ok(out.length>300,'그림자가 나옴 '+out.length);
 const [bx,by]=P(b.x,b.y),over=q=>{const [x,y]=P(q.x,q.y);return Math.abs(x-bx)<w*.4&&y>by-h*.75&&y<by-2;},behind=out.filter(q=>q.x+q.y<b.x+b.y-.1&&over(q)),front=out.filter(q=>q.x+q.y>Math.max(b.x+b.y,25)+.1),far=out.filter(q=>{const [x]=P(q.x,q.y);return Math.abs(x-bx)>w&&Math.abs(x-P(13,12)[0])>w;});
 ok(behind.length>10,'보스 뒤에 선 그림자가 있음 '+behind.length);ok(behind.every(q=>q.a<=.3),'보스 뒤에서 몸과 겹치면 옅게 '+Math.max(...behind.map(q=>q.a)));ok(behind.every(q=>q.a>0),'사라지지는 않음(피할 자리를 알 수 있게)');
 ok(front.length>10&&front.every(q=>q.a===1),'앞에 선 그림자는 그대로');ok(far.length>10&&far.every(q=>q.a===1),'겹치지 않는 그림자는 그대로');}
{const {out}=world({x:14,y:12},{x:13,y:12},null);ok(out.length>300,'몸 크기를 모를 때도 그려짐');ok(out.every(q=>q.a>0&&q.a<=1),'값이 깨지지 않음');}
ok(src===fs.readFileSync(path.join(R,'runtime-text/boss72-shadows-r1241.js'),'utf8'),'원본 = 사본');
if(fail){console.log('R3582 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R3582 cpu-check PASS '+n);
