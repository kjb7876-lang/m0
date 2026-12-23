// R1670 화살표 연결 — 실제 화면 검사(헤드리스 크로미움, 소프트웨어 렌더링. GPU·휴대폰·자연 플레이 확인이 아님)
//  장치 목표를 걸면 ① 나침반 글·거리·바늘이 그쪽을 가리키고 ② 길잡이가 걸어가 써 주고 ③ 끝나면 원래 목표로 돌아오고 ④ 못 가는 곳이면 포기한다.
//  실행: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1670/r1670-browser.mjs
import {boot,go,chromium} from '../r444/lib.mjs';
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log(p?'PASS':'FAIL',n,p?'':JSON.stringify(d));};
const b=await chromium.launch();try{const {p}=await boot(b,{vp:{width:960,height:540}});await go(p,'dist03');
 await p.evaluate(()=>{const t0=tick;window.__stop=true;tick=function(dt,...a){if(window.__stop)return;return t0.call(this,dt,...a);};
  window.__adv=async(s,until)=>{const n=Math.round(s*30);for(let i=0;i<n;i++){if(modal)closePanel(true);for(let k=0;k<160&&storyScene;k++)advanceScene();player.hp=maxHP();for(const e of room.enemies)if(!e.boss)e.cd=9;t0(1/30);cameraTick(1/30);if(until?.())return i/30;if(i%60===59){updateHUD();await new Promise(r=>setTimeout(r,0));}}return -1;};
  window.__read=()=>{updateHUD();const el=document.getElementById('navCompassR100');return el?el.innerText.replace(/\s+/g,' ').trim():null;};});
 const r=await p.evaluate(async()=>{const N=window.__STORYWORLD_GIMMICK_NAV_R1670__,out={};await window.__adv(1);out.base=window.__read();
  let spot=null;for(let d=9;d>4&&!spot;d-=.5)for(let a=0;a<32&&!spot;a++){const x=player.x+Math.cos(a*Math.PI/16)*d,y=player.y+Math.sin(a*Math.PI/16)*d;if(!blocked(x,y,.4,room)&&findPath(player,{x,y})?.length)spot={x,y};}
  out.spot=spot;let used=0;N.set('qa',{...spot,label:'횃불 되살리기',reach:1.2,prio:10,use(){used++;if(used>=3)N.clear('qa');}});await window.__adv(.3);await new Promise(r=>setTimeout(r,400));out.goal=N.goal();out.on=window.__read();
  const q0=project(player.x,player.y),q1=project(spot.x,spot.y);out.dir=[Math.sign(Math.round((q1.x-q0.x)/12)),Math.sign(Math.round((q1.y-q0.y)/12))];
  const nd=document.querySelector('#navCompassR100 [style*="rotate"], #navCompassR100 .needle, #navCompassR100 svg *[transform]');out.needle=nd?(nd.style.transform||nd.getAttribute('transform')||''):'';out.want=+(Math.atan2(q1.y-q0.y,q1.x-q0.x)*180/Math.PI).toFixed(0);
  document.getElementById('navCompassR100').click();out.guideOn=!!guide;/* 사람이 나침반을 눌러 길잡이를 켜는 것과 같은 길 */
  out.walked=await window.__adv(20,()=>used>=3);out.used=used;await window.__adv(.3);await new Promise(r=>setTimeout(r,400));/* 나침반은 화면 시계로 다시 그린다 */out.after=window.__read();out.goalAfter=N.goal();
  let why=null;const w=[];for(let a=0;a<64&&!w.length;a++)for(let d=3;d<14;d+=.5){const x=player.x+Math.cos(a*Math.PI/32)*d,y=player.y+Math.sin(a*Math.PI/32)*d;let deep=true;for(let q=0;q<16&&deep;q++)for(const r of [0,.7,1.4,2])if(!blocked(x+Math.cos(q*Math.PI/8)*r,y+Math.sin(q*Math.PI/8)*r,.1,room)){deep=false;break;}if(deep){w.push({x,y});break;}}
  out.wall=w[0]||null;N.set('qa2',{...w[0],label:'막힌 곳',reach:.5,use(){},onGiveUp:y=>{why=y;}});out.gaveUp=await window.__adv(20,()=>why);out.why=why;out.err=N.inspect().lastError||null;return out;});
 console.log(JSON.stringify(r));
 ok('① 나침반이 장치 이름과 거리를 보이고 바늘이 그쪽을 가리킨다',/횃불 되살리기/.test(r.on)&&/\d+\s*m/.test(r.on)&&Math.abs(parseFloat((r.needle.match(/-?[\d.]+/)||[999])[0])-r.want)<=12,r);
 ok('② 나침반을 눌러 길잡이를 켜면 걸어가 세 번 쓴다',r.guideOn&&r.used>=3&&r.walked>0,r);
 ok('③ 끝나면 원래 목표로 돌아온다',r.after&&!/횃불 되살리기/.test(r.after)&&!r.goalAfter,r);
 ok('④ 갈 수 없는 자리는 포기하고 알린다',r.why==='stall'&&r.gaveUp>0,r);
 ok('⑤ 오류 없음',!r.err,r.err);
}finally{await b.close();}
console.log(`R1670 browser ${checks.filter(Boolean).length}/${checks.length}`);process.exit(checks.every(Boolean)?0:1);
