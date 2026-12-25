/* R1690 떼 싸움 흰 뭉침 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  ① 몹이 많을 때 겹친 타격 그림의 흰빛 합에 화면 칸마다 상한이 있다(더하는 합성뿐 아니라 보통 합성도)
 *  ② 방금 난 타격(여러 장으로 된 것도)은 진하게 남고 .25초에 걸쳐 오래된 것부터 옅어진다. 한 효과의 여러 장은 같은 비율로, 획 모양(십자가)은 .4 아래로 옅어지지 않는다
 *  ③ 몹이 적은 싸움(이야기 일기토)·위험 예고·바닥 그림·어두운 그림·몸은 그대로다
 *  ④ 몹 수가 문턱을 넘나들어도 갑자기 바뀌지 않는다
 */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),has=f=>fs.existsSync(path.join(R,'client-source',f));
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const F='fx-haze-r1690.js',RULE='fx-alpha-rules-r1369.js';
ok('원본이 있다',has(F));if(!has(F)){console.log('R1690 0/'+rows.length);process.exit(1);}
const RT=f=>fs.readFileSync(path.join(R,'runtime-text',f)),man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),inp=JSON.stringify(JSON.parse(fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8')));
for(const f of [F,RULE]){const b=RT(f);ok(f+' 배포 사본·목록 해시가 원본과 같다',b.toString('utf8')===C(f)&&man.get(f)===crypto.createHash('sha256').update(b).digest('hex')&&!b.includes(13));}
ok('빌드 입력 목록에 있다',inp.includes(F));
const html=RT('index.html').toString('utf8');ok('index.html 에 태그가 하나, 알파 규칙보다 앞에 있다',html.split(`src="./${F}"`).length===2&&html.indexOf(`src="./${F}"`)<html.indexOf(`src="./${RULE}"`));
ok('공개판 대조 목록에 있다',fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes(F));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1690/r1690-cpu-check.cjs'));
ok('알파 규칙이 끝없이 사는 묶음 효과를 표시한다',/box:e\.life===Infinity/.test(C(RULE)));
{const s=C(RULE),a=s.indexOf('FX_WHITEOUT_R1556__?.limit'),b=s.indexOf('FX_HAZE_R1690__?.limit'),c=s.indexOf('BODY_READ_R1676__?.limit');ok('알파 규칙이 흰빛 합 다음, 몸 가림 앞에서 부른다',a>0&&a<b&&b<c,[a,b,c]);}

function world(o={}){const store=new Map(Object.entries(o.store||{}));let img=null,reads=0;
 const g={clearRect(){img=null;},drawImage(i){if(i.bad)throw new Error('tainted');img=i;},getImageData(x,y,w,h){reads++;const d=new Uint8ClampedArray(w*h*4),q=img?.px||[255,255,255,1];for(let n=0;n<w*h;n++){d[n*4]=q[0];d[n*4+1]=q[1];d[n*4+2]=q[2];d[n*4+3]=q[3]*255;}return{data:d};}};
 const w={console,Math,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{createElement:()=>({width:0,height:0,getContext:()=>g})},player:{x:0,y:0,hp:100},room:{enemies:o.enemies||crowd(20),...(o.room||{})}};if(o.survival)w.__STORYWORLD_SURVIVAL_R600__={here:()=>true};w.window=w;w.reads=()=>reads;vm.createContext(w);vm.runInContext(C(F),w);return w;}
function crowd(n,far=2){return Array.from({length:n},(_,i)=>({x:Math.cos(i)*far,y:Math.sin(i)*far,hp:50,maxHp:50}));}
const sq=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];let serial=0;const WHITE={px:[255,255,255,1]},RED={px:[255,20,20,1]},SMOKE={px:[180,180,180,.6]};
const fx=(a=.33,o={})=>({kind:'image',owner:{kind:'effect',id:'hit:'+(++serial)},points:sq(200,200,160,160),sourceRect:[0,0,64,64],image:WHITE,style:{globalAlpha:a,globalCompositeOperation:'source-over'},order:serial,cat:'hit',...o});
const A=c=>c.style.globalAlpha,sum=l=>l.reduce((p,c)=>p+A(c),0);
let clock=0;const I=w=>w.__STORYWORLD_FX_HAZE_R1690__;
const run=(w,mk,n=40,dt=1/60)=>{let l;for(let i=0;i<n;i++){clock+=dt;l=mk();I(w).limit(l,{classify:c=>c.cat??null,ageOf:c=>c.age??NaN,t:clock});}return l;};
const pile=(n=8,a=.33,o={})=>()=>Array.from({length:n},(_,i)=>fx(a,{age:.3+i*.05,...o}));// 이미 자리 잡은 타격 여덟 장

{const w=world();ok('창구가 있다',I(w)&&['limit','set','inspect'].every(k=>typeof I(w)[k]==='function'));
 const l=run(w,pile());ok('① 여덟 장이 쌓인 흰빛의 합이 2.64에서 .65 안으로 준다(상한 .3 + 지나간 일곱 장의 희미한 자취)',sum(l)<=.65&&sum(l)>=.2,sum(l));
 ok('② 가장 새 타격은 하나도 옅어지지 않는다',A(l[0])>=.329,l.map(A));
 ok('② 나이 순서대로 옅어진다',l.every((c,i)=>!i||A(c)<=A(l[i-1])+1e-9),l.map(A));
 ok('② 아주 사라지지는 않는다',l.every(c=>A(c)>=.33*.1),l.map(A));}
// 갓 난 타격: 한 번의 타격이 네 장(금빛·흰빛·베기·파편)으로 온다
{const w=world(),hit=(age,n=4)=>Array.from({length:n},()=>fx(.3,{age,image:{px:[255,255,255,.5]}})),l=run(w,()=>[...hit(.03),...pile(8,.33,{image:{px:[255,255,255,.5]}})()]);
 ok('② 갓 난 타격 네 장이 모두 원래의 .7 넘게 남는다',l.slice(0,4).every(c=>A(c)>=.21),l.slice(0,4).map(A));ok('② 그동안 지나간 것은 자취만 남는다',l.slice(4).every(c=>A(c)<=.08),l.slice(4).map(A));
 let last=null,jump=0,seq=[];for(let g=.02;g<.5;g+=1/60){const s=sum(run(w,()=>hit(g),1));if(last!=null)jump=Math.max(jump,last-s);last=s;seq.push(s);}ok('② .1초까지는 그대로, 그 뒤 .25초까지 툭 꺼지지 않고 옅어진다',seq[0]>=1.15&&seq[4]>=1.15&&jump<=.2&&last<.7,[seq.map(v=>+v.toFixed(2)),jump]);}
{const w=world(),l=run(w,()=>Array.from({length:14},()=>fx(.33,{age:.03})));ok('① 갓 난 타격이라도 열네 장이 한꺼번에 겹치면 합 1.1 안',sum(l)<=1.1&&sum(l)>=.6,sum(l));}
{const w=world(),im={px:[255,255,255,1]};run(w,pile());const l=run(w,()=>[...pile()(),fx(.33,{age:NaN,image:im,points:sq(200,200,160,160)})],1);ok('② 나이를 모르는 그림도 처음 보면 새것이다',A(l[8])>=.3,l.map(A));
 const m=run(w,()=>[...pile()(),fx(.33,{age:NaN,image:im,points:sq(200,200,160,160)})],40);ok('② 나이를 모르는 채 오래 떠 있으면 지난 것으로 본다',A(m[8])<=.12,A(m[8]));}
// 실제 게임 모양(재어 본 것): 타격 그림은 7초 넘게 살아 있는 묶음 효과(r101-air) 하나가 모두 그린다. 표의 나이는 묶음의 나이이고, 타격마다 owner.id 가 다르다
{const w=world(),air={type:'r101-air',age:7.3,box:true},half={px:[255,255,255,.5]};const old=()=>Array.from({length:8},(_,i)=>fx(.33,{age:7.3,r1369fx:air,image:half,owner:{kind:'effect',id:'r101:'+i}}));run(w,old,60);
 const mk=()=>[...old(),...[0,1,2,3].map(()=>fx(.3,{age:7.3,r1369fx:air,image:half,owner:{kind:'effect',id:'r101:new'}}))],l=run(w,mk,3);
 ok('② 묶음 효과가 그려도 방금 난 타격은 원래의 .7 넘게 남는다',l.slice(8).every(c=>A(c)>=.21),l.map(c=>+A(c).toFixed(3)));ok('② 그 묶음의 지난 타격은 옅어진다',l.slice(0,8).every(c=>A(c)<=.12),l.slice(0,8).map(A));
 const m=run(w,mk,40);ok('② 그 타격도 시간이 지나면 지난 것이 된다',m.slice(8).reduce((p,c)=>p+A(c),0)<.8,m.slice(8).map(A));}
{const w=world(),ink={type:'r945-hwando-ink',age:2.9,box:true},at=(x,o={})=>fx(.6,{age:2.9,r1369fx:ink,owner:{kind:'scene',id:'scene'},points:sq(x,200,160,160),...o});run(w,()=>[...pile()(),at(200)],60);const l=run(w,()=>[...pile()(),...pile(8,.33,{points:sq(700,200,160,160)})(),at(200),at(700)],2);
 ok('② 장면에 바로 그리는 먹 획도 새 자리의 것은 새것이다',A(l[17])>=.42&&A(l[16])<=.42,[A(l[16]),A(l[17])]);}
{const w=world(),mk=()=>{const tag={type:'r348-hwando-w',age:.4,box:true},o={kind:'scene',id:'scene'};return[...pile()(),fx(.6,{age:.4,r1369fx:tag,owner:o,points:sq(270,180,20,200)}),fx(.6,{age:.4,r1369fx:tag,owner:o,points:sq(210,240,140,20)}),...pile(4,.33,{points:sq(260,330,60,60)})()];},l=run(w,mk,60),v=A(l[8]),h=A(l[9]);
 ok('② 십자가의 두 막대는 짙기가 같다',Math.abs(v-h)<1e-6&&v<.6,[v,h]);ok('② 십자가는 원래의 .4 아래로 옅어지지 않는다',v>=.239,v);}
{const w=world(),o={kind:'effect',id:'one'},mk=()=>[...pile()(),fx(.3,{age:.4,owner:o}),fx(.6,{age:.4,owner:o,points:sq(330,200,160,160)})],l=run(w,mk,60);ok('② 한 타격의 여러 장은 원래 짙기의 비율을 지킨다',Math.abs(A(l[8])/.3-A(l[9])/.6)<1e-6&&A(l[8])<.3,[A(l[8]),A(l[9])]);}
{const w=world(),l=run(w,()=>pile()().reverse());ok('② 그리는 순서가 거꾸로여도 새 타격이 남는다',A(l[l.length-1])>=.29&&A(l[0])<.1,l.map(A));}
{const w=world(),l=run(w,pile(8,.33,{style:{globalAlpha:.33,globalCompositeOperation:'lighter'}}));ok('① 더하는 합성도 같은 합에 들어간다',sum(l)<=.65,sum(l));}
{const w=world(),l=run(w,pile(2,.1));ok('③ 옅은 두 장은 그대로',l.every(c=>A(c)===.1),l.map(A));}
{const w=world(),l=run(w,()=>Array.from({length:8},(_,i)=>fx(.33,{age:.3+i*.05,points:sq(100+i*220,200,160,160)})));ok('③ 서로 떨어진 여덟 장은 거의 그대로',l.every(c=>A(c)>=.28),l.map(A));}
{const w=world(),l=run(w,pile(8,.33,{image:RED}));ok('③ 붉은 피는 희지 않으니 그대로',l.every(c=>A(c)>=.32),l.map(A));}
{const w=world(),l=run(w,pile(10,.33,{image:SMOKE}));ok('① 잿빛 연기도 흰 만큼만 센다',sum(l)<3.3*.45&&sum(l)>.5,sum(l));}
for(const [n,o] of [['위험 예고',{cat:'danger'}],['바닥에 깔린 그림',{owner:{kind:'effect',groundAligned:true}}],['규칙이 모르는 그림(몸·지형)',{cat:null}],['배경',{cat:'background'}],['그림이 아닌 선',{kind:'stroke'}]]){const w=world(),l=run(w,pile(8,.33,o));ok('③ '+n+'은 그대로',l.every(c=>A(c)===.33),l.map(A));}
{const w=world({enemies:crowd(4)}),l=run(w,pile());ok('③ 몹이 넷인 싸움(일기토)은 그대로',l.every(c=>A(c)===.33),l.map(A));}
for(const [n,o] of [['무한생존',{survival:true}],['사몽',{room:{samongR103:{zone:'x'}}}]]){{const w=world({enemies:crowd(6),...o}),l=run(w,pile());ok('① '+n+'에서는 몹이 여섯만 남아도 합을 막는다',sum(l)<=.65,sum(l));}
 {const w=world({enemies:crowd(2),...o}),l=run(w,pile());ok('③ '+n+'에서도 몹이 둘이면 그대로',l.every(c=>A(c)===.33),l.map(A));}}
{const w=world({enemies:crowd(7)}),l=run(w,pile());ok('③ 이야기에서 일곱이 둘러서도 반 넘게 남는다',sum(l)>=1.32,sum(l));}
{const w=world(),l=run(w,pile(1,.6,{age:.02}));ok('② 한 자리에 한 장뿐이면 아무리 희어도 그대로',A(l[0])===.6,A(l[0]));}
{const w=world({enemies:[...crowd(4),...crowd(30,30)]}),l=run(w,pile());ok('③ 멀리 있는 떼는 세지 않는다',l.every(c=>A(c)===.33));}
{const w=world({enemies:crowd(30).map((e,i)=>({...e,hp:i<4?50:0}))}),l=run(w,pile());ok('③ 쓰러진 몹은 세지 않는다',l.every(c=>A(c)===.33));}
{const w=world({enemies:crowd(20)});run(w,pile());const T=[];for(let i=0;i<120;i++){if(i===5)w.room.enemies=crowd(3);T.push(sum(run(w,pile(),1)));}let jump=0;for(let i=1;i<T.length;i++)jump=Math.max(jump,Math.abs(T[i]-T[i-1]));
 ok('④ 몹이 갑자기 줄어도 한 프레임에 .25 넘게 튀지 않는다',jump<=.25,jump);ok('④ 1초 남짓이면 원래로 돌아온다',T[119]>=2.6,T[119]);}
{const w=world({enemies:crowd(3)});run(w,pile());w.room.enemies=crowd(20);let last=sum(run(w,pile(),1)),jump=0;for(let i=0;i<60;i++){const s=sum(run(w,pile(),1));jump=Math.max(jump,Math.abs(s-last));last=s;}ok('④ 몹이 갑자기 늘어도 튀지 않는다',jump<=.35&&last<=.65,[jump,last]);}
{const w=world();run(w,pile());clock+=30;const l=run(w,pile(),1);ok('④ 오래 멈췄다 와도 오류 없이 상한 안',sum(l)<=.65&&I(w).inspect().stats.errors===0,sum(l));}
{const w=world({store:{'storyworld.r1690.haze':'off'}}),l=run(w,pile());ok('끄면 손대지 않는다',l.every(c=>A(c)===.33));I(w).set(true);ok('다시 켤 수 있다',sum(run(w,pile()))<=.65);}
{const w=world(),l=run(w,pile(8,.33,{image:{px:[255,255,255,1],bad:true}}));ok('읽지 못하는 그림이 있어도 멈추지 않는다',l.length===8&&l.every(c=>A(c)>0));}
{const w=world();run(w,pile(),200);ok('그림 한 칸은 한 번만 읽는다',w.reads()===1,w.reads());}
{const w=world();let n=0;for(const bad of [null,[],[null,{}, {kind:'image'},fx(.33,{points:[[NaN,0],[1,1],[2,2],[3,3]]}),fx(.33,{sourceRect:null}),fx(NaN)]]){try{I(w).limit(bad,{classify:c=>c?.cat??null,ageOf:()=>NaN,t:1});n++;}catch(e){}}ok('깨진 명령이 섞여도 던지지 않는다',n===3,n);}
{const w=world();delete w.room;let good=true;try{const l=run(w,pile());good=l.every(c=>A(c)===.33);}catch(e){good=false;}ok('방이 없으면 그대로',good);}
{const w=world(),st=Object.freeze({globalAlpha:.33});const l=run(w,()=>Array.from({length:8},(_,i)=>fx(.33,{age:.3+i*.05,style:st})));ok('나눠 쓰는 모양새 객체를 직접 고치지 않는다',st.globalAlpha===.33&&sum(l)<=.65);}
{const w=world({enemies:crowd(60)}),mk=()=>Array.from({length:240},(_,i)=>fx(.33,{age:(i%12)*.05,r1369fx:i%3?{type:'x'}:undefined,points:sq(100+(i%16)*50,100+(i%11)*40,140,140)}));run(w,mk,30);let ms=1e9;/* 다른 일에 밀린 시간을 빼려고 다섯 번 가운데 가장 빠른 것 */for(let b=0;b<5;b++){const L=Array.from({length:30},mk),t=process.hrtime.bigint();for(const l of L)I(w).limit(l,{classify:c=>c.cat,ageOf:c=>c.age,t:clock});ms=Math.min(ms,Number(process.hrtime.bigint()-t)/3e7);}console.log('  (240장 한 프레임 '+ms.toFixed(2)+'ms)');ok('이펙트 240장에 한 프레임 1.5ms 안',ms<1.5,ms);}
const n=rows.filter(Boolean).length;console.log(`R1690 ${n}/${rows.length}`);process.exit(n===rows.length?0:1);
