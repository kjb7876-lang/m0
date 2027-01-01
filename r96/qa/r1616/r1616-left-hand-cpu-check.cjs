// R1616 검사: 윤서하·미카엘라가 손바닥을 내밀 때 왼손만 손목에서 아래로 축 늘어지던 것(왼손목 각의 부호가 뒤집혀 있었다)
//  ① 두 손바닥을 함께 내미는 동작에서 왼손도 오른손처럼 손등 쪽으로 젖혀지는가 ② 왼손바닥을 내미는 획 ③ 어떤 동작에서도 손목이 사람이 굽힐 수 있는 만큼만 굽는가 ④ 한 장면에 휙 꺾이지 않는가
//  ⑤ 왼팔 말고는(골반·다리·머리·오른손·지팡이·발 닿음·때) 한 바이트도 달라지지 않았는가, 쓰러짐은 왼팔까지 그대로인가 ⑥ 왼손이 있는 자리는 그대로인가
//  BIN=<폴더> 는 그 폴더의 motion.bin 으로 돌린다(고치기 전 파일로 먼저 실패하는지 볼 때).  WRITE=1 은 옛 파일로 was.json 을 적는다
//  12-25 R2570: 윤서하 Q·W 와 미카엘라 W·E 를 일부러 다시 짜서 was.json 의 그 네 칸만 새 값으로 적음. 나머지 칸은 처음 적은 그대로
//  12-26 R2571: 윤서하 이어 베기와 미카엘라 이어 베기·되돌아오기 3·4 를 일부러 다시 짜서 was.json 의 그 네 칸만 새 값으로 적음
//  12-31 R4391: 윤서하 이어 베기 둘째·넷째 획에 온몸을 실어 was.json 의 윤서하 chain 한 칸만 새 값으로 적음
const fs=require('fs'),path=require('path'),crypto=require('crypto'),S=require('../r1610/sim.cjs'),BIN=process.env.BIN||path.join(__dirname,'../../runtime-text/assets/r1600'),{hypot,asin,max,min,abs}=Math,D=180/Math.PI,WAS=path.join(__dirname,'was.json');
let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+(d===undefined?'':' '+JSON.stringify(d)));},r1=v=>+v.toFixed(1);
const KO={seoha:'윤서하',michaela:'미카엘라'},ARM=['Arm_L','Forearm_L','Weapon_Socket_L'],read=id=>{const b=fs.readFileSync(path.join(BIN,id+'-motion.bin'));return{b,m:S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};};
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
// 손목이 굽은 각: 손바닥 쪽 +, 손등 쪽(손바닥을 내밀 때) -
const wrist=(rig,c,t,L)=>{const g=k=>[...rig.peek(c,t,rig.ix[k+'_'+L],[0,0,0])],F=g('Forearm'),H=g('Weapon_Socket'),f=nm(sb(H,F));let v=nm(cr(sb(g('Index1'),H),sb(g('Pinky1'),H)));if(L==='R')v=v.map(x=>-x);return asin(max(-1,min(1,dt(f,v))))*D;};
// 왼팔 칸을 뺀 나머지와 왼팔 칸의 지문
const print_=(o,id)=>{const {b,m}=o,len=b.readUInt32LE(4),H=JSON.parse(b.subarray(8,8+len)),st=H.stride,at=8+len,skip=new Set();for(const k of ARM){const i=H.bones.indexOf(k);for(let q=0;q<4;q++)skip.add(i*4+q);}const nq=H.bones.length+2;for(let q=0;q<4;q++)skip.add((nq-1)*4+q);/* 무기에서 본 왼손 */if(id==='seoha'||id==='michaela')for(let q=6;q<9;q++)skip.add(nq*4+q);/* 무기에서 본 왼손 자리 */
 const out={head:crypto.createHash('sha256').update(b.subarray(0,at)).digest('hex').slice(0,16)};for(const [c,h] of Object.entries(H.clips)){const s=crypto.createHash('sha256');for(let i=h.at;i<=h.at+h.n;i++)for(let k=0;k<st;k++)if(c==='Death'||!skip.has(k))s.update(b.subarray(at+(i*st+k)*2,at+(i*st+k)*2+2));out[c]=s.digest('hex').slice(0,16);}return out;};
