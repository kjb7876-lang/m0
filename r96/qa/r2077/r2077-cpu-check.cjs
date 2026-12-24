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
console.log(`R2077 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
