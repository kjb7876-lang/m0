// R3030 무기를 든 보스는 무기로 때린다(Node, GPU 없음). 사용자 2026-12-26 11:33Z "보스들 공격할때 무기들고있으면 무기로 공격하게하고".
//  게임이 부르는 그대로 두 공격을 틀고, 닿는 순간 화면에 보이는 무기 조각의 꼭짓점을 잰다.
//  ① 닿기 직전 .25초 사이에 무기가 옆 .4 m, 앞 .25 m 넘게 움직인다(휘두르거나 찌른다. 겨눈 채 쏘는 총과 활은 옆 .3 m)
//  ② 옆에서 볼 때 닿는 순간 무기 끝이 영웅 쪽으로 .4 m 넘게 나가 있다(뒤에 늘어뜨린 채 다른 것으로 때리지 않는다)
//  뒷모습은 몸이 무기를 가리는 것이 맞는 보스가 있어 값만 재고 떨어뜨리지 않는다(PROBE=1 로 본다). 앞모습의 카드는 화면과 나란해 '앞으로 나간 길이'가 없으므로 ②는 옆만 본다.
//  표에 없는 보스 = 무기를 들지 않는 보스. 새 보스가 무기를 들면 여기에 한 줄 적는다.
'use strict';
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
/* 이름표: [무기 뼈…]. 손에 붙여 그린 무기는 손 뼈로 잰다 */
const WEAPON={fallenKnight:['sword'],balrog:['sword'],swamplord:['wpn'],violetangel:['wpn'],bloodhunter:['wpn'],smilingmask:['wpn'],stabilizer:['handR'],fallencomrade:['wpn'],messenger:['wpn','pp0','pp1','pp2','pp3','pp4','pp5'],deepsurgeon:['wpn'],syringewraith:['syr'],
 gate01:['wpn'],gate02:['wpn','sp'],gate04:['wpn'],gravekeeper:['wpn'],gate06:['wpn'],slothShell:['wpn'],slothMan:['bag'],leviathan:['lash2','lash3'],kitchenOverseer:['handR'],beelzebub:['pan','handR','handL'],ledgerWatcher:['wpn'],flameKnight:['wpn'],wrathEar:['wpn'],corpseBodyguard:['handR','handL'],mammonAdult:['wpn'],mammonBoy:['gold'],
 warmanager:['wpn'],mercy:['wpn'],memcensor:['wpn'],reversal:['wpn'],controller:['wpn','wpn2'],goblinchief:['wpn'],puppetmist:['handL'],restharvest:['wpn'],sirenmor:['staff'],gate49:['wpn'],gate50:['wpn'],gate51:['wpn'],gate54:['wpn'],upper55:['wpn'],upper57:['wpn'],upper58:['wpn'],
 nightAuditor:['wpn'],wrongwaywitness:['door'],blueexecutor:['handR','foreR'],hierarch:['kR','kL'],phantomreplica:['wpn'],persona:['sp'],personaLauren:['sp'],personaNeon:['sp'],personaSlayer:['sp'],personaHunter:['wpn'],personaGunner:['sp'],judge:['wpn'],firsttrumpet:['wpn'],whiteshooter:['wpn']};
