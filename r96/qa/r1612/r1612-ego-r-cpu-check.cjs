// R1612 EGO 의 R(손을 하늘로 들어 동료를 부른다) — 완료 조건 검사(Node, 그래픽 없음). 실제 뼈대 코드·실제 동작 파일로 잰다.
//  든 왼손이 얼굴 옆을 가리지 않는다: 손바닥이 머리에서 옆으로 떨어져 있고, 앞쪽 120도(왼쪽 60도~오른쪽 60도)에서 보면 손이 얼굴에 한 번도 겹치지 않는다. 손은 여전히 머리보다 높이 들린다.
//  바로 왼쪽 옆(70~90도)에서 보면 든 팔이 얼굴 앞에 오는 것은 몸의 생김새라 남는다. 그래도 넷을 넘지 않는다(고치기 전 아홉).
//  쓰기: node r96/qa/r1612/r1612-ego-r-cpu-check.cjs    고치기 전과 견주기: BIN=<예전 ego-motion.bin 폴더>
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..'),SRC=process.env.SRC||R+'/client-source',BIN=process.env.BIN||R+'/runtime-text/assets/r1600',{hypot,max,min,PI,sin,cos,abs}=Math,r3=v=>+(+v).toFixed(3);
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const g={console,Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Number,String,Error,Map,Set,WeakMap,WeakSet,Symbol,Reflect,Promise,Proxy,Date,isFinite,parseInt,parseFloat,performance,setTimeout:()=>0,setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){}},location:{search:''},fetch:async()=>({ok:false})};g.window=g;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(SRC+'/'+f,'utf8'),g,{filename:f});
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),bin=fs.readFileSync(BIN+'/ego-motion.bin'),m=RIG.readMotion(ab(bin));
const HEAD=.11/* 머리 반지름 */,PALM=.07/* 편 손 반지름 */;
for(const [how,I0,t0] of [['서 있다가',{},.5],['달리다가',{moving:true,vel:[0,1]},.6]])for(const fps of [60,30]){const rig=RIG.create(m.def,m,HE.ego.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612],...I0},P=b=>[...rig.GP.slice(rig.ix[b]*3,rig.ix[b]*3+3)],rows=[];
 for(let i=0;i<fps*(t0+1.5);i++){const t=i/fps-t0;if(t>=-1e-9&&!I.skill){I.skill={id:9,name:'R'};I.moving=false;}if(I.moving)I.z+=m.speed/fps;rig.step(1/fps,I);if(t>=0&&rig.state.clip==='R')rows.push({t,hand:P('Weapon_Socket_L'),head:P('Head'),fore:P('Forearm_L'),chest:P('Spine_Chest')});}
 const up=rows.filter(r=>r.t>=.40&&r.t<=.72),eye=r=>r.head.map((v,k)=>v+(k===1?.09:k===2?.03:0)),side=min(...up.map(r=>abs(r.hand[0]-r.head[0]))),high=min(...up.map(r=>r.hand[1]-r.head[1])),nm=how+' '+fps+'장면: ';let hid=[0,0],fr=[0,0];
 for(const r of up){const c=eye(r),d=r.hand.map((v,k)=>v-c[k]);let k=0,f=0;for(let a=-90;a<=90;a+=10){const s=sin(a*PI/180),q=cos(a*PI/180),u=30*PI/180,dir=[s*cos(u),sin(u),q*cos(u)],dep=d[0]*dir[0]+d[1]*dir[1]+d[2]*dir[2];if(dep<0)continue;/* 손이 머리 뒤 */if(hypot(...d.map((v,j)=>v-dir[j]*dep))<HEAD+PALM){k++;if(abs(a)<=60)f++;}}if(k>hid[0])hid=[k,r3(r.t)];if(f>fr[0])fr=[f,r3(r.t)];}
 ok(up.length>=fps*.3-2&&side>=.27,nm+'든 손이 머리에서 옆으로 27cm 넘게 떨어져 있다 m',r3(side));ok(fr[0]===0,nm+'앞쪽 120도 열세 방향에서는 손이 얼굴을 한 번도 가리지 않는다 [가린 방향 수, 그때 초]',fr);ok(hid[0]<=4,nm+'옆까지 넣은 열아홉 방향에서도 넷을 넘지 않는다 [방향 수, 그때 초]',hid);ok(high>=.12,nm+'손은 여전히 머리보다 한 뼘 높이 들린다 m',r3(high));
 let j=[0,0];for(let i=2;i<rows.length;i++){const d=k=>hypot(...rows[k].hand.map((v,c)=>v-rows[k-1].hand[c])),v=(d(i)-max(d(i-1),d(min(i+1,rows.length-1))))*100;if(v>j[0])j=[r3(v),r3(rows[i].t)];}ok(j[0]<=(fps>=60?5:10),nm+'손이 한 장면만 튀지 않는다 cm',j);}
// 다른 동작은 그대로: R 의 칸을 뺀 나머지 바이트
{const L=bin.readUInt32LE(4),H=JSON.parse(bin.subarray(8,8+L)),c=H.clips.R,a=8+L+c.at*H.stride*2,b=a+(c.n+1)*H.stride*2,h=require('crypto').createHash('sha256').update(bin.subarray(8+L,a)).update(bin.subarray(b)).digest('hex').slice(0,16);ok(h===(process.env.KEEP||'d449d889903ec701'),'R 말고 다른 동작은 한 값도 바뀌지 않았다',h);}
console.log('R1612 EGO R 검사 '+(n-fail)+' 통과, 실패 '+fail+' / 모두 '+n);process.exit(fail?1:0);
