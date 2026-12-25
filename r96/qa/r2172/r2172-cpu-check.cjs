// R2172 CPU 검사 — 적이 환영(R61 echo)이나 던질 물건(prop)을 모으는 동안, 몸 그림을 바꾸는 겹들이 진짜 몸 대신 옅은 환영을 몸으로 고르지 않는가.
//  환영은 몸과 같은 'enemy' 소유로 그려져서, 키가 몸보다 크면 bodyCmd 가 환영을 몸으로 골랐다 → 진짜 몸은 지워지고 3D 몸은 투명도 0 을 물려받아 약 1.4초 사라졌다(탑 44층 파란불).
//  index.html 의 진짜 그리기 코드와 진짜 bodyCmd 들을 떼어 돌린다. 정상(모으지 않을 때)·경계(키가 같음·모으기 시작 순간·놓은 뒤)·회귀(환영·물건은 그대로 같은 투명도로 보인다).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let bad=0;const ok=(c,m,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||x===undefined?'':' '+JSON.stringify(x)));};
const html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8').split('\n'),line=s=>{const l=html.filter(v=>v.includes(s));if(l.length!==1)throw new Error('줄을 하나로 못 찾음: '+s+' '+l.length);return l[0];};
const DRAW=line("['echo','prop'].includes(a.kind)&&time<a.releaseAt"),SCOPE=line('function renderScope(kind,obj,fn'),WRAP=line("renderScope('enemy',e,()=>enemyScopeBase");
const c={Math,Number,String,Array,Object,JSON,RegExp,time:0,act:null,cmds:[],owner:null,player:{x:0,y:0},scoped:null};
c.clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));c.project=(x,y)=>({x:x*10,y:y*10});c.actorHeight=()=>50;c.activeAction=()=>c.act;c.throwHand=()=>({dx:0,dy:0});
const st={globalAlpha:1};c.ctx={save(){},restore(){},scope(o,fn){const p=c.owner;c.owner=o;try{return fn();}finally{c.owner=p;}},set globalAlpha(v){st.globalAlpha=v;},get globalAlpha(){return st.globalAlpha;}};
const put=(src,x,y,h,a)=>c.cmds.push({kind:'image',sourcePath:src,owner:c.owner,style:{globalAlpha:a},points:[[x-h/2,y-h],[x+h/2,y-h],[x+h/2,y],[x-h/2,y]]});
c.bitmap=(p,x,y,h,o={})=>put(p,x,y,h,o.alpha??1);let bodyH=60;
c.drawEnemy=e=>c.ctx.scope({id:'enemy:'+e.id,kind:'enemy',x:e.x,y:e.y},()=>put('assets/body.webp',e.x*10,e.y*10,bodyH,1));
vm.createContext(c);vm.runInContext(SCOPE+'\n'+DRAW+'\n'+WRAP,c);
const pick={};for(const f of ['mob-dir-art-r1377','move-dir-r974','boss-motion-r620','combat-flow-r425','mob-motion-consistency-r1226','bulmyeongwi-r760']){const L=fs.readFileSync(path.join(R,'client-source',f+'.js'),'utf8').split('\n'),i=L.findIndex(l=>/^\s*function bodyCmd\(/.test(l));let src='';for(let k=i;k<i+6;k++){src+=L[k]+'\n';try{new vm.Script(src);break;}catch(_){}}
 const g={Math,Array,Number,String,RegExp,FX:/r106fx/,FXSRC:/r106fx/,srcOf:v=>String(v.sourcePath||''),Hq:v=>Math.abs(v.points[3][1]-v.points[0][1]),okPts:()=>true};g.hOf=g.height=g.Hq;vm.createContext(g);vm.runInContext(src+';this.f=bodyCmd;',g);pick[f]=g.f;}
const e={id:'m1',x:5,y:5,combatProfile:{spriteRect:{height:2}},defScale:1},A=(kind,o={})=>({kind,start:10,releaseAt:11,origin:{x:5,y:5},path:'assets/echo.webp',frame:0,frames:[],prop:{x:5,y:5},...o});
const draw=(act,t)=>{c.act=act;c.time=t;c.cmds=[];c.owner=null;c.drawEnemy(e);return c.cmds;};
const bodies=C=>Object.entries(pick).filter(([,f])=>f(C,0)?.sourcePath!=='assets/body.webp').map(([k])=>k);
let C=draw(null,10.5);ok(C.length===1&&!bodies(C).length,'모으지 않을 때: 몸 하나만 그리고 모두 그 몸을 고른다',bodies(C));
C=draw(A('echo'),10.5);ok(C.length===2,'환영을 모으는 동안 몸과 환영을 둘 다 그린다',C.length);ok(!bodies(C).length,'환영이 몸보다 커도 진짜 몸을 고른다',bodies(C));
const ghost=C.find(v=>v.sourcePath==='assets/echo.webp');ok(Math.abs(ghost.style.globalAlpha-.095)<1e-9&&Math.abs(ghost.points[3][1]-(50-24))<1e-9,'환영의 투명도와 자리는 그대로다',ghost);
C=draw(A('echo'),10);ok(!bodies(C).length,'모으기 시작 순간(투명도 0)에도 진짜 몸',bodies(C));
bodyH=100;C=draw(A('echo'),10.9);ok(!bodies(C).length,'환영과 몸의 키가 같아도 진짜 몸',bodies(C));
bodyH=20;C=draw(A('prop'),10.5);ok(C.length===2&&!bodies(C).length,'키 작은 적이 큰 물건을 들어 올려도 진짜 몸',bodies(C));
C=draw(A('echo'),11);ok(C.length===1&&!bodies(C).length,'놓은 뒤에는 환영을 그리지 않는다',C.length);
ok(c.owner===null&&c.scoped===null,'그린 뒤 소유 표시가 되돌아온다');
console.log(bad?'R2172 FAIL '+bad:'R2172 PASS');process.exit(bad?1:0);
