// all panels of the inspection sheet in one go: node sheet.cjs hero outdir [regex]; moments and close-ups per hero come from <hero>-sheet.json "panels"
const L=require('/tmp/w/view/lib.cjs'),fs=require('fs');const X=JSON.parse(fs.readFileSync(`${__dirname}/${process.argv[2]}-sheet.json`,'utf8')).panels||{},C={lead:.25,cd:.69,strokes:6,run:.55,cuts:{cutA:.13,cutB:.265,cutC:.40},q:[.14,.32,.46],w:[.2,.5,.9],e:[.08,.2,.4],r:[.25,.55,.95],...X},V=6.74,A=i=>({attack:{id:i,lead:C.lead,cd:C.cd}}),N6=[...Array(C.strokes)].map((_,i)=>i);
const combo=[...N6,C.strokes].map(i=>[.2+i*C.cd,A(i+1)]);
const G={bg:'none',floor:false,follow:true};
const P=[];const cache=new Map();let sid=1;const add=(name,sc,times,w,h,v)=>times.forEach((t,i)=>P.push({name:name+i,sc,t,w,h,v:{...G,...(Array.isArray(v)?v[i]:v)}}));
const sk=(n,x={})=>[[.1,{skill:{id:++sid,name:n},...x}]];
add('turn',[],[.5,.5,.5,.5],1400,1920,[{yaw:0},{yaw:40},{yaw:90},{yaw:180}].map(v=>({...v,el:4,H:2.88,cy:1.30})));
add('face',[],[.5],1160,840,{yaw:14,el:5,H:.50,cy:1.565,cx:-.02,...(C.face||{})});
add('hands',[],[.5],780,600,{yaw:-18,el:10,H:.62,cy:1.0,cx:-.16,cz:.1,...(C.hands||{})});
add('gem',[],[.5],780,600,{yaw:0,el:4,H:.72,cy:1.27,cx:-.40,...(C.gem||{})});
add('back',[],[.5],780,600,{yaw:196,el:10,H:.95,cy:1.28,...(C.back||{})});
add('boots',[],[.5],780,600,{yaw:35,el:14,H:.72,cy:.25,...(C.boots||{})});
const st=C.run;add('run',[[.1,{moving:true,vel:[0,V]}]],[...Array(8)].map((_,i)=>1.2+i*st/8),640,760,{yaw:75,el:10,H:2.7,cy:1.05});
for(const [k,d] of Object.entries(C.cuts))add(k,combo,N6.map(i=>.2+i*C.cd+d),880,760,{yaw:35,el:26,H:3.1,cy:1.0,...(C.cutView||{})});
add('q',sk('Q'),C.q.map(t=>.1+t),760,760,{yaw:35,el:22,H:3.3,cy:1.05,...(C.skView||{}),...(C.qView||{})});
add('w',sk('W'),C.w.map(t=>.1+t),760,760,{yaw:20,el:16,H:3.3,cy:1.05,...(C.skView||{}),...(C.wView||{})});
add('e',sk('E',{jump:[0,-3.9]}),C.e.map(t=>.1+t),760,760,{yaw:60,el:20,H:3.3,cy:1.05,...(C.skView||{}),...(C.eView||{})});
add('r',sk('R'),C.r.map(t=>.1+t),760,760,{yaw:35,el:24,H:3.3,cy:1.05,...(C.skView||{}),...(C.rView||{})});
add('dash',sk('Dash',{jump:[0,0]}),[.1+.1],760,760,{yaw:60,el:16,H:3.0,cy:1.05,...(C.poseView||{})});
add('dead',[[.1,{dead:true}]],[.45,1.0,2.4],760,760,{yaw:40,el:20,H:2.8,cy:.85,...(C.poseView||{})});
add('ready',[[.1,A(1)]],[2.0],760,760,{yaw:35,el:14,H:3.0,cy:1.05,...(C.poseView||{})});
add('guard',[[.1,{guard:true}]],[.7],760,760,{yaw:25,el:14,H:3.0,cy:1.05,...(C.poseView||{})});
add('hurt',[[.1,{hurt:{id:1,dx:0,dz:-1,k:1}}]],[.2],760,760,{yaw:55,el:14,H:3.0,cy:1.05,...(C.poseView||{})});
(async()=>{const [,,hero,out]=process.argv;fs.mkdirSync(out,{recursive:true});const only=process.argv[4]?new RegExp(process.argv[4]):null,port=5000+Math.floor(Math.random()*300),s=await L.serve('/tmp/w/stage',port),{b,p}=await L.open(`http://127.0.0.1:${port}/stage.html`);
 await p.evaluate(h=>api.load(h,{}),hero);let last=null;const t0=Date.now();
 for(const q of P){if(only&&!only.test(q.name))continue;const key=JSON.stringify(q.sc);if(key!==last||q.t<(P.t0||0))await p.evaluate(([a,v])=>{const q=(v.yaw||0)*Math.PI/180,e=(v.el??30)*Math.PI/180;if(window.A&&A.view||api.look?.())(window.A||api.look()).view=[Math.sin(q)*Math.cos(e),Math.sin(e),Math.cos(q)*Math.cos(e)];/*a.view*/api.scenario(a,{})},[q.sc,q.v]);last=key;P.t0=q.t;const d=await p.evaluate(([t,w,h,v])=>{api.adv(t);return api.shot(w,h,v)},[q.t,q.w,q.h,{...q.v,q:.94}]);L.save(d,`${out}/${q.name}.png`);}
 console.log('panels',P.length,((Date.now()-t0)/1000).toFixed(1)+'s');await b.close();s.close();})().catch(e=>{console.error(e);process.exit(1)});
