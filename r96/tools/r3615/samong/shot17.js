const L=@@L@@;const q=S.p,out=[];
for(const[Z,x,y]of L){await go(q,Z);
 await q.evaluate(()=>{try{__STORYWORLD_PERF7_R1043__.setStep(6);}catch(_){}if(!window.__hmW){window.__hmW=1;const d=drawEnemy;drawEnemy=function(...a){if(window.__hm)return;return d.apply(this,a);};}__Q.noHud(true);try{player.invincible=1e9;}catch(_){}});
 const put=([x,y,px,py])=>{const B=(x,y)=>{try{return blocked(x,y,.3);}catch(_){return false;}};let bx=px,by=py,bd=1e9;for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){const X=px+i*.5,Y=py+j*.5;if(!B(X,Y)){const dd=i*i+j*j;if(dd<bd){bd=dd;bx=X;by=Y;}}}player.x=bx;player.y=by;__Q.view(x,y,1.25);window.__hm=true;room.enemies=[];return[bx,by,time];};
 const far=await q.evaluate(put,[x,y-.6,x+6.4,y+4.6]);await q.evaluate(()=>__Q.frames(16));await q.screenshot({path:'/tmp/w/shots/s17-'+Z+'-0.png'});
 const near=await q.evaluate(put,[x,y-.6,x+2.6,y+2.2]);let t=near[2];for(let k=0;k<60&&t<near[2]+2.2;k++){await q.evaluate(()=>{room.enemies=[];return __Q.frames(6);});t=await q.evaluate(()=>time);}
 await q.screenshot({path:'/tmp/w/shots/s17-'+Z+'-1.png'});out.push([Z,far.slice(0,2),near.slice(0,2),+(t-near[2]).toFixed(2),await q.evaluate(()=>[Object.values(__STORYWORLD_SAMONG_SET_R1620__.inspect().stats).join(),__STORYWORLD_SAMONG_SET_R1620__.inspect().lastError])]);}
return {out,errs:errs.slice(-4)};
