// R2184 맘몬 두 지역(ep1b06 맘몬의 금고 · ep1b06b 눈보라 속의 소년)에 남아 있던 예외 풀기와 선화 장면 두 편 CPU 검사.
// 근거: 사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게".
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,300));}};
const code=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/mg,'');
// ───────── 1) 보스방 정리(R438)
{const src=C('bossroom-tidy-r438.js'),g={localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0,console};g.window=g;vm.createContext(g);vm.runInContext(src,g);const T=g.__STORYWORLD_BOSSROOM_TIDY_R438__;
 ok('R438: the vault (ep1b06) is one of the tidied sin boss rooms',T.SIN.includes('ep1b06'),T.SIN);
 ok('R438: the other five sin rooms are still there',['ep1b02','ep1b03','ep1b04','ep1b05','ep1b07'].every(z=>T.SIN.includes(z)));
 const P=(id,x,y,o)=>({id,x,y,...o}),F=o=>({r224Furniture:true,r80Dressing:true,...o});
 // 헤드리스에서 잰 실제 자리(ep1b06, 틀 [6,6,26,20])
 const mk=(id,sin=true)=>({id,layer:'STORY',exploration:{...(sin?{sinRoomArt:'sin-room-art-v1'}:{}),mammonBossroom:'mammon-bossroom-v3',worldWardR81:{bossBounds:[6,6,26,20]}},props:[
  P('r224:furn:0',20.3,6.8,F({path:'assets/world-r80/r80-018.webp'})),P('r224:furn:1',17.1,6.8,F({path:'assets/world-r80/r80-018.webp'})),P('r224:furn:2',6.8,18.2,F({path:'assets/world-r80/r80-045.webp'})),
  P('r224:furn:3',6.8,15,F({path:'assets/world-r80/r80-027.webp',r303Hide:true})),P('r224:furn:far',29.01,30,F({path:'assets/world-r80/r80-045.webp'})),
  P('r224:furn:edge',29,23,F({path:'assets/world-r80/r80-045.webp'})),P('r224:furn:past',29.2,23,F({path:'assets/world-r80/r80-045.webp'})),
  P('r81:scene:out',27.5,12,{r80Dressing:true}),P('r81:scene:in',18,12,{r80Dressing:true}),
  P('sin-art:ep1b06:desk',14,7.3,{sinArt:true}),P('sin-art:ep1b06:trolley',24.5,7,{sinArt:true}),P('r74:ep1b06:door-0',20,20,{r74Door:true}),P('named',17,7,{name:'장부',r224Furniture:true}),P('box',25,8,{chest:true})]});
 const a=mk('ep1b06');T.tidy(a);const ids=a.props.map(q=>q.id);
 ok('R438 vault: shared furniture piled around the desk, chair and drawers is removed',['r224:furn:0','r224:furn:1','r224:furn:2','r224:furn:3'].every(i=>!ids.includes(i)),ids);
 ok('R438 vault: boundary — furniture exactly 3 tiles outside the frame goes, just past it stays',!ids.includes('r224:furn:edge')&&ids.includes('r224:furn:past')&&ids.includes('r224:furn:far'),ids);
 ok('R438 vault: dressing half buried in the dark margin goes, dressing inside the frame stays',!ids.includes('r81:scene:out')&&ids.includes('r81:scene:in'));
 ok('R438 vault: the office set, doors, named things and chests stay',['sin-art:ep1b06:desk','sin-art:ep1b06:trolley','r74:ep1b06:door-0','named','box'].every(i=>ids.includes(i)));
 ok('R438 vault: a second pass changes nothing',T.tidy(a)===0);
 const b=mk('ep1b06b',false),len=b.props.length;T.tidy(b);ok('R438: the snow lodge has no authored set, so nothing is taken from it',b.props.length===len);
 const d=mk('ep1b06');d.layer='DREAM';T.tidy(d);ok('R438: dream copy of the room untouched',d.props.length===len);
 ok('R438: runtime copy matches',RT('bossroom-tidy-r438.js')===src);}
