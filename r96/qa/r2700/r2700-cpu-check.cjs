// R2700 일반 몹 고유 원거리 공격 그림 — CPU 검사(화면 검증 아님)
// 완료 조건: 원거리 몹 표(ranged-names.json, 근접·원거리 표에서 뽑음)의 모든 몹이 제 물건을 갖고, 같은 지역에서 둘이 같은 그림을 쓰지 않으며,
//  그림은 프레임 시트뿐이고(선·원 없음), 투명도 상한을 지키고, 판정·피해에 쓰는 값은 하나도 바꾸지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),read=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return '';}};let good=0,all=0;
const ok=(n,r)=>{all++;const p=r===true;good+=p;console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+JSON.stringify(r)?.slice(0,700)));};
const src=read('client-source/mob-shots-r2700.js'),r1210=read('client-source/dys-ranged-r1210.js'),names=JSON.parse(read('qa/r2700/ranged-names.json')),census=read('qa/r2700/zones.json');
function world(over={}){const calls=[],shapes=[];let alpha=1,st=[],tx=0,flip=1;
 const ctx={commands:[],filter:'none',globalCompositeOperation:'source-over',get globalAlpha(){return alpha;},set globalAlpha(v){alpha=v;},save(){st.push([alpha,tx,flip]);},restore(){[alpha,tx,flip]=st.pop()??[1,0,1];},translate(x){tx+=x;},rotate(){},scale(x){if(x<0)flip=-flip;},drawImage(im,...a){calls.push({p:im.path,a:alpha,args:a,own:own,tx,flip});},scope(o,f){const b=own;own=o;try{f();}finally{own=b;}}};let own=null;
 for(const k of ['arc','ellipse','lineTo','moveTo','stroke','fill','fillRect','strokeRect','rect','beginPath','fillText','bezierCurveTo'])ctx[k]=()=>shapes.push(k);
 const c={console,Math,Object,Map,Set,WeakMap,JSON,Number,String,Array,ctx,time:10,zoom:1,W:1280,H:720,TILE:32,settings:{lowFx:false},started:true,loading:false,player:{x:5,y:5,hp:100},room:{id:'q',enemies:[]},effects:[],projectiles:[],actorHeight:()=>60,project:(x,y)=>({x:(x-y)*32+640,y:(x+y)*16+200}),
  missing:new Set(),localStorage:{m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=v;}},document:{readyState:'complete'},addEventListener(){},asked:[],addImage(p){c.asked.push(p);},readyImage:p=>c.none||c.missing.has(p)?null:{image:{path:p,width:1152,height:192,naturalWidth:1152,naturalHeight:192}},
  drawn:0,hurts:[],drawProjectile(b){c.drawn++;},drawEffect(){},hurt(d,s){c.hurts.push(d);},tick(){},...over};c.window=c;c.calls=calls;c.shapes=shapes;vm.createContext(c);vm.runInContext(src,c);c.S=c.__STORYWORLD_MOB_SHOT_R2700__;return c;}
