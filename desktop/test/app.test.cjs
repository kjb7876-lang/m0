'use strict';
// 실제 실행 검사: 인터넷 없이 켜기 → 새 이야기 → 걷기 → 첫 맵 → 저장 → 껐다 켜서 이어 하기.
// SW_APP 에 묶은 실행 파일을 주면 그것을, 없으면 개발용 electron 을 띄운다. 헤드리스(소프트웨어 그래픽)라 실제 PC 의 그래픽·속도는 보지 않는다.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {_electron}=require('playwright-core');
const APP=path.resolve(__dirname,'..'),T=180000;
const SITE=process.env.SW_APP?path.join(path.dirname(process.env.SW_APP),'resources/game'):path.resolve(APP,'../r96/hospital-three-pc/site'),first=d=>d+fs.readdirSync(path.join(SITE,d)).filter(f=>/\.(mp3|ogg)$/.test(f)).sort()[0];
const SOUNDS=['assets/r308/bgm/','assets/r381/voice/'].map(first);
const data=fs.mkdtempSync(path.join(os.tmpdir(),'sw-data-'));
test.after(()=>fs.rmSync(data,{recursive:true,force:true}));

async function open(){
  const args=[...(process.env.SW_APP?[]:[APP]),'--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
  const app=await _electron.launch({executablePath:process.env.SW_APP||undefined,args,env:{...process.env,STORYWORLD_USER_DATA:data},timeout:T});
  const page=await app.firstWindow({timeout:T}),log={outside:[],failed:[],errors:[]};
  // 첫 요청부터 놓치지 않게 듣기 시작한 뒤 다시 연다.
  page.on('request',r=>{if(!/^(storyworld:\/\/game\/|data:|blob:)/.test(r.url()))log.outside.push(r.url());});
  page.on('response',r=>{if(r.url().startsWith('storyworld:')&&r.status()>=400)log.failed.push(r.status()+' '+r.url());});
  page.on('pageerror',e=>log.errors.push(e.message));
  await page.reload({timeout:T});
  return{app,page,log};
}
const settle=page=>page.evaluate(()=>{for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;});
const ready=page=>page.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:T});
const clean=log=>{assert.deepEqual(log.outside,[],'바깥 인터넷 요청');assert.deepEqual(log.failed,[],'못 찾은 게임 파일');assert.deepEqual(log.errors,[],'화면 오류');};

test('실행 파일로 처음부터 이어 하기까지',async()=>{
  let saved;
  {
    const {app,page,log}=await open();
    try{
      assert.equal(await page.title(),'StoryWorld · 합일몽세');
      assert.equal(await page.evaluate(()=>location.origin),'storyworld://game');
      assert.equal(await page.evaluate(()=>typeof require+typeof process),'undefinedundefined','게임 화면에 Node 권한이 없어야 한다');
      const [win]=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().map(w=>({menu:w.isMenuBarVisible(),size:w.getContentSize()})));
      assert.equal(win.menu,false);assert.ok(win.size[0]>=1024&&win.size[1]>=576);
      await page.locator('#campaignNew54').click({timeout:T});
      await page.locator('#slotConfirmR73').click();
      await ready(page);await settle(page);
      await page.waitForFunction(()=>window.__STORYWORLD_PHASE1__.controller.inspect().active==='three',null,{timeout:T});
      assert.equal(await page.evaluate(()=>window.__STORYWORLD_ASSET_CDN__.inspect().state),'off');
      const at=await page.evaluate(()=>({x:player.x,y:player.y}));let moved=false;
      for(const k of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']){await page.keyboard.down(k);await page.waitForTimeout(1500);await page.keyboard.up(k);
        if(moved=await page.evaluate(p=>Math.hypot(player.x-p.x,player.y-p.y)>.02,at))break;}
      assert.ok(moved,'키보드로 걷기');
      await page.evaluate(()=>{const p=__STORYWORLD_ROUTES_R72__.points().next;player.x=p.x;player.y=p.y;transitionCD=0;});
      await page.waitForFunction(()=>__STORYWORLD_PORTAL_INTERACTION_R83__.nearby()?.role==='next',null,{timeout:T});
      await page.keyboard.press('c');
      await page.waitForFunction(()=>__STORYWORLD_PROGRESSION_R71__.difficultyState().open||zone==='dist00',null,{timeout:T});
      await page.evaluate(async()=>{if(__STORYWORLD_PROGRESSION_R71__.difficultyState().open){__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal');await __STORYWORLD_PROGRESSION_R71__.confirmDifficulty();}});
      await page.waitForFunction(()=>zone==='dist00'&&!loading,null,{timeout:T});await settle(page);
      await page.waitForTimeout(8000);
      // 음악·음성 파일이 실제로 풀리고 가운데로 건너뛰어지는지(구간 요청) 본다.
      for(const src of SOUNDS){
        const r=await page.evaluate(src=>new Promise(done=>{const a=new Audio(src);a.muted=true;const t=setTimeout(()=>done('시간 초과'),30000),end=v=>{clearTimeout(t);done(v);};
          a.onerror=()=>end('오류 '+a.error?.code);a.onloadedmetadata=()=>{a.currentTime=a.duration/2;};a.onseeked=()=>end(a.duration>0&&Math.abs(a.currentTime-a.duration/2)<.5?'ok':'건너뛰기 실패');}),src);
        assert.equal(r,'ok',src);
      }
      if(process.env.SW_SHOT)await page.screenshot({path:process.env.SW_SHOT});
      saved=await page.evaluate(()=>({ok:saveGame(false),hero:player.hero,zone,progress:JSON.stringify(progress)}));assert.ok(saved.ok);
      clean(log);
    }finally{await app.close();}
  }
  assert.ok(fs.readdirSync(data).includes('Local Storage'),'저장이 사용자 폴더에 남아야 한다');
  const {app,page,log}=await open();
  try{
    await page.locator('#campaignContinue54').click({timeout:T});await ready(page);
    const now=await page.evaluate(()=>({hero:player.hero,zone,progress:JSON.stringify(progress),hp:player.hp}));
    assert.equal(now.zone,saved.zone);assert.equal(now.hero,saved.hero);assert.equal(now.progress,saved.progress);assert.ok(now.hp>0);
    clean(log);
  }finally{await app.close();}
});