// ───────── 2) 보스 그림 한 형태·한 크기(R463)
{const w={};vm.runInNewContext(C('sin-boss-art-r463-data.js'),{window:w});const D=w.__STORYWORLD_SIN_BOSS_ART_R463_DATA__;
 const A=D['b06-boss'],B=D['b06b-boss'];ok('R463: both Mammon bosses are in the data',!!A&&!!B,Object.keys(D));
 if(A&&B){
  ok('R463: zones',A.zone==='ep1b06'&&B.zone==='ep1b06b');
  ok('R463: the adult keeps the general manager body, the boy keeps the child body',/greed_general_manager_phase0\.webp$/.test(A.idle)&&/greed_child_phase0\.webp$/.test(B.idle),[A.idle,B.idle]);
  ok('R463: phase-0 art is never remapped',[A,B].every(d=>Object.keys(d.remap).every(p=>!/phase0/.test(p))));
  ok('R463: demon form art is remapped for both',[A,B].every(d=>Object.keys(d.remap).some(p=>/_demon\.webp$/.test(p))),[Object.keys(A.remap),Object.keys(B.remap)]);
  ok('R463: visible heights measured for every listed path',[A,B].every(d=>[d.idle,d.attack,...Object.keys(d.remap)].every(p=>d.vis[p]>150)));
  const run=(zone,id,phase,p,atk)=>{const draws=[],g={window:{},localStorage:{getItem:()=>null,setItem(){}},room:{id:zone},draws,addImage(){}};g.window.__STORYWORLD_SIN_BOSS_ART_R463_DATA__=D;vm.createContext(g);
   vm.runInContext(`var readyImage=function(p){return{image:{},path:p};};var drawEnemy=function(e){draws.push({phase:e.phase,path:e.path,img:readyImage(e.path).path});};`,g);vm.runInContext(C('sin-boss-art-r463.js'),g);
   const e={nativeId:id,phase,path:p};g.e=e;vm.runInContext('drawEnemy(e)',g);return{r:draws[0],e,api:g.window.__STORYWORLD_SIN_BOSS_ART_R463__};};
  for(const [zone,id,d] of [['ep1b06','b06-boss',A],['ep1b06b','b06b-boss',B]])for(const p of Object.keys(d.remap).filter(q=>/_(human|demon)\.webp$/.test(q)))for(const ph of [1,2]){
   const {r,e}=run(zone,id,ph,p);ok(`R463 ${id}: phase ${ph} ${p.split('/').pop()} is drawn as the first body and the logic values come back`,r.phase===0&&r.path===d.idle&&r.img===d.idle&&e.phase===ph&&e.path===p,[r,e]);}
  {const p='assets/x_boss_greed_demon.webp',{r}=run('ep1b01','b06-boss',2,p);ok('R463: another room borrowing the id is untouched',r.phase===2&&r.path===p);}
  {const {api}=run('ep1b06','b06-boss',0,A.idle);const L=api.sizeLock({nativeId:'b06-boss'},{sourcePath:A.idle,sourceRect:[0,0,384,512]},1);ok('R463: size lock gives the adult one height (2.1 times the hero)',!!L&&L.band[0]===2.1&&L.band[1]===2.1&&Math.abs(L.frac-A.vis[A.idle]/512)<1e-9,L);
   ok('R463: unknown art still falls back to the old band',api.sizeLock({nativeId:'b06-boss'},{sourcePath:'assets/fx/ring.webp',sourceRect:[0,0,10,10]},1)===null);}
 }
 ok('R463: generator script lists both',/'b06-boss':'ep1b06'/.test(fs.readFileSync(path.join(ROOT,'scripts/r463-sin-boss-art.py'),'utf8'))&&/'b06b-boss':'ep1b06b'/.test(fs.readFileSync(path.join(ROOT,'scripts/r463-sin-boss-art.py'),'utf8')));
 for(const f of ['sin-boss-art-r463.js','sin-boss-art-r463-data.js'])ok('runtime copy matches '+f,RT(f)===C(f));}
// ───────── 2-1) 선화 공통 틀: 가로로 긴 휴대폰(20:9)·21:9 모니터에서 하늘·가장자리 어둠·암전이 화면 끝까지 덮는다
{const s=code(C('lineart-cine-r880.js')),W=640,H=360,num=e=>vm.runInNewContext(e,{W,H});
 const rects=[...s.matchAll(/el\('rect',\{x:([^,]+),y:([^,]+),width:([^,]+),height:([^,]+),fill:'(url\(#r880sky\)|url\(#r880vig\)|#000)'/g)].map(m=>({fill:m[5],x0:num(m[1]),x1:num(m[1])+num(m[3])}));
 ok('frame: sky, edge shade and fade are found',rects.length===3,rects);
 for(const [name,asp] of [['844x390',844/390],['20:9',20/9],['21:9 (3440x1440)',3440/1440]]){const half=H*asp/2;ok(`frame: ${name} is covered to both sides`,rects.length===3&&rects.every(r=>r.x0<=W/2-half-4&&r.x1>=W/2+half+4),[half,rects]);}
 const v=s.match(/id:'r880vig',([^}]*)\}/)?.[1]||'';ok('frame: edge shade keeps its size when the frame grows (fixed coordinates, not a share of the box)',/gradientUnits:'userSpaceOnUse'/.test(v)&&/scale\(518\.4 309\.6\)/.test(v)&&/translate\(320 167\.8\)/.test(v),v);}
