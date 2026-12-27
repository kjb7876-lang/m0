'use strict';
// R3293 심사 권고(8.33): 문 앞 글은 어두운 판 위 15px 이상으로 문 한가운데에, 구슬은 잔상 둘이 뒤로 갈수록 작고 가슴에 닿는 순간 짧은 빛. CPU 검사.
const fs=require('fs'),path=require('path'),vm=require('vm');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const code=fs.readFileSync(path.resolve(__dirname,'../../client-source/door-orb-r3293.js'),'utf8');
function mk(zoom=1){const log=[],c={console,Math,Map,Set,Object,Array,Number,String,time:1,zoom,started:true,modal:null,loading:false,KR291:{i:'C'},effects:[],log,claims:{},localStorage:{getItem:()=>null},player:{x:5,y:8,hp:100},
 $:()=>({textContent:''}),project:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),actorHeight:()=>60,readyImage:()=>({image:{width:64,height:64}}),sound(){},soundProfiles:{pickup:[1]},updateHUD(){},drawExits(){},drawProp(p){log.push({k:'door',id:p.id});},drawEffect(){},tick(dt){for(const e of c.effects)e.age+=dt;c.effects=c.effects.filter(e=>e.age<e.life);}};
 const st={fillStyle:'#000',font:'10px x',globalAlpha:1,globalCompositeOperation:'source-over'},stack=[];
 c.ctx=Object.assign(Object.create({save(){stack.push({fillStyle:this.fillStyle,font:this.font,globalAlpha:this.globalAlpha,globalCompositeOperation:this.globalCompositeOperation});},restore(){Object.assign(this,stack.pop());},
  measureText(t){return{width:t.length*8};},fillRect(x,y,w,h){log.push({k:'rect',x,y,w,h,fill:this.fillStyle});},fillText(t,x,y){log.push({k:'text',t,x,y,fill:this.fillStyle,px:+/(\d+(?:\.\d+)?)px/.exec(this.font)[1],base:this.textBaseline});},
  drawImage(i,x,y,w,h){log.push({k:'img',x:x+w/2,y:y+h/2,w,a:this.globalAlpha,op:this.globalCompositeOperation});}}),st);
 c.room={id:'d',props:[],exploration:{bossDoorId:'door-0',worldR74:{doors:[{id:'door-2',x:5,y:6}]}}};c.window=c;c.__STORYWORLD_WORLD_COMBAT_R78__={state:()=>({phase:'exit'})};c.__STORYWORLD_PROGRESSION_R62__={state:()=>({pointDropClaimsR64:c.claims})};
 vm.createContext(c);vm.runInContext(code,c);return c;}
for(const z of[.6,.8133,1.4]){const c=mk(z);c.drawExits();const t=c.log.find(l=>l.k==='text'),r=c.log.find(l=>l.k==='rect'),p=c.project(5,6);
 ok(t&&t.px>=15,'글 15px 이상 (zoom '+z+')',t);ok(r&&c.log.indexOf(r)<c.log.indexOf(t)&&r.x<=t.x-t.t.length*4&&r.x+r.w>=t.x+t.t.length*4&&r.y<t.y&&r.y+r.h>t.y,'글을 다 덮는 판이 글보다 먼저',r);
 const m=r&&/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(r.fill);
 // 가장 밝은 돌바닥(사진에서 잰 값 근처) 위에 판을 깔았을 때의 대비
 const lum=a=>{const f=a.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*f[0]+.7152*f[1]+.0722*f[2];},hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const bg=m?[190,160,145].map((v,i)=>v*(1-m[4])+m[i+1]*m[4]):[190,160,145],q=t?(lum(hex(t.fill))+.05)/(lum(bg)+.05):0;ok(q>=4.5,'밝은 바닥 위에서도 대비 4.5 이상',+q.toFixed(2));
 ok(t&&t.x===p.x&&t.y<=p.y-30*z&&t.y>=p.y-75*z,'문 한가운데, 문고리 높이쯤',t&&[t.x-p.x,t.y-p.y]);}
// 엔진은 출구 층을 문보다 먼저 그린다 → 문이 있으면 문 그림 바로 뒤에 그려야 덮이지 않는다(기록기에는 strokeRect 가 없다)
{const c=mk(),d={id:'r74:d:door-2',x:5,y:6,r74Door:{id:'door-2'}},o={id:'r74:d:door-0',x:9,y:9,r74Door:{id:'door-0'}};c.room.props=[d,o];c.drawExits();ok(!c.log.length,'문 그림이 있으면 출구 층에는 그리지 않는다',c.log);c.drawProp(o);ok(c.log.length===1,'다른 문에는 글이 없다');c.log.length=0;c.drawProp(d);const k=c.log.map(l=>l.k);ok(k[0]==='door'&&k.includes('rect')&&k.at(-1)==='text','문, 판, 글 순서',k);ok(c.__STORYWORLD_DOOR_ORB_R3293__.inspect().stats.errors===0,'오류 없음');}
// 렌더러는 ground·exits·objective 종류에 시야 어둠을 입혀 판이 사라진다(브라우저에서 다섯 가지로 비교함)
{const c=mk(),own=[];c.ctx.scope=(o,f)=>{own.push(o);return f();};c.room.props=[{id:'x',x:5,y:6,r74Door:{id:'door-2'}}];c.drawProp(c.room.props[0]);ok(own.length===1&&!['ground','exits','objective'].includes(own[0].kind)&&c.log.at(-1).k==='text','시야 어둠을 입는 종류로 그리지 않는다',own);}
{const c=mk();c.player.y=12;c.drawExits();ok(!c.log.length,'멀면 판도 글도 없다');}
{const c=mk();c.room.props=[{x:5.8,y:8.4,path:'o',passivePointDropR64:true,pointDropIdR64:'a'}];c.tick(.016);c.claims.a=true;c.room.props=[];c.tick(.016);const kinds=c.effects.length;const seen=[];let age=0;
 for(let i=0;i<60&&c.effects.length;i++){c.log.length=0;for(const e of c.effects)c.drawEffect(e);seen.push({t:age,im:c.log.filter(l=>l.k==='img')});c.tick(.01);age+=.01;}
 const chest={x:c.project(5,8).x,y:c.project(5,8).y-33},mid=seen[25].im.filter(l=>l.op!=='lighter');ok(mid.length===3,'본체와 잔상 둘',mid.length);ok(mid.length>1&&mid[0].w<mid[1].w&&mid[1].w<mid.at(-1).w,'뒤로 갈수록 작다',mid.map(l=>l.w));
 const land=seen.filter(s=>s.t>=.37&&s.im.length&&s.im.every(l=>Math.hypot(l.x-chest.x,l.y-chest.y)<8)&&s.im.some(l=>l.op==='lighter'&&l.w>=40));ok(land.length>=6&&land.length<=11,'가슴에 닿은 뒤 0.08초쯤 빛 한 번',land.length);
 ok(land.length>2&&Math.max(...land.at(-1).im.map(l=>l.a))<Math.max(...land[0].im.map(l=>l.a)),'빛은 사그라든다');ok(age<=.55&&!c.effects.length,'모두 0.55초 안에 치워진다',[age,c.effects.length,kinds]);}
console.log(`\nR3293 심사 권고 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
