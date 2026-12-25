'use strict';
// R2077 첫 거점 그림 미리 받기: 첫 화면에 머무는 동안 들어갈 곳(새 게임 = 거점, 이어하기 = 저장된 곳)의 R1740 그림을 받아 둔다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.resolve(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,300));},rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const src=rd('client-source/first-face-r2066.js'),html=rd('runtime-text/index.html');ok(src===rd('runtime-text/first-face-r2066.js'),'runtime-text 사본 = client-source');
const win={localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};win.window=win;
vm.runInNewContext(src,{window:win,localStorage:win.localStorage,setTimeout(){},performance,document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},readyState:'complete'}});
const want=win.__STORYWORLD_FIRST_FACE_R2066__.setArt;ok(typeof want==='function','setArt(묶음들, 지역) 이 있음');
if(want){const P={};vm.runInNewContext(rd('client-source/story-set-r1740-p1.js'),{window:P});const packs=P.__STORYWORLD_STORY_SET_PACKS_R1740__,hub=want(packs,'hub');
 ok(hub.includes('assets/r1740/atlas/hub.webp')&&hub.includes('assets/r1740/decal/p1-world.webp'),'거점의 묶음 그림과 바닥 그림이 들어 있음',hub);
 ok(new Set(hub).size===hub.length,'같은 그림을 두 번 받지 않음',hub);ok(hub.every(p=>fs.existsSync(path.join(R,'runtime-text',p))),'모두 있는 파일',hub);
 ok(!hub.some(p=>/atlas\/(?!hub)/.test(p)),'다른 지역 묶음은 받지 않음',hub);const kb=hub.reduce((a,p)=>a+fs.statSync(path.join(R,'runtime-text',p)).size,0)/1024;ok(kb<1500,'거점 그림이 1.5MB 아래',Math.round(kb));
 const d0=want(packs,'dist00');ok(d0.length>0&&d0.includes('assets/r1740/atlas/dist00.webp'),'이어하기: 저장된 곳의 그림',d0);
 for(const [a,b] of [[undefined,'hub'],[[],'hub'],[packs,'없는곳'],[packs,undefined],[[{}],'hub'],[[{zone:{hub:{}}}],'hub'],[[null],'hub']]){let v;try{v=want(a,b);}catch(e){v=String(e);}ok(Array.isArray(v)&&v.length===0,'없는 묶음·지역이면 빈 목록 '+JSON.stringify([a===packs?'packs':a,b]),v);}}
ok(/fetchPriority='low'/.test(src),'낮은 우선순위로 받음(첫 화면 그림·글꼴보다 뒤)');ok(html.indexOf('./story-set-r1740-p1.js')>0,'R1740 자료가 이 판에 있음');
ok(/r2077-cpu-check/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'자동 검사에 들어 있음');
// 거점 색: PC 에서만 갈색 공기 겹(R123 'color' 섞기)과 색 빼기 필터가 푸른 돌과 화톳불의 색을 지워 회색으로 보였다(12-24 헤드리스 실측 채도 29, 겹을 빼면 59)
{const load=id=>{const w={localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),addEventListener(){}};w.window=w;const sb={window:w,localStorage:w.localStorage,document:{readyState:'complete',getElementById:()=>null,querySelector:()=>null,addEventListener(){}},performance,setTimeout(){},setInterval(){},settings:{},layer:'STORY',zone:id,time:0,zoom:1,player:{x:5,y:5,hp:777},room:{id,enemies:[]},tick(){sb.time+=.1;},addEventListener(){}};vm.createContext(sb);
  vm.runInContext(rd('client-source/region-score-r1670-data.js'),sb);vm.runInContext(rd('client-source/story-tone-r1671.js'),sb);sb.tick(.1);sb.tick(.1);const L=w.__STORYWORLD_STORY_TONE_R1671__.light();return L&&{L,css:L.css({rust:.12,shade:.14,vig:.36},.14,false),sb,w};};
 const al=c=>+/,([\d.]+)\)$/.exec(c)[1],h=load('hub'),r=load('dreamRest'),d=load('dist00');ok(h&&r&&d,'부별 빛이 세 곳에서 나옴');
 if(h&&r&&d){ok(al(h.css.rust)<=.08&&al(h.css.rust)>0,'거점: 갈색 공기 겹이 옅음',h.css.rust);ok(typeof h.L.filter==='string'&&/contrast/.test(h.L.filter)&&!/saturate|sepia|hue-rotate/.test(h.L.filter),'거점: 색을 빼는 필터 없이 대비만',h.L.filter);
  ok(Math.abs(al(r.css.rust)-.204)<.002&&!r.L.filter,'다른 쉼터는 그대로',[r.css.rust,r.L.filter]);ok(Math.abs(al(d.css.rust)-.204)<.002&&!d.L.filter,'첫 싸움터는 그대로',[d.css.rust,d.L.filter]);ok(h.L.key!==r.L.key,'거점에서 다른 쉼터로 옮기면 다시 칠함',[h.L.key,r.L.key]);
  h.sb.room={id:'dreamRest',enemies:[]};h.sb.zone='dreamRest';h.sb.tick(.1);h.sb.tick(.1);const m=h.w.__STORYWORLD_STORY_TONE_R1671__.light();ok(m&&!m.filter,'같은 창에서 옮겨 가도 거점 값이 남지 않음',m&&m.filter);}}
// 안내 글: 걷기 안내와 아래 한 줄이 겹치지 않고, 나침반이 이미 말하는 줄은 되풀이하지 않는다
{const duel=rd('client-source/first-duel-r2071.js'),step=rd('client-source/first-step-r2074.js'),hud=rd('client-source/first-hud-r2069.js');
 ok(/FAR=\/\^다음 포탈 \\d\+m\//.test(step)&&/FAR\.test\(t\)/.test(step),'PC: 나침반이 거리를 알려 주는 "다음 포탈 15m" 줄은 쓰지 않음');ok(/--x2071b,0px\) \+ (\d+)px/.test(duel)&&+/--x2071b,0px\) \+ (\d+)px/.exec(duel)[1]<=30,'걷기 안내는 영웅 발밑보다 아래에');
 ok(/:has\(#x2071\.on\)[^\n]{0,80}#noticeShelfR63R2/.test(duel),'안내가 떠 있는 동안 아래 한 줄은 물러남');ok(/#noticeShelfR63R2 :is\(#hint,#toast\)/.test(hud),'아래 한 줄 글이 읽히는 크기와 색');}
// 미리 받기: 바닥 결과 강처럼 흐르는 그림도 들어 있음
if(want){const P={};vm.runInNewContext(rd('client-source/story-set-r1740-p1.js'),{window:P});const hub=want(P.__STORYWORLD_STORY_SET_PACKS_R1740__,'hub');ok(hub.includes('assets/r1740/decal/p1-root.webp'),'거점의 뿌리 흐름 그림도 미리 받음',hub);ok(hub.some(p=>/tiles\/p1m\./.test(p))&&hub.some(p=>/tiles\/p1m2\./.test(p)),'거점의 바닥·바위 결도 미리 받음',hub);}
console.log(`R2077 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