// ───────── 3) 선화 장면 두 편(규격·정본·음성·그려지는 값은 r880 검사가 모든 장면에 같은 잣대로 본다)
{const s=C('lineart-scenes-r882.js'),cut=z=>{const i=s.indexOf("A.add({zone:'"+z+"'");if(i<0)return'';const j=s.indexOf('A.add({zone:',i+10);return s.slice(i,j<0?undefined:j);};
 const caps=t=>[...t.matchAll(/\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*'((?:[^'\\]|\\.)*[가-힣][^']*)'\s*\]/g)].map(m=>[+m[1],+m[2],m[3]]);
 const vault=cut('ep1b06'),lodge=cut('ep1b06b');ok('line art: the vault scene exists',!!vault);ok('line art: the snow lodge scene exists',!!lodge);
 const V=caps(vault),L=caps(lodge);ok('line art: four captions each',V.length===4&&L.length===4,[V.length,L.length]);
 const w={};vm.runInNewContext(C('story-canon-r106-data.js'),{window:w});const canon=w.__STORYWORLD_STORY_CANON_R106__.zones,pre=z=>canon[z].blocks.flatMap(b=>b.paras).slice(...canon[z].cuts.pre).join('\n').replace(/\s*\n\s*/g,' ');
 ok('line art: captions follow the order of the story text',[[V,'ep1b06'],[L,'ep1b06b']].every(([c,z])=>{let at=-1;return c.length&&c.every(q=>{const i=pre(z).indexOf(q[2]);const y=i>at;at=i;return y;});}));
 // 보스 등장 장면(R2182)이 이미 보여 주는 순간은 다시 그리지 않는다
 const CINE=[...C('boss-cinematic-r568.js').matchAll(/zone:'(ep1b06b?)',enemy:'[^']+',needle:'([^']+)'/g)].map(m=>[m[1],m[2]]);ok('entrance scenes found',CINE.length===2,CINE);
 ok('line art: does not repeat the sentence of the boss entrance scene',CINE.every(([z,t])=>(z==='ep1b06'?V:L).every(c=>!c[2].includes(t))));
 ok('15세: the sentence about the starved body is not used as a caption',L.every(c=>!/굶어 죽은|시체/.test(c[2])));
 const vd=C('lineart-voice-r888-data.js');ok('line art: every caption has its recording length',[...V,...L].length===8&&[...V,...L].every(c=>vd.includes(crypto.createHash('sha1').update(c[2]).digest('hex').slice(0,16))));
 // 두 줄 자막이 덮는 높이(844×390 에서 잰 값: 화면 위에서 72%)보다 발이 위에 있어야 한다
 {const cam=[...vault.matchAll(/\[(1[2-6](?:\.\d+)?),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\]/g)].map(m=>m.slice(1).map(Number)),GR=+vault.match(/GR=(\d+)/)?.[1],feet=cam.map(([,,y,z])=>180+(GR-y)*z);
  ok('line art: in the wide shot of the vault the feet stay above a two-line caption on a phone',cam.length>=2&&feet.every(y=>(y-14)/360<=.725),[cam,feet.map(y=>(y-14)/360)]);}
 const draw=code(vault+lodge);ok('line art: no lettering in the picture (no numbers or words on price tags)',!!draw&&!/'text'|textContent/.test(draw));
 ok('line art: seeded, so the picture is the same every time',!!draw&&(draw.match(/seeded\(/g)||[]).length>=2&&!/Math\.random/.test(draw));
 ok('line art: runtime copy matches',RT('lineart-scenes-r882.js')===s&&RT('lineart-voice-r888-data.js')===vd);}
// ───────── 4) 남은 예외 문구
for(const f of ['bossroom-tidy-r438.js','sin-boss-art-r463.js','lineart-cine-r880.js','lineart-scenes-r882.js'])ok('no leftover "Mammon left out" note: '+f,!/맘몬[^\n]{0,40}(제외|손대지 않|다른 작업 몫|넣지 않)/.test(C(f)));
ok('CI runs this check',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2184/r2184-cpu-check.cjs'));
console.log(`R2184 CPU ${n-bad}/${n} ok`);process.exit(bad?1:0);
