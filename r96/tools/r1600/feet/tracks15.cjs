// tracks15.cjs hero : 서서 하는 동작과 점멸 줄거리에서 땅에 닿은 발이 지나간 자리 (SRC=<예전 코드>)
const S=require('/tmp/wt-fix/r96/qa/r1610/sim.cjs'),{sin,cos,hypot}=Math,D=180/Math.PI,id=process.argv[2],m=S.load(id),cd=S.interval(id),L=S.lead(id),ev=[];let n=10,t=.4;
const hit=a=>{ev.push([t,{yaw:a/D,moving:false,attack:{id:++n,lead:L,cd}}]);t+=cd;},sk=(s,a)=>{ev.push([t,{yaw:a/D,moving:false,skill:{id:++n,name:s}}]);},go=(a,T)=>{ev.push([t,{moving:true,vel:[sin(a/D),cos(a/D)],yaw:a/D}]);t+=T;};
const blink=a=>{ev.push([t,{moving:false,yaw:a/D,jump:[3.4*sin(a/D),3.4*cos(a/D)],skill:{id:++n,name:'Dash'}}]);if(id==='ego'){const V=[3.3,3.3,3.3,3.3,3.2,3.2,3.1,3,2.8,2.7,2.5,2.3,2.1,1.8,1.6,1.3,1,.6,.3];V.forEach((v,i)=>ev.push([t+(i+1)/60,{jump:[v/60*sin(a/D),v/60*cos(a/D)]}]));}t+=.8;};
hit(90);hit(-90);t+=.5;blink(90);sk('Q',90);t+=.2;blink(180);hit(0);t+=.4;go(-90,.62);hit(90);t+=.5;sk('E',-90);t+=.35;blink(-90);go(0,.7);hit(180);t+=.5;
const r=S.play(id,m,ev,t+.4,60),out=[];for(const f of [0,1]){let run=null;for(let i=0;i<r.length;i++){const p=r[i].foot[f],b=i&&S.far(r[i],r[i-1]);if(p[1]<.02&&!b){(run=run||[]).push([+p[0].toFixed(3),+p[2].toFixed(3)]);}else if(run){out.push([f,run]);run=null;}if(b&&p[1]<.02)run=[[+p[0].toFixed(3),+p[2].toFixed(3)]];}if(run)out.push([f,run]);}
console.log(JSON.stringify({runs:out,path:r.filter((_,i)=>i%3===0).map(q=>[+q.x.toFixed(2),+q.z.toFixed(2)])}));
