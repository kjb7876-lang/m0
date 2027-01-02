/* R4446 레비아탄의 발밑에 똬리 튼 뱀: 굵은 몸통이 도장처럼 뚝 잘려 시작했고, 영웅 곁에서 마디 하나만 흐려져 또 끊겨 보였으며, 어깨의 청록 뱀과 빛깔이 달라 남의 뱀 같았다.
 * 가늘게 시작해 굵어지고, 바닥의 것이라 늘 발밑에 그려 끊기지 않고, 빛깔은 새 시트가 맡는다. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림은 영상으로 따로 본다. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__';run(SC+'.set(true)');await G.go('ep1b03');G.skip();
 run(`(()=>{auto=false;guide=false;const e=room.enemies.find(e=>e.nativeId==='b03-boss');window.__e=e;room.enemies=[e];e.spawnState='active';e.hp=e.maxHp;player.x=e.x+1.8;player.y=e.y+1.2;player.nav=[];route=[];})()`);
 for(let i=0;i<14&&run(SC+'.inspect().mode')!=='fight';i++)await G.step(1,()=>run('player.hp=maxHP();window.__e.hp=window.__e.maxHp'));
 const S=JSON.parse(run(`JSON.stringify(${SC}.kit.strands.filter(s=>s.kind==='snake').sort((a,b)=>a.i-b.i).map(s=>({i:s.i,w:s.w,w1:s.w1,front:s.front,p0:s.p[0],p3:s.p[3]})))`));
 T(S.length===7,'뱀은 일곱 마디 그대로 '+S.length);T(S[0]?.w<=.1&&S[0]?.w1>=.3,'가늘게 시작해 굵어짐 '+S[0]?.w?.toFixed(2)+' → '+S[0]?.w1?.toFixed(2));
 T(S.slice(1).every((s,i)=>Math.abs(s.w-S[i].w1)<1e-6&&Math.hypot(...s.p0.map((v,k)=>v-S[i].p3[k]))<.02),'마디와 마디가 굵기도 자리도 이어짐');T(S.slice(1).every(s=>s.w1<s.w),'첫 마디 뒤로는 꼬리까지 점점 가늘어짐');
 T(S.every(s=>s.front===0),'모든 마디가 영웅 발밑에 그려져 영웅 곁에서 끊기지 않음 '+S.map(s=>s.front));
 const src=run(SC+".pure.SCENES.ep1b03.src"),R=path.resolve(__dirname,'../../runtime-text'),f=path.join(R,src),old=path.join(R,'assets/r2956/ep1b03.webp');T(src==='assets/r4446/ep1b03.webp'&&fs.existsSync(f)&&fs.statSync(f).size<260e3,'청록으로 맞춘 새 시트 '+src);
 T(crypto.createHash('sha256').update(fs.readFileSync(old)).digest('hex').startsWith('9efecfc78bf40df0'),'옛 시트는 그대로 남아 있음');
 T(run(SC+'.pure.SCENES.ep1b02.src')==='assets/r2956/ep1b02.webp','다른 방의 시트는 그대로');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