let w=null;try{w=world();}catch(e){}const S=w?.S;
ok('덧댄 파일이 뜬다',!!S||'__STORYWORLD_MOB_SHOT_R2700__ 없음');
const sig=n=>{try{return S?.sigFor(n)||null;}catch(e){return null;}},key=s=>s&&[s.e||s.b||'',s.p,s.n,s.f||''].join('|');
ok('원거리 몹 '+names.length+'종 모두 제 물건이 있다',(b=>!b.length||b)(names.filter(n=>!sig(n)&&!/약방 아낙|소복 처녀/.test(n))));
ok('표에 적힌 몹이 종족 짐작에 기대지 않는다(수문장은 번호표)',(b=>!b.length||b)(names.filter(n=>!/약방 아낙|소복 처녀/.test(n)&&!(S?.table[n]||/수문장/.test(n)&&S?.gate[+n.match(/\d+/)?.[0]]))));
const kinds=new Set(names.map(n=>sig(n)?.p).filter(Boolean));ok('물건이 서른다섯 가지 넘게 쓰인다',kinds.size>=35||kinds.size);
const zones=census?JSON.parse(census):{};ok('같은 지역에서 두 몹이 똑같은 그림을 쏘지 않는다',Object.keys(zones).length<40?'지역표 없음':(b=>!b.length||b)(Object.entries(zones).flatMap(([z,l])=>{const m={},o=[];for(const n of l){const s=sig(n);if(!s)continue;const k=key(s);if(m[k]&&m[k]!==n)o.push([z,m[k],n]);m[k]=n;}return o;})));
const twins=(()=>{const m={};for(const n of names){const k=key(sig(n));if(k&&!/수문장/.test(n))(m[k]??=[]).push(n);}return Object.values(m).filter(l=>l.length>1);})();ok('수문장 말고는 서로 다른 두 몹이 완전히 같은 그림을 쓰지 않는다',!!S&&(!twins.length||twins));
ok('꼬리표·중간보스·짙은 형상·숫자가 붙어도 같은 몹이다',!!S&&['흑마법사의 저주창 2','중간보스 · 흑마법사의 저주창','흑마법사의 저주창 우두머리','흑마법사의 저주창 · 짙은 형상'].every(n=>sig(n)?.p==='harpoon')||false);
ok('모르는 이름·빈 이름·null 은 예전 그림에 맡긴다',!!S&&['','ㅁㄴㅇ',null,undefined].every(n=>S.sigFor(n)===null));
// 시트
const dims=p=>{const b=fs.readFileSync(p),t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&16383)+1,((v>>14)&16383)+1];}return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];};
const need=S?[...Object.keys(S.props).map(p=>[p,1152,144]),...new Set(Object.values(S.props).flatMap(q=>['h_'+q[0],'t_'+q[1]]))].map(q=>Array.isArray(q)?q:[q,q[0]==='h'?1152:2048,q[0]==='h'?384:96]).concat([...new Set([...Object.values(S.table)].map(s=>s.e).filter(Boolean))].map(e=>['e_'+e,1152,384]),['b_thorn','b_blade','b_plume','b_molten'].map(b=>[b,3072,112]),Object.values(S.pools||{}).map(b=>[b,1728,320])):[];
ok('쓰는 시트가 모두 있고 칸 크기가 맞다('+need.length+'장)',need.length>60&&(b=>!b.length||b)(need.filter(([n,W,H])=>{const p=path.join(R,'runtime-text/assets/r2700',n+'.webp');if(!fs.existsSync(p))return true;const d=dims(p);return d[0]!==W||d[1]!==H;})));
const dir=path.join(R,'runtime-text/assets/r2700'),files=fs.existsSync(dir)?fs.readdirSync(dir):[];ok('그림 묶음이 3.4MB 를 넘지 않는다',files.length>0&&files.reduce((a,f)=>a+fs.statSync(path.join(dir,f)).size,0)<=3.4e6);
ok('안 쓰는 시트를 싣지 않는다',files.length>0&&(b=>!b.length||b)(files.filter(f=>f!=='shadow.webp'&&!need.some(([n])=>n+'.webp'===f))));
// 그리기
const U={laser:{len:7.5,life:.32},radiation:{radius:1.15,flight:.55,pool:2.2},sonic:{speed:6,half:.62,reach:6},bomb:{radius:1.2,flight:.7,blast:.9},fear:{half:.3,reach:6.5,life:.7},dark:{speed:5.5,reach:7.5,impact:.45},fire:{speed:6,reach:7.5,impact:.55},shadow:{radius:1.05,delay:.3,rise:.9},tentacle:{len:5.5,delay:.3,rise:.8}};
const WHO={laser:'이동문 청람잔영',radiation:'기계화 문턱 관측거미',sonic:'최종문 공명기사',bomb:'가짜 자비 수집가',fear:'오만의 흰 가면',dark:'흑마법사의 저주창',fire:'검은기둥 주문사',shadow:'유리 망령',tentacle:'긴 뱀의 그림자'};
const item=(k,o={})=>({kind:k,owner:1,scale:1,u:U[k],ox:1,oy:1,a:.7,t0:10,dmg:9,tx:5,ty:5,len:7.5,life:{laser:.32,sonic:1,fear:.7}[k]||2,hit:false,end:null,src:{},sig:sig(WHO[k]),...o});
/* 상한: 단단한 물건 .95(영웅 곁 .7), 솟는 것은 몸 뒤 .95·몸 앞 .3, 꼬리·빛줄기 .7 */
const cap=q=>/\/p_/.test(q.p)?.7:/\/e_/.test(q.p)?(q.own?.groundAligned?.95:.3):/\/t_|\/b_|laser|shadow/.test(q.p)?.7:q.own&&Math.hypot(q.own.x-.2-5,q.own.y-.2-5)<.45?.7:.95;
for(const k of Object.keys(U)){let r='없음',bad;if(S){const c=world(),x=item(k),before=JSON.stringify({...x,sig:0}),ages=[0,.05,.31,.45,.6].filter(a=>a<=x.life);let drew=0;r=true;
  for(const a of ages){const n=c.calls.length;c.time=10+a;c.S.live(c.ctx,x,a,10+a);drew+=c.calls.length-n;}const {sa,shown,...rest}=x;
  if(!drew)r='아무것도 안 그림';else if(c.shapes.length)r=['도형',c.shapes.slice(0,4)];else if((bad=c.calls.filter(q=>q.a>cap(q)+1e-9)).length)r=['투명도',bad.slice(0,3).map(q=>[q.p,q.a])];else if(JSON.stringify({...rest,sig:0})!==before)r=['판정 값이 바뀜',before,JSON.stringify({...rest,sig:0})];else if(c.S.inspect().stats.errors)r=c.S.inspect().lastError;}
 ok(k+': 시트로만 그리고, 투명도 상한을 지키고, 판정 값을 안 건드린다',r);}
