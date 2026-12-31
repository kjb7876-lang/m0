// R4270 방향 기록에서 짧은 왕복(zig)·화면 좌우 깜빡임(flick)·한 바퀴(spin)를 세는 자. S = [[초, 각(rad)], …]
'use strict';const D=180/Math.PI,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),CAM=Math.PI/4;
// 왕복: 한쪽으로 A도 넘게 돌았다가 span 초 안에 되돌아 A도 넘게 도는 것
function zig(S,A=50,span=.5){let n=0,ref=null,dir=0,ext=0,cum=0,prev=null,extT=0,L=[];for(const [t,y] of S){if(prev===null){prev=y;ext=cum;extT=t;ref=cum;continue;}cum+=W(y-prev)*D;prev=y;if(dir===0){if(Math.abs(cum-ref)>=A){dir=Math.sign(cum-ref);ext=cum;extT=t;}}else if((cum-ext)*dir>0){ext=cum;extT=t;}else if(Math.abs(cum-ext)>=A){if(t-extT<=.35&&extT-(L.last??-9)<=span){n++;L.push([+t.toFixed(2)]);}L.last=t;dir=-dir;ext=cum;extT=t;}}return {n,L};}
// 화면 좌우 바뀜이 .5초 안에 되돌아온 횟수
function flick(S){let n=0,side=0,at=-9,L=[];for(const [t,y] of S){const x=-Math.sin(W(CAM-y));const s=x>.2?1:x<-.2?-1:side;if(s!==side&&side){if(t-at<.5){n++;L.push(+t.toFixed(2));}at=t;}side=s;}return {n,L};}
// 한 바퀴: 1.2초 안에 같은 방향으로 300도 넘게
function spin(S){let n=0,L=[],q=[],cum=0,prev=null,skip=-9;for(const [t,y] of S){if(prev!==null)cum+=W(y-prev)*D;prev=y;q.push([t,cum]);while(t-q[0][0]>1.2)q.shift();if(t>skip&&Math.abs(cum-q[0][1])>300){n++;L.push(+t.toFixed(2));skip=t+1.2;}}return {n,L};}
module.exports={zig,flick,spin};
