/* R4609 심사(2027-01-01)에서 짚은 것: 사몽 보스에게 몸 주인의 고유 기술과 이름표가 나오지 않음, 분노의 몸빛이 밝은 옷과 얼굴을 덮지 않음, 백이온의 오라가 흰 옷과 갈림. 진짜 엔진을 Node 에서 돌린다(그림은 안 봄) */
const fs=require('fs'),path=require('path'),{openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const ST='window.__STORYWORLD_BOSS_STAGE_R1641__',F='window.__STORYWORLD_BOSS_FURY_R4480__',R=path.join(__dirname,'../../client-source');
(async()=>{try{const G=await openGame({seed:7,cheat:true}),run=G.run;await G.settle();
 const go=async k=>{let d=false;const p=k.startsWith('sz')?run(`window.__STORYWORLD_SAMONG_R103__.goZone('${k}')`):G.go(k);Promise.resolve(p).then(()=>{d=true;});for(let i=0;i<60&&!d;i++)await G.settle();run('window.__said=[]');};
 const ask=(name)=>run(`(()=>{const e=room.enemies.find(q=>q.boss||q.midboss)||room.enemies[0];const n=${ST}.cue(e,'${name}',time+.2);return n-time;})()`);
 // ── 사몽: 몸만 빌림
 for(const[k,n]of[['sz115-S05-6','제72문 그림자'],['sz115-S01-5','웃는 가면 낙하'],['sz115-RB-6','탐욕의 장부']]){await go(k);const w=ask(n);T(run('room.layer')==='DREAM'&&w>=.99,k+' 에서 몸 주인의 기술 "'+n+'" 은 늘 미뤄짐 '+w.toFixed(2)+'초');}
 T(ask('사몽의 제 기술')<.5,'사몽 보스의 다른 이름은 그대로 지나감');
 // ── 본편: 제 기술은 그대로(회귀)
 await go('ep1b01');T(run('room.layer')!=='DREAM'&&ask('제72문 그림자')<.99,'본편의 제72문은 제 기술을 그대로 씀');
 // ── 몸빛: 셰이더의 식을 그대로 읽어 값을 잰다
 const fs1=fs.readFileSync(path.join(R,'boss3d-atelier-r1590.js'),'utf8'),m=/uDye\.a\*\(1\.-([\d.]+)\*smoothstep\(([\d.]+),([\d.]+),b5\)\)\*\(1\.-([\d.]+)\*f5\)/.exec(fs1);T(!!m,'몸빛 셰이더가 밝은 자리와 얼굴을 비킴');
 const C=JSON.parse(run(`JSON.stringify([${F}.colors,${F}.RULE,${F}.TONE])`)),sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
 if(m){const[,B,a,b,H]=m.map(Number),dyeOf=(c,st)=>JSON.parse(run(`JSON.stringify(${F}.pure.bodyDye(${JSON.stringify(c)},${st}))`));let worst=1,face=1,dark=1;
  for(const[n,[hot]]of Object.entries(C[0]))for(const st of[1,2]){const d=dyeOf(hot,st),w=C[1].dye*C[1].level[st],at=(l,f)=>Math.min(...d.map(x=>1+(x-1)*w*(1-B*sm(a,b,l))*(1-H*f)));worst=Math.min(worst,at(.8,0));face=Math.min(face,at(.55,1));dark=Math.min(dark,at(.15,0));}
  T(worst>=.9,'가장 센 국면에서도 흰 옷은 제 빛의 90% 이상 '+worst.toFixed(3));T(face>=.94,'얼굴은 94% 이상 '+face.toFixed(3));T(dark<=.85,'어두운 몸은 그래도 물듦 '+dark.toFixed(3));}
 T(C[1].rim>=.25,'가장자리 빛이 국면을 알림 '+C[1].rim);
 const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],[h9,d9]=C[0][C[2]['c103-boss']];T(lum(h9)<.65&&lum(d9)<.12,'백이온의 오라는 흰 옷보다 뚜렷이 어두움 '+lum(h9).toFixed(2)+' '+lum(d9).toFixed(2));
 T(/textureSize\(tM,0\)/.test(fs.readFileSync(path.join(R,'boss-fury-r4480.js'),'utf8')),'오라의 표본 간격만큼 흐린 그림에서 읽음(톱니 막기)');
 {const sl=x=>+run(`${F}.pure.slim?${F}.pure.slim(${x}):0`);T(sl(.05)>=1.4&&sl(.05)<=1.75&&sl(.14)===1,'마른 몸(교주)은 불길을 돋우고 넓은 몸은 그대로 '+sl(.05).toFixed(2)+' '+sl(.14));T(sl(0)<=1.75,'아주 가는 몸에서도 위끝이 있음');}
 // ── 시험과 특성의 물건: 제 그림의 음영을 지키고 빛만 더함
 const src=f=>fs.readFileSync(path.join(R,f),'utf8'),near=(f,k)=>{const t=src(f),i=t.indexOf("kind:'"+k+"'");if(i<0)return null;const q=t.slice(t.lastIndexOf('Q.thing({',i),i+160),c=/tint:(?:i%\d(?:===\d)?\?)?\[([^\]]+)\]/.exec(q);return{rgb:c?c[1].split(',').map(Number):[9,1,1],glow:/glow:/.test(q)||/q\.glow=/.test(t),s:+(/,s:([\d.]+)/.exec(q)||[])[1]};};
 for(const[f,k,n]of[['boss-trial-r4523.js','r4524-wolf','늑대'],['boss-trial-b-r4525.js','r4525-post','신호등'],['boss-trial-b-r4525.js','r4526-name','소리 물결'],['boss-trial-b-r4525.js','r4526-back','돌려보낸 조각'],['boss-trial-d-r4528.js','r4528-stud','모래 낫의 알갱이'],['boss-trait-h-r4599.js','r4600-medal','계급장']]){const q=near(f,k),v=q?Math.max(...q.rgb)/Math.min(...q.rgb):9;T(q&&v<=1.35&&q.glow,n+' 은 단색으로 덮지 않고 테두리 빛으로 알림 (빛깔 치우침 '+v.toFixed(2)+')');}
 T(near('boss-trait-h-r4599.js','r4600-medal').s<=.6,'계급장을 조금 작게');{const t=src('boss-trait-h-r4599.js'),i=t.indexOf("kind:'r4600-medal'");T(!/tint=\s*(RED|GOLD|DIM)/.test(t.slice(i,t.indexOf('pillar(',i))),'계급장은 움직이는 동안에도 제 빛을 지킴');}T(/vE\.w>=1\./.test(src('boss-scenes-r2951.js')),'물건 셰이더에 테두리 빛이 있음');
}catch(e){bad++;console.log('✗ 멈춤',e.stack);}console.log(`r4609 ${ok} pass / ${bad} fail`);process.exit(bad?1:0);})();