ok('겨누는 동안에도 도형 없이 물건이 손에서 자란다',!!S&&Object.keys(U).every(k=>{const c=world(),e={x:1,y:1,name:WHO[k]},sz=[];for(const g of [0,.5,1]){const n=c.calls.length;if(!c.S.tele(c.ctx,e,k,g,{a:.5,x:5,y:5},1,c.S.sigFor(WHO[k])))return false;const q=c.calls.slice(n).filter(v=>!/laser-aim/.test(v.p)).pop();sz.push(q.args[6]);}return !c.shapes.length&&sz[0]<sz[1]&&sz[1]<sz[2]&&c.calls.every(q=>q.a<=cap(q)+1e-9);}));
ok('시트를 못 받았으면 예전 그림(거짓을 돌려준다)',!!S&&Object.keys(U).every(k=>{const c=world({none:true});return c.S.live(c.ctx,item(k),k==='shadow'||k==='tentacle'?.5:.1,10)===false&&c.S.tele(c.ctx,{x:1,y:1},k,.5,{a:0,x:5,y:5},1,c.S.sigFor(WHO[k]))===false;}));
ok('땅에 남길 것이 없는 물건과 땅 갈라짐은 R1210 그림을 그대로 쓴다',!!S&&(()=>{const c=world();return c.S.live(c.ctx,item('radiation',{sig:sig('꿰맨 아기 인형')}),1.2,11.2)===false&&c.S.live(c.ctx,item('tentacle'),.1,10.1)===false&&c.S.live(c.ctx,item('shadow'),.1,10.1)===false;})());
const mob={id:7,name:'수렁 주문사',ai:'ranged',hp:10},shot=(o={})=>({id:3,x:3,y:3,vx:4,vy:0,owner:7,friendly:false,asset:'assets/vfx/generated/v300/projectile-core.webp',scale:1.05,radius:.17,damage:12,age:.2,...o});
const fly=(b,e=mob,o)=>{const c=world(o);c.room.enemies=[e];c.drawProjectile(b);return c;};
ok('나는 물건은 영웅 곁에서 .7 로 옅어지고 멀면 또렷하다',!!S&&(()=>{const f=(x,y)=>{const c=world();c.room.enemies=[mob];c.drawProjectile(shot({x,y}));return c.calls.filter(q=>/skull/.test(q.p))[0].a;};const a=f(5,5),b=f(2,2);return a<=.7+1e-9&&b>.9&&b<=.95||[a,b];})());
ok('엔진 기본 탄을 쏘는 몹도 겨누는 동안 물건이 보인다(보스·죽은 몹·안 겨눈 몹은 아님)',!!S?.plain&&S.plain({...mob,rangedWindup:.3})&&!S.plain({...mob,rangedWindup:0})&&!S.plain({...mob,rangedWindup:.3,boss:true})&&!S.plain({...mob,rangedWindup:.3,hp:0}));
ok('거미는 거미줄, 포자는 포자밭, 비명은 얼굴 웅덩이를 남긴다(몸 뒤, .7 까지, 도형 없음)',!!S?.pools&&[['기계화 문턱 관측거미','p_web'],['포낭 곡사체','p_spore'],['학대기록 공허체','p_void']].every(([n,p])=>[.56,1.2,2.5,2.74].every(a=>{const c=world();return c.S.live(c.ctx,item('radiation',{sig:sig(n),shown:true}),a,10+a)===true&&c.calls.length===1&&c.calls[0].p.includes(p)&&c.calls[0].a<=.7&&c.calls[0].own.groundAligned===true&&!c.shapes.length;})));
ok('엔진이 세 발을 한꺼번에 쏘면 한 발에 물건 하나, 한 발만 쏘면 무리로',!!S&&(()=>{const e={...mob,name:'피리 고블린'},go=n=>{const c=world();c.room.enemies=[e];c.projectiles=Array.from({length:n},(_,i)=>shot({id:i,x:2,y:2+i*.3}));for(const b of c.projectiles)c.drawProjectile(b);return c.calls.filter(q=>/dart/.test(q.p)).length;};return go(3)===3&&go(1)===2||[go(3),go(1)];})());
ok('엔진 기본 탄: 수렁 주문사는 구슬 대신 진흙 해골을 던진다',!!S&&(c=>c.drawn===0&&c.calls.some(q=>/r2700\/skull/.test(q.p))||[c.drawn,c.calls.map(q=>q.p)])(fly(shot())));
ok('색만 물들인 주소(r116tint)로 와도 알아본다',!!S&&fly(shot({asset:'r116tint/232-88-56/projectile-core.webp'})).drawn===0);
ok('영웅의 탄·보스의 탄·주인 없는 탄·고유 그림이 있는 탄은 그대로',!!S&&fly(shot({friendly:true})).drawn===1&&fly(shot(),{...mob,boss:true}).drawn===1&&fly(shot({owner:99})).drawn===1&&fly(shot({asset:'assets/r912/pj01-fly.webp'})).drawn===1);
ok('탄의 값은 하나도 바뀌지 않는다',!!S&&(()=>{const b=shot(),a=JSON.stringify(b);fly(b);return JSON.stringify(b)===a;})());
ok('맞으면 재질에 맞는 그림이 한 번, 투명도 .6 까지, 피해는 그대로',!!S&&(()=>{const c=world();c.room.enemies=[mob];const b=shot();c.drawProjectile(b);c.hurt(12,b);if(c.hurts.join()!=='12')return ['피해',c.hurts];const f=c.effects.find(e=>e.type==='r2700Hit');if(!f)return '효과 없음';c.calls.length=0;c.drawEffect(f);const q=c.calls;if(q.length!==1||!/h_bone/.test(q[0].p)||q[0].a>.6)return q;c.time+=2;c.tick();return !c.effects.includes(f)||'안 사라짐';})());
ok('쏘아 대도 맞는 그림은 열 장까지',!!S&&(()=>{const c=world();for(let i=0;i<40;i++)c.S.spawnHit(c.S.sigFor('수렁 주문사'),3,3,0);return c.S.inspect().hits===10;})());
ok('꺼 두면 아무것도 안 바꾼다',!!S&&(()=>{const c=world();c.S.set(false);c.room.enemies=[mob];c.drawProjectile(shot());return c.drawn===1&&c.S.live(c.ctx,item('dark'),.1,10)===false&&c.S.pick(mob,'dark',false)===null;})());
ok('그 방에 나온 원거리 몹의 그림만 미리 받는다',!!S&&(()=>{const c=world({none:true,__STORYWORLD_DYS_RANGED_R1210__:{kindFor:n=>n==='흑마법사의 저주창'?'dark':null,roleFor:()=>'ranged'}});c.room.enemies=[{id:1,name:'흑마법사의 저주창',ai:'melee'},{id:2,name:'뿌리 추적자',ai:'melee'}];c.S.warm();const a=[...new Set(c.asked)];return a.length===4&&a.some(p=>/harpoon/.test(p))||a;})());
// 잇기
ok('R1210 이 먼저 묻는다(겨눔·날기) 그리고 쏠 때 몹을 적어 둔다',/MOB_SHOT_R2700__/.test(r1210)&&/\.tele\(c,e,kind/.test(r1210)&&/\.live\(c,x,age,now\)/.test(r1210)&&/sig:/.test(r1210));
ok('일반 몹이 겨눌 때 바닥에 코드 도형을 그리지 않는다(고유 그림이 있는 몹)',/tele\(c,e,kind,g,aim,k,sig\)\)\{/.test(r1210));
/* 웅덩이 시트에서 그림이 차지하는 반너비 = 칸 반너비의 .73(칸 288px 중 210px, PIL 로 잰 값). 보이는 가장자리가 아픈 원의 가장자리와 맞아야 한다 */
ok('웅덩이 그림의 가장자리가 아픈 범위와 맞는다(.95~1.1배)',!!S?.pools&&['기계화 문턱 관측거미','포낭 곡사체','학대기록 공허체'].every(n=>{const c=world(),x=item('radiation',{sig:sig(n),shown:true});c.S.live(c.ctx,x,1.4,11.4);const w=c.calls[0].args.at(-2),r=U.radiation.radius*Math.SQRT2*32,q=w/2*.73/r;return q>=.95&&q<=1.1;}));
/* R2702 심사(8.40)에서 짚은 다섯 가지 */
ok('원거리 종류가 있으면 근접으로 걷는 몹의 그림도 미리 받는다(첫 발이 비지 않게)',!!S&&(()=>{const c=world({none:true,__STORYWORLD_DYS_RANGED_R1210__:{kindFor:n=>n==='중독의 폐허핵'?'bomb':null,roleFor:()=>'melee'}});c.room.enemies=[{id:1,name:'중독의 폐허핵',ai:'melee'},{id:2,name:'뿌리 추적자',ai:'melee'}];c.S.warm();const a=[...new Set(c.asked)];return a.some(p=>/vial/.test(p))&&!a.some(p=>/rootspear/.test(p))||a;})());
ok('점액과 약병은 청록 웅덩이 대신 제 웅덩이를 남긴다',!!S&&['과열 시냅스 점액체','배양 공병','잠식된 약방 아낙'].every(n=>{const c=world();return c.S.live(c.ctx,item('radiation',{sig:sig(n),shown:true}),1.4,11.4)===true&&c.calls.length===1&&c.calls[0].p.includes('p_acid');}));
const pot={kind:'herb',ox:2,oy:2,target:{x:5,y:5},t0:10,life:3.25,u:{flight:.65,radius:1.35,pool:2.6}};
ok('약방 아낙은 썩은 약초 다발을 던지고 끓는 웅덩이를 남긴다(만화풍 약초·청록 고리 없음)',!!S?.herb&&sig('잠식된 약방 아낙').p==='herb'&&(()=>{const c=world();if(c.S.herb(c.ctx,{...pot},.3)!==true||!c.calls.some(q=>/\/herb\.webp/.test(q.p)))return ['날기',c.calls];const n=c.calls.length,x={...pot};if(c.S.herb(c.ctx,x,1.6)!==true||!c.calls.slice(n).every(q=>/p_acid/.test(q.p)&&q.a<=.7&&q.own.groundAligned))return ['웅덩이',c.calls.slice(n)];const d=world({none:true});return d.S.herb(d.ctx,{...pot},.3)===false&&!c.shapes.length;})());
ok('약방 아낙도 겨눌 때 바닥 고리를 그리지 않고, 날 때와 고인 때 새 그림에 먼저 묻는다',/if\(variant==='herb'\)\{\s*if\(shotArt\(\)\?\.tele\(c,e,'herb'/.test(r1210)&&/if\(x\.kind==='herb'&&shotArt\(\)\?\.herb\(c,x,age\)\)return;/.test(r1210));
const rise=(n,o={})=>{const c=world();c.S.live(c.ctx,item('shadow',{sig:sig(n),tx:5,ty:5,...o}),.72,10.72);return c.calls.filter(q=>/\/e_/.test(q.p));};
ok('거울 조각은 영웅 앞을 거의 가리지 않는다(앞쪽 .12 까지)',!!S&&(()=>{const f=rise('유리 망령').filter(q=>!q.own.groundAligned);return f.length===1&&f[0].a<=.12;})());
ok('그림자 손은 영웅 양옆에서 하나씩 솟는다',!!S&&(()=>{const f=rise('여섯 물건의 그림자').filter(q=>q.own.groundAligned);return f.length===2&&f[0].flip!==f[1].flip&&Math.abs(f[0].tx-f[1].tx)>=30||f.map(q=>[q.flip,q.tx]);})());
ok('포크·뱀·다트는 게임 크기에서 읽히게 크다',!!S&&['펄스 척후병','참호 공명기사','기계화 공명술사','최종문 공명기사'].every(n=>sig(n).s>=1.04)&&[26,36,25,30].every(n=>sig('시간수문장 '+n).s>=1.4)&&sig('피리 고블린').s>=1.2);
ok('R912 의 맞는 그림과 겹치지 않는다',/MOB_SHOT_R2700__\?\.owns\(b\)/.test(read('client-source/projectile-sheets-r912.js')));
const idx=read('runtime-text/index.html');ok('index 에 한 번, R1210·R912 보다 뒤에',(idx.match(/<script src="\.\/mob-shots-r2700\.js"><\/script>/g)||[]).length===1&&idx.indexOf('mob-shots-r2700.js')>Math.max(idx.indexOf('dys-ranged-r1210.js'),idx.indexOf('projectile-size-r911.js')));
ok('공개판 검사 목록과 CI 에 있다',/mob-shots-r2700\.js/.test(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8'))&&/assets\/r2700\//.test(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8'))&&/r2700-cpu-check\.cjs/.test(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8')));
ok('실행본이 원본과 같다',!!src&&src===read('runtime-text/mob-shots-r2700.js')&&r1210===read('runtime-text/dys-ranged-r1210.js'));
console.log(`R2700 CPU ${good}/${all}`);process.exitCode=good===all?0:1;
