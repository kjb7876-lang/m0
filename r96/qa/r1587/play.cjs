// R1587 자동 플레이 — 걷기·베기·기술·막기·맞기·벨 상대 바꾸기를 아무 때나 섞어 누르고, 한 장면만 튀는 곳을 찾는다. 정해 둔 사건표(r1587-cpu-check A~O)가 못 본 이음을 여기서 찾는다.
//  쓰기: HWANDO_BODY=r1583 node r96/qa/r1587/play.cjs <씨앗> [초당 장면] [초] [갈래마다 몇 개]   (고치기 전: SW_OLD=<예전 파일이 든 폴더>)
const {film,sub,len,min,r1,r3,LOCK}=require('../r1585/eye.cjs');
const DIR=[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]],AGAIN={q:3,w:2.5,e:2.5,r:4,f:1.6};/* 같은 기술을 다시 쓰기까지(초). 게임보다 짧지만 겹치지는 않는다 */
// 씨앗이 같으면 누르는 때와 순서가 같다
function hands(seed){let s=seed*7919+13;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;},R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],LOG=[],casts=[],ready={},say=(t,x)=>LOG.push([t,x]);
 let foe=null,mv=null,mvT=0,atT=.2,burst=0,castT=1.5,gT=3,gEnd=0,hT=4,lock=0;
 const press=(t,i,S,hz)=>{const p=S.player,o={};p.hp=100;if(i<0||!Number.isFinite(p.x))return {foe:null};const e=1e-6;
  if(!foe||Math.hypot(foe[0]-p.x,foe[1]-p.y)>2.6||rnd()<.25/hz){if(rnd()<.85){const a=R(0,6.283),d=R(1.25,1.7);foe=[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d];say(t,'적 '+Math.round(a*57.3));}}
  if(t>=mvT-e){if(mv&&rnd()<.55){mv=null;mvT=t+R(.05,1.1);say(t,'멈춤');}else{const d=pick(DIR);mv=[d[0]*4.6,d[1]*4.6];mvT=t+R(.05,1);say(t,'걷기 '+d.join(','));}}
  if(t>=atT-e){if(!burst)burst=1+Math.floor(rnd()*6);if(t>=lock-e){o.attack=true;say(t,'베기');}burst--;atT=t+(burst?pick([.37,.48]):R(.5,2.2));}
  if(t>=castT-e){const k=pick(['q','w','e','r','f','f','e'].filter(k=>!(ready[k]>t)));if(k){ready[k]=t+AGAIN[k];o.cast=k;casts.push([t,LOCK[k]||.3]);say(t,'기술 '+k);}castT=t+pick([R(.12,.5),R(.7,2.5)]);lock=t+.12;}
  if(t>=gT-e){gEnd=t+R(.1,.8);gT=t+R(2,5);say(t,'막기 '+r3(gEnd-t));}if(t<gEnd)o.guard=true;
  if(t>=hT-e){hT=t+R(1.5,4);const a=R(0,6.283);o.hurt={x:1.5*Math.cos(a),y:1.5*Math.sin(a),damage:pick([5,12,30])};say(t,'맞기 '+o.hurt.damage);}
  if(!foe)foe=[p.x+1.5,p.y];if(mv)o.move=mv;o.foe=[foe[0]-p.x,foe[1]-p.y];return o;};return {press,LOG,casts};}
// 갈래마다 가장 큰 것부터 [값, 뼈, 때, 그 앞 1초에 누른 것]
async function play(seed,hz,sec,src,top=1){const H=hands(seed),quick={},F=await film(sec,(t,i,S)=>{quick[i-1]=!!S.W.__STORYWORLD_SWORD_COMBO_R1347__?.snapWindow('hwando');return H.press(t,i,S,hz);},{hz,pre:.3,...(src?{src}:{})}),N=F.length,B={},put=(k,v,i,m)=>(B[k]=B[k]||[]).push([v,i,m||'']);
 // 점멸로 몸이 옮겨진 장면의 앞뒤는 뺀다(게임이 옮긴 거리는 튐이 아니다)
 const leap=i=>Math.hypot(...sub(F[i].root,F[i-1].root))*hz>14,near=i=>{for(let j=Math.max(1,i-1);j<=Math.min(N-1,i+1);j++)if(leap(j))return true;return false;};
 // 한 장면에 간 거리: 세계에서와 몸에서 본 것 가운데 작은 쪽. 튐 = 앞뒤 장면보다 더 간 만큼
 const went=(k,i)=>{const d=sub(F[i].J[k],F[i-1].J[k]),g=sub(F[i].root,F[i-1].root);return Math.min(len(d),len([d[0]-g[0],d[1],d[2]-g[1]]));},pop=(k,i)=>Math.max(0,went(k,i)-Math.max(went(k,i-1),went(k,i+1)))*100;
 for(let i=3;i<N-1;i++){const f=F[i];for(const k in f.J)if(f.J[k].some(x=>!Number.isFinite(x)))put('깨진 수',1,i,k);if(near(i))continue;
  for(const k of ['Pelvis','Spine_Chest','Head_Hood'])put('몸통',pop(k,i),i,k);for(const k of ['Shin_L','Shin_R','Sole_L','Sole_R'])put('다리',pop(k,i),i,k);
  /* 베는 70ms 와 기술의 몸통 동작에서는 팔이 일부러 빠르다 */if(!(quick[f.i]||quick[f.i+1]||quick[f.i-1]||H.casts.some(([c,l])=>f.u>c+.05&&f.u<c+l)))for(const k of ['Forearm_L','Forearm_R','Weapon_SocketHand_L'])put('팔',pop(k,i),i,k.replace('Weapon_Socket',''));
  put('굽힘',f.bend,i);put('비틀기',f.twist,i);put('칼끝',-f.J.tip[1]*100,i);for(const k of 'LR')put('밑창',-min(f.sole[k].map(p=>p[1]))*100,i,k);}
 const out={};for(const k in B){const L=B[k].sort((a,b)=>b[0]-a[0]),o=[];for(const x of L){if(o.length>=top)break;if(o.every(y=>Math.abs(y[1]-x[1])>.25*hz))o.push(x);}out[k]=o.map(([v,i,m])=>{const t=F[i].u;return [r1(v),m,r3(t),H.LOG.filter(([q])=>q<=t+1e-6&&q>t-1.1).map(([q,x])=>x+' -'+r3(t-q)).join(' · ')];});}return out;}
module.exports={play,hands};
if(require.main===module){const fs=require('fs'),path=require('path'),OLD=process.env.SW_OLD,[seed,hz,sec,top]=[+(process.argv[2]||1),+(process.argv[3]||60),+(process.argv[4]||40),+(process.argv[5]||3)],src=OLD?Object.fromEntries(['hwando-motion-r1581.js','hwando-acts-r1585.js'].map(n=>[n,fs.readFileSync(path.join(OLD,n),'utf8')])):undefined;
 play(seed,hz,sec,src,top).then(o=>{for(const k in o)for(const [v,m,t,ev] of o[k])console.log(k,v,m,'@'+t,'|',ev);}).catch(e=>{console.error(e);process.exit(1);});}