const hand=(rig,m)=>Object.fromEntries(Object.keys(m.clips).map(c=>[c,[...Array(13).keys()].map(k=>[...rig.peek(c,m.clips[c].T*k/12.0001,rig.ix.Weapon_Socket_L,[0,0,0])].map(v=>+v.toFixed(4)))]));
const all={};for(const id of ['seoha','michaela']){const o=read(id);all[id]={o,m:o.m,rig:S.RIG.create(o.m.def,o.m,{})};}
if(process.env.WRITE){const w={};for(const id in all)w[id]={print:print_(all[id].o,id),hand:hand(all[id].rig,all[id].m)};fs.writeFileSync(WAS,JSON.stringify(w));console.log('적음');process.exit(0);}
const was=JSON.parse(fs.readFileSync(WAS));
{const {rig,m}=all.seoha,s=m.stroke,h=m.hit,both=[['Guard',.4],['Guard',1.2],['chain',3*s+h],['chain',3*s+h+.12],['W',.245],['R',.56],['R',.66]];
 const v=both.map(([c,t])=>[c+'@'+t.toFixed(2),r1(wrist(rig,c,t,'L')),r1(wrist(rig,c,t,'R'))]);ok(v.every(x=>x[1]<=-18&&abs(x[1]-x[2])<=22),'윤서하 두 손바닥을 내밀 때 왼손도 오른손처럼 젖혀짐(18도 넘게, 두 손 차이 22도 안) [때, 왼손, 오른손]',v);
 const l=[['chain',s+h],['chain',s+h+.06]].map(([c,t])=>r1(wrist(rig,c,t,'L')));ok(l.every(x=>x<=-18),'윤서하 둘째 획: 내민 왼손바닥이 젖혀짐',l);}
{const {rig,m}=all.michaela,s=m.stroke,h=m.hit,v=[['Guard',.4],['Guard',1.2],['chain',3*s+h],['chain',3*s+h+.05],['R',.45]].map(([c,t])=>[c+'@'+t.toFixed(2),r1(wrist(rig,c,t,'L'))]);ok(v.every(x=>x[1]<=-12),'미카엘라 왼손바닥을 내밀 때 젖혀짐(12도 넘게)',v);}
for(const id in all){const {rig,m,o}=all[id];let hi={v:-99},lo={v:99},pop={v:0};for(const c in m.clips){if(c==='Death')continue;const T=m.clips[c].T,N=Math.round(T*60);let p=null;for(let i=0;i<=N;i++){const t=min(T-1e-4,i/60),a=wrist(rig,c,t,'L');if(a>hi.v)hi={v:a,x:c+'@'+t.toFixed(2)};if(a<lo.v)lo={v:a,x:c+'@'+t.toFixed(2)};if(p!==null&&abs(a-p)>pop.v)pop={v:abs(a-p),x:c+'@'+t.toFixed(2)};p=a;}}
 ok(hi.v<=35&&lo.v>=-68,KO[id]+' 왼손목이 손바닥 쪽 35도, 손등 쪽 68도 안에서만 굽음',[r1(hi.v),hi.x,r1(lo.v),lo.x]);ok(pop.v<=26,KO[id]+' 왼손목이 한 장면(1/60초)에 26도 넘게 꺾이지 않음',[r1(pop.v),pop.x]);
 const a=print_(o,id),b=was[id].print,bad=Object.keys(b).filter(k=>a[k]!==b[k]);ok(!bad.length&&Object.keys(a).length===Object.keys(b).length,KO[id]+' 왼팔 말고는 모든 값이 바이트까지 같고, 쓰러짐은 통째로 같음',bad);
 const H=hand(rig,m),W=was[id].hand;let g={v:0};for(const c in W)W[c].forEach((p,k)=>{const d=hypot(...sb(p,H[c][k]))*100;if(d>g.v)g={v:d,x:c+' '+k};});ok(g.v<=1,KO[id]+" 왼손목이 있는 자리는 그대로(1cm 안)",[r1(g.v),g.x]);}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
