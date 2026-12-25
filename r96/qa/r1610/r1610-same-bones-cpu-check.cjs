// R1610 같은 장면이면 어느 브라우저에서도 같은 뼈 — 계산 회귀(Node, 그래픽 없음). node r1610-same-bones-cpu-check.cjs
//  Math.pow 와 ** 는 엔진 판마다 맨 끝자리가 다르다(V8 12.4 와 13.6 은 열에 하나꼴로 다름. sin·cos·exp·log·hypot 은 같음). 천은 그 차이를 반 초 만에 몇 cm 로 키운다.
//  그래서 노드 22 에서 적은 슬레이어의 값이 노드 24(자동 검사)에서 W 를 쓰는 동안 갈라졌다. 계산기는 제곱(**2, 두 판이 같음)만 쓰고 나머지 거듭제곱은 exp·log 로 셈한다.
//  옛 계산기로 돌리기: RIG=<옛 hero-rig-r1600.js> node …
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p)),buf=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const SRC={rig:String(process.env.RIG?fs.readFileSync(process.env.RIG):rd('client-source/hero-rig-r1600.js'))};for(const k of ['look','motion','tower'])SRC[k]=String(rd(`client-source/hero-${k}-r1600.js`));
for(const k in SRC){const s=SRC[k].replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g,'');ok(!/Math\.pow|\{[^{}]*\bpow\b[^{}]*\}\s*=\s*Math/.test(s)&&!(s.match(/\*\*\s*[^\s]{1,8}/g)||[]).some(x=>!/^\*\*\s*2(?![0-9.])/.test(x)),`hero-${k}-r1600.js: 제곱 말고는 ** 와 Math.pow 를 쓰지 않음`,(s.match(/Math\.pow|\*\*\s*[^\s]{1,4}/g)||[]).filter(x=>!/^\*\*\s*2(?![0-9.])/.test(x)));}
let calls=0;const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.pow=(a,b)=>{calls++;return Math.pow(a,b);};
const g={console,Math:M,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,Int32Array,DataView,ArrayBuffer,TextDecoder,performance:{now:()=>0},isFinite,isNaN,parseFloat,parseInt,addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},location:{search:''},document:{createElement:()=>({getContext:()=>null,style:{}}),addEventListener(){}}};g.window=g.globalThis=g;vm.createContext(g);vm.runInContext(SRC.rig,g);vm.runInContext(SRC.look,g);
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HEROES=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES;
for(const id in HEROES){const m=RIG.readMotion(buf(rd(`runtime-text/assets/r1600/${id}-motion.bin`))),rig=RIG.create(m.def,m,HEROES[id].body||{}),S={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],calm:false};let k=0,bad=0;calls=0;
 for(let f=1;f<=540;f++){const t=f/60,v=t<1?0:t<2?.35:t<3?.7:t<4?1:t<5?0:t<7?.45:0;S.moving=v>0;S.vel=[0,v*m.speed];S.z+=S.vel[1]/60;S.yaw+=t>4&&t<5?.06:0;if(f===330||f===370)S.attack={id:++k,lead:m.hit,cd:m.stroke};if(f===440)S.skill={id:++k,name:'W'};if(f===500)S.skill={id:++k,name:'R'};rig.step(1/60,S);for(let i=0;i<rig.LQ.length;i++)if(!Number.isFinite(rig.LQ[i]))bad++;}
 ok(calls===0&&bad===0,`${id}: 서기·느린 걸음·달리기·돌기·걸으며 치기·W·R 9초 동안 거듭제곱 함수를 부르지 않고 모든 뼈가 유한함 [부른 수, 깨진 값]`,[calls,bad]);}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
