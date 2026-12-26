// R2579 환도의 베기가 실제 피해와 같은 박자로 나온다.
//  전에는 앞 베기가 .35초를 넘겨야 다음 베기가 시작됐다. 공격 간격이 .35초 가까이로 줄면(기민함 7단계, 각성) 새로 누른 것을 놓치고 앞 베기가 .5초를 다 채운 뒤에야 다음 칼이 나가,
//  피해·소리·타격 그림이 나온 뒤 .1~.2초가 지나 칼이 도는 장면이 잇따랐다. 화면이 느리면 누른 때를 한 장면 늦게 알아 그만큼 더 늦었다.
//  게임과 똑같이 1/60초 셈으로 누름 표(R1552 의 swing)를 만들어 R1347 의 진행도(tracker)에 먹인다. SRC=폴더 로 고치기 전 코드를 견준다.
const fs=require('fs'),vm=require('vm'),path=require('path'),SRC=process.env.SRC||path.join(__dirname,'../../client-source'),{min,max,abs}=Math;let n=0,bad=0;
const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));},r3=v=>+v.toFixed(3);
const w={console,Math,JSON,Object,Number,Date,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},location:{search:'',href:'http://x/'},document:{readyState:'loading',addEventListener(){},querySelector:()=>null},addEventListener(){},requestAnimationFrame:()=>0,setTimeout:()=>0,setInterval:()=>0,clearInterval(){}};w.window=w.globalThis=w;vm.createContext(w);
vm.runInContext(fs.readFileSync(path.join(SRC,'hero-sword-combo-3d-r1347.js'),'utf8'),w);const {pure:P}=w.__STORYWORLD_SWORD_COMBO_R1347__,{MOVES,tracker,nextMove,HOLD}=P,ATK=.5,TICK=1/60;
function play(cd,skip,{phase=0,beats=9,sync=true,early=0,stop=Infinity}={}){const T=tracker(),lead=min(.25,cd*.6);let t=5,sw=null,left=0,anim=0,no=0,k=phase,combo=null;const rows=[];
 for(let i=0;i<Math.round((beats*cd+1)/TICK);i++){t+=TICK;left=max(0,left-TICK);anim=max(0,anim-TICK);
  if(sw&&sw.hitAt===undefined&&t>=sw.at+(early||lead)-1e-6){sw.hitAt=t;left=max(.02,cd-(t-sw.at));anim=max(anim,.12);}
  else if(i>6&&no<beats&&left<=0&&(!sw||sw.hitAt!==undefined)){sw={hero:'hwando',at:t,lead};no++;left=lead+.05;anim=.24;}
  if(++k%skip)continue;const walk=t-5>stop,r=T.feed(t,walk?0:anim,walk,sync&&sw?{...sw}:null,go=>MOVES[(go?nextMove(combo,t,'hwando'):combo)?.idx??0].strike);if(r.start)combo=nextMove(combo,t,'hwando');const m=combo&&MOVES[combo.idx];rows.push({t,no,start:r.start,active:r.active,u:r.t,idx:combo?.idx??-1,pose:r.active&&m?(r.t-m.strike)*ATK:NaN,stay:HOLD*ATK,hit:sw&&sw.hitAt!==undefined?t-sw.hitAt:NaN});}
 return rows;}
const IV=[['기본 .54초',.54],['기민함 4단계 .43초',.432],['기민함 6단계 .38초',.378],['기민함 7단계 .35초',.351],['각성 .30초',.30],['각성 최고 .25초',.25]],FPS=[1,2,3,4];
for(const [name,cd] of IV){let starts=0,press=0,lo=9,hi=-9,order=true,jump=0,back=0,rush=0;const per=[];for(const s of FPS){let one=9;for(let ph=0;ph<s;ph++){const r=play(cd,s,{phase:ph});starts+=r.filter(x=>x.start).length;press+=9;let q=-1;for(let k=1;k<=9;k++){const f=r.find(x=>x.no===k&&x.hit>=0);if(!f||!(f.pose===f.pose)){one=min(one,-9);continue;}one=min(one,f.pose);hi=max(hi,f.pose);if(f.idx!==(k-1)%8)order=false;}
   for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];if(b.start||!a.active||!b.active)continue;if(b.u<a.u-1e-9)back++;const L=min(.25,cd*.6),q=.45*L,d=(b.u-a.u)*ATK,g=b.t-a.t;jump=max(jump,d-g*max(1,(.27-q)/(L-q)));if(a.pose>=-q&&b.pose<=0)rush=max(rush,d-g);}}per.push(r3(one));lo=min(lo,one);}
 ok(starts===press&&order,name+': 누른 만큼 베고, 동작 차례가 피해와 맞는다 [벤 수, 누른 수]',[starts,press]);
 ok(lo>=-.0021&&hi<=.0671,name+': 피해가 들어간 장면에 칼이 벤 자리에 있다(초당 60·30·20·15장에서 가장 이른 자세, 초. 0 = 닿음)',per);
 ok(!back&&jump<=.0021,name+': 칼이 되돌아가거나 건너뛰지 않는다 [되돌아간 장면, 건너뛴 초]',[back,r3(jump)]);
 ok(rush<=.0011,name+': 간격이 짧아도 내려치는 빠르기는 그대로다(줄어든 만큼은 칼을 드는 앞쪽에서) [앞지른 초]',r3(rush));}