/* 겨눈 채 쏘는 총과 활 */const GUN=new Set(['personaHunter','personaGunner','whiteshooter']);
/* 치는 그림 한 장에 몸과 무기를 함께 그려 따로 잴 조각이 없는 보스(화면으로 확인함) */const PAINT=new Set(['upper57','upper58','gate54','ledgerWatcher']);
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),dt=1/60,ON={'storyworld.r1396.mob3d':'on'},HERO={personaLauren:'lauren',personaNeon:'neon',personaSlayer:'slayer',personaHunter:'hunter',personaGunner:'gunner'},r2=v=>+v.toFixed(2);
const RT=path.resolve(__dirname,'../../runtime-text'),src=fs.readdirSync(RT).filter(f=>/^boss3d-(kinds-[a-e]|atelier-r1590)\.js$/.test(f)).map(f=>fs.readFileSync(path.join(RT,f),'utf8')).join('\n');
const DIR={S:[Math.SQRT1_2,-Math.SQRT1_2],F:[Math.SQRT1_2,Math.SQRT1_2],B:[-Math.SQRT1_2,-Math.SQRT1_2]};
(async()=>{const T={};
 for(const kid in WEAPON){if(ONLY.length&&!ONLY.includes(kid))continue;const m=new RegExp("\\b"+kid+":\\{name:'([^']+)',(?:[a-z]+:[^,\\[{]+,)*?zone:(\\[[^\\]]*\\]|'[^']+')").exec(src);if(!m){ok(false,kid+': 표에 있음');continue;}
  const S=await stage({kid,room:{id:/'([^']+)'/.exec(m[2])[1],layer:'STORY',enemies:[],...(/^(persona|judge|firsttrumpet|whiteshooter)/.test(kid)?{samongR103:{}}:{})},storage:ON}),P=S.W.player;P.hero=HERO[kid]||'hwando';const e=S.boss({name:m[1]});P.x=e.x+1.3;P.y=e.y-1.3;await S.ready(e);const run=(k,f)=>{for(let i=0;i<k;i++){S.draw(dt,e);if(f)f(i);}};run(40);const L=S.live();if(!L?.A){ok(false,kid+': 뜸');continue;}
  let M=null;L.scene.traverse(o=>{if(o.isSkinnedMesh&&(!M||o.geometry.attributes.position.count>M.geometry.attributes.position.count))M=o;});const g=M.geometry.attributes,names=M.skeleton.bones.map(b=>b.name),W=new Set(WEAPON[kid].map(b=>names.indexOf(b)).filter(i=>i>=0));if(!W.size){ok(false,kid+': 무기 뼈가 있음',WEAPON[kid]);continue;}
  /* 무기에 붙은 꼭짓점과 나머지 */const own=[],V=new S.T.Vector3();for(let i=0;i<g.position.count;i++){let b=0,w=-1;for(let q=0;q<4;q++){const v=g.skinWeight.getComponent(i,q);if(v>w){w=v;b=g.skinIndex.getComponent(i,q);}}if(W.has(b))own.push(i);}
  const vis=i=>!g.uv1||!L.A.vis||Math.abs(L.A.vis[Math.round(g.uv1.getX(i)*32)]||0)>.01;
  /* 공격 그림에 무기가 손과 한 조각으로 그려진 보스가 있다: 무기 조각이 안 보이는 때에는 손을 잰다 */const hand=[],HW=new Set(names.map((b,i)=>/^hand[RL]$/.test(b)?i:-1).filter(i=>i>=0));for(let i=0;i<g.position.count;i++){let b=0,w=-1;for(let q=0;q<4;q++){const v=g.skinWeight.getComponent(i,q);if(v>w){w=v;b=g.skinIndex.getComponent(i,q);}}if(HW.has(b))hand.push(i);}
  const pts=I=>{const o=[],m=I.filter(vis),k=Math.max(1,Math.floor(m.length/70));for(let j=0;j<m.length;j+=k){M.getVertexPosition(m[j],V).applyMatrix4(M.matrixWorld);o.push([(V.x-L.x)/L.scale,V.y/L.scale,(V.z-L.y)/L.scale]);}return o;};
  const tips=()=>{M.updateMatrixWorld(true);M.skeleton.update();const o=pts(own);return o.length?{w:1,p:o}:{w:0,p:pts(hand)};};
  for(const v of ['S','F','B'])for(const num of [0,1]){const d=DIR[v];P.x=e.x+1.3*d[0];P.y=e.y+1.3*d[1];run(100);L.alt=num;const A=.8,a=e.attack={angle:Math.atan2(d[1],d[0]),elapsed:0,windup:A,duration:A+1,castWindup150:A},R=[];run(Math.round((A+.3)/dt),()=>{const t=a.elapsed-A;if(t>-.30&&t<.10)R.push([t,L.A.cur?.name,tips()]);a.elapsed+=dt;});e.attack=null;run(70);
   const h=R.reduce((x,y)=>Math.abs(y[0]-.03)<Math.abs(x[0]-.03)?y:x);/* 닿는 때 */let mv=0;for(const [t,,q] of R)if(t<h[0]-.05&&q.p.length)for(const p of h[2].p)mv=Math.max(mv,Math.min(...q.p.map(z=>Math.hypot(p[0]-z[0],p[1]-z[1],p[2]-z[2]))));
   const f=h[2].p.length?Math.max(...h[2].p.map(p=>p[0]*d[0]+p[2]*d[1])):NaN,key=`${kid} ${v} ${h[1]}`;(T[kid]??={})[v+num]=[h[1],r2(f),r2(mv),h[2].w];
   if(process.env.PROBE)continue;
   if(v==='B')continue;if(!h[2].p.length){ok(PAINT.has(kid),key+': 닿는 순간 무기나 손이 보임');continue;}
   ok(mv>=(v==='F'?.25:GUN.has(kid)?.3:.4),key+': 치는 동안 무기가 움직임',r2(mv));if(v==='S')ok(f>=.4,key+': 닿는 순간 무기 끝이 영웅 쪽에 있음',r2(f));}
  if(process.env.PROBE)console.log(kid,JSON.stringify(T[kid]));}
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(T));
 console.log(`R3030 무기로 때리기: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
