// R4370 브라우저 검사(헤드리스 Chromium). 진짜 게임에서 층계로 넘나들기·화살표·자동 이동·이전 구역·저장 뒤 이어하기를 본다.
//  STORYWORLD_URL=http://127.0.0.1:4410/m0/ node r4370-browser.mjs [flow|guide|save|mobile]
import {boot,startStory,skip} from '../r1016/lib.mjs';
const part=process.argv[2]||'flow',checks=[],ok=(n,p,d='')=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+' '+(p?'':JSON.stringify(d)));};
const S1='sz115-S02-1',S2='sz115-S02-2',S3='sz115-S02-3',{b,p}=await boot({viewport:{width:640,height:360},mobile:part==='mobile'});p.setDefaultTimeout(60000);await startStory(p,part!=='save');
//  777 은 저장하지 않으므로 저장 검사는 이야기를 다 깬 여정으로 한다
const resume=async()=>{await p.reload({waitUntil:'domcontentloaded'});await p.locator('#campaignContinue54').click();if(await p.locator('#slotConfirmR73').isVisible().catch(()=>false))await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading);await p.waitForTimeout(800);await skip(p);};
if(part==='save'){await p.evaluate(()=>{for(const id of __STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x)){progress.STORY[id]=true;visited.add('STORY:'+id);(progress.DREAM??={})[id]=true;visited.add('DREAM:'+id);player.progressionR62.clears['STORY:'+id]=true;}ending.STORY=true;saveGame(false);});await resume();}
const at=()=>p.evaluate(()=>({z:room?.samongR103?.zone,x:+player.x.toFixed(2),y:+player.y.toFixed(2),climbs:__STORYWORLD_STAIRS_R4370__?.inspect().stats.climbs,ar:__STORYWORLD_STAIRS_R4370__?.inspect().stats.arrivals,goal:__STORYWORLD_NAV_GOAL_R103__()}));
//  넘어가는 길에 원문 글이 뜨는 방이 있다(순찰자가 도는 복도 → 다음 구역) → 사람이 넘기듯 넘기며 기다린다
const settle=async z=>{for(let i=0;i<160&&!await p.evaluate(z=>room?.samongR103?.zone===z&&!loading,z);i++){await skip(p);await p.waitForTimeout(250);}for(let i=0;i<4;i++){await skip(p);await p.waitForTimeout(250);}};
const go=async z=>{await p.evaluate(async z=>{if(modal)closePanel(true);await __STORYWORLD_SAMONG_R103__.goZone(z);},z);await settle(z);};
const open=()=>p.evaluate(()=>{guide=false;auto=false;room.enemies.length=0;const S=__STORYWORLD_SAMONG_R103__.state(),z=room.samongR103.zone;if(!S.zoneDone.includes(z))S.zoneDone.push(z);}).then(()=>p.waitForFunction(()=>room.samongR103.portal));
const stand=(k,off=.5)=>p.evaluate(([k,off])=>{const z=room.samongR103.zone,s=__STORYWORLD_STAIRS_R4370__.stairsOf(z)[k];player.x=s.x-s.dir[0]*off;player.y=s.y-s.dir[1]*off;cam={x:player.x,y:player.y};route=[];return s;},[k,off]);
const near=(a,s,d)=>Math.hypot(a.x-s.x,a.y-s.y)<=d;
if(part==='flow'||part==='mobile'){await go(S1);await open();let s=await stand('portal'),a=await at();ok('열린 뒤 화살표가 층계 앞을 가리킨다',a.goal&&Math.hypot(a.goal.x-s.x,a.goal.y-s.y)<.01,a);
 if(part==='mobile')await p.waitForTimeout(400);await p.evaluate(()=>interact());ok('누르면 오르기 시작하고 아직 같은 방이다',await p.evaluate(z=>!!__STORYWORLD_STAIRS_R4370__.climbing()&&room.samongR103.zone===z,S1));
 await settle(S2);a=await at();const back=await p.evaluate(z=>__STORYWORLD_STAIRS_R4370__.stairsOf(z).back,S2);ok('층계를 오르면 복도의 서쪽 층계 곁에 선다',near(a,back,2.2),a);ok('이전 문도 서쪽 층계 앞에 있다',await p.evaluate(([x,y])=>{const q=room.props.find(p=>p.samongR103==='back');return Math.hypot(q.x-x,q.y-y)<.01;},[back.x,back.y]));
 await p.evaluate(()=>{room.enemies.length=0;});await stand('back');await p.evaluate(()=>interact());await settle(S1);a=await at();ok('서쪽 층계로 현관에 돌아오면 그 층계 앞이다',near(a,s,.6),a);
 if(part==='flow'){await go(S2);await p.evaluate(()=>{room.enemies.length=0;});await p.waitForFunction(()=>(room.enemies.length=0,room.samongR103.portal)||true);await open();await stand('portal');await p.evaluate(()=>interact());await settle(S3);ok('복도 끝 층계는 다음 구역으로 넘어간다',(await at()).z===S3,await at());
  await p.evaluate(()=>{room.enemies.length=0;const q=room.props.find(p=>p.samongR103==='back');player.x=q.x;player.y=q.y;interact();});await settle(S2);a=await at();const nx=await p.evaluate(z=>__STORYWORLD_STAIRS_R4370__.stairsOf(z).portal,S2);ok('층계 없는 방의 이전 문은 예전처럼 넘어가고 층계 앞에 선다',near(a,nx,.6),a);}}
if(part==='guide'){await go(S1);await open();await stand('portal',5);await p.evaluate(()=>{guide=true;});await p.waitForFunction(z=>room?.samongR103?.zone===z,S2,{timeout:80000}).catch(()=>{});const a=await at();ok('자동 이동이 층계까지 걸어가 스스로 오른다',a.z===S2&&a.climbs===1,a);}
if(part==='save'){await go(S2);await open();ok('복도에서 저장한다',await p.evaluate(()=>{saveGame(false);return !!__STORYWORLD_SAMONG_R103__.state().zone;}));
 await resume();await settle(S2);
 const a=await at(),e=await p.evaluate(()=>({x:room.exploration.entry.x,y:room.exploration.entry.y}));ok('이어 하면 복도의 층계 곁에서 시작한다',near(a,e,1.2),[a,e]);
 await p.evaluate(()=>{room.enemies.length=0;});await stand('back');await p.evaluate(()=>interact());await settle(S1);ok('이어 한 뒤에도 층계로 돌아간다',(await at()).climbs===1,await at());}
ok('층계 코드 오류 없음',await p.evaluate(()=>__STORYWORLD_STAIRS_R4370__.inspect().stats.errors===0),await p.evaluate(()=>__STORYWORLD_STAIRS_R4370__.inspect()));ok('화면 오류 없음',!p.errors.filter(e=>/^PAGEERR/.test(e)).length,p.errors.slice(0,3));
await b.close();const bad=checks.filter(x=>!x).length;console.log(`R4370 browser ${part} ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