// 멈칫(.05초)은 그대로: 60장에서 닿은 자세에 세 장면 머문다
{const v=[.54,.351].map(cd=>{const r=play(cd,1);let c=0;for(const x of r)if(x.no===3&&x.pose>=-.001&&x.pose<=x.stay+1e-6)c++;return c;});ok(v.every(c=>c>=3&&c<=5),'벤 자리에서 멈칫하는 장면 수는 간격이 짧아져도 그대로(3~5장)',v);}
// 앞질러 때림·걷기
{const r=play(.54,1,{early:.08,beats:4}),f=r.filter(x=>x.active&&!x.start);let still=0,j=0;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];if(b.start||!a.active||!b.active)continue;if(b.u-a.u<1e-6)still++;j=max(j,(b.u-a.u)*ATK-(b.t-a.t)*1.09);}ok(!still&&j<.002&&f.length>40,'적이 물러나 앞질러 때려도 칼은 끊기지 않고 끝까지 벤다 [멈춘 장면, 건너뛴 초]',[still,r3(j)]);}
{const r=play(.54,1,{stop:.40}),a=r.filter(x=>x.t-5>.43&&x.no===1);ok(a.length>5&&a.every(x=>!x.active),'걷기 시작하면 베기를 접는다(예전 그대로)',a.filter(x=>x.active).length);}
// 치켜드는 도중에 걷기 시작하면: 누른 공격이 살아 있으니 닿을 때까지는 베고 곧 접는다. 공격이 거둬지면(누름 표가 비면) 예전처럼 바로 접는다
{const go=(kill)=>{const T=tracker(),o=[];for(let i=0;i<=30;i++){const e=i/60,sw=kill&&e>.1?null:{hero:'hwando',at:5,lead:.25},r=T.feed(5+e,max(0,.24-e),e>.05,sw,()=>.54);if(r.active)o.push([e,(r.t-.54)*ATK]);}return o;},A=go(false),B=go(true);
 ok(A.some(x=>abs(x[1])<=.0021)&&A.at(-1)[0]>=.25&&A.at(-1)[0]<=.30,'치켜들다 걷기 시작해도 닿을 때까지 벤다 [마지막 장면, 그 자세]',A.at(-1).map(r3));ok(B.at(-1)[0]<.25,'거둬진 공격은 걸으면 바로 접는다 [마지막 장면, 그 자세]',B.at(-1).map(r3));}
// 이미 닿은 뒤에 걷기 시작하면 예전처럼 바로 접는다: 한두 장면만 더 붙들면 팔이 두 번 튄다(qa/r1587 B 가 잡음)
{const o=[];for(const d of [.26,.27,.28]){const T=tracker();let n=0;for(let i=0;i<40;i++){const e=i/60,w=e>=d,r=T.feed(5+e,max(0,.24-e),w,{hero:'hwando',at:5,lead:.25},()=>.54);if(w&&r.active)n++;}o.push(n);}ok(o.every(n=>n===0),'닿은 뒤에 걷기 시작하면 바로 접는다 [걸으며 더 벤 장면: .26·.27·.28초]',o);}
// 걷기 시작하는 바로 그 장면에 다시 누르면: 옛 규칙으로 넘어가되 앞 베기의 나이를 잃지 않아 다음 동작이 바로 나온다
{const T=tracker(),o=[];for(let i=0;i<40;i++){const e=i/60,two=e>.38,a=two?max(0,.24-(e-23/60)):max(0,.24-e),r=T.feed(5+e,a,two,{hero:'hwando',at:two?5+23/60:5,lead:.25},()=>.54);o.push([r3(e),r.start,r.active,r3(r.t)]);}const S=o.filter(x=>x[1]).map(x=>x[0]);let back=0;for(let i=1;i<o.length;i++)if(o[i][2]&&o[i-1][2]&&!o[i][1]&&o[i][3]<o[i-1][3]-1e-9)back++;ok(S.length===2&&S[0]===0&&abs(S[1]-.383)<.002&&!back,'걷기와 함께 다시 눌러도 다음 베기가 바로 시작한다 [시작한 때, 되돌아간 장면]',[S,back]);}
// 누름 표가 없을 때(타격 맞춤을 껐을 때·군무·협동)는 예전 규칙 그대로
{const old=()=>{let atkT=-1,lastAtk=0,last=NaN;const c=(v,a,b)=>max(a,min(b,v));return{feed(now,a,moving){const dt=Number.isFinite(last)?c(now-last,0,.1):0;last=now;let start=false;if(a>lastAtk+1e-4&&(atkT<0||atkT>ATK*.7)){atkT=0;start=true;}lastAtk=a;if(a>0&&atkT<0){atkT=0;start=true;}let active=false,t=0;if(atkT>=0&&atkT<ATK&&!(moving&&a<=0)){active=true;t=atkT/ATK;atkT+=dt;}else{atkT=-1;start=false;}return{active,start,t};}};};
 let diff=0,cnt=0;for(const cd of [.54,.351,.27])for(const f of [1/60,1/30,1/144]){const A=tracker(),B=old();let t=0,a=0,left=0;for(let i=0;i<600;i++){t+=f;a=max(0,a-f);left-=f;if(left<=0){a=.24;left=cd;}const mv=i%97>90,x=A.feed(t,a,mv),y=B.feed(t,a,mv);cnt++;if(x.active!==y.active||x.start!==y.start||x.t!==y.t)diff++;}}ok(cnt>5000&&diff===0,'누름 표가 없으면 한 장면도 다르지 않다',diff);}
{const T=tracker();T.feed(1,0,false,{hero:'hwando',at:.2,lead:.25});const r=T.feed(1.02,0,false,{hero:'hwando',at:.2,lead:.25});ok(!r.active,'오래전에 누른 기록으로는 베지 않는다(장면을 옮기고 돌아왔을 때)');}
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
