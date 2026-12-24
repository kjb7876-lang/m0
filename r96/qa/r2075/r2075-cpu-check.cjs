'use strict';
// R2075 심사 권고 다섯 가지: 이름 카드 동안 알림 미루기, 불러오는 그림 위쪽, 명조, 휴대폰 단추, 서사 창 밑 안내. 소스와 묶음 연결을 본다(화면은 r2075-browser.mjs).
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m);};
const hud=rd('client-source/first-hud-r2069.js'),face=rd('client-source/first-face-r2066.js'),step=rd('client-source/first-step-r2074.js'),note=rd('client-source/story-note-r2068.js');
for(const[k,s]of Object.entries({hud,face,step,note}))ok((()=>{try{new Function(s);return true;}catch(e){return false;}})(),k+' 문법');
// ① 카드가 떠 있는 동안 알림 시간: 실제 식을 꺼내 돌린다
const m=/if\(g>clock&&toastUntil>clock\)toastUntil=([^;]+);clock=g;/.exec(hud);ok(!!m,'카드가 떠 있는 동안 알림 시간을 멈추는 줄이 있음');
if(m){const run=(until,from,to,dt)=>{let toastUntil=until,clock=from;for(let g=from+dt;g<=to+1e-9;g+=dt){if(g>clock&&toastUntil>clock)toastUntil=eval(m[1]);clock=g;}return toastUntil-to;};
 ok(run(12.5,10,13,.05)>=2.3,'2.5초짜리 알림이 3초 카드 뒤에도 2.3초 넘게 남음');ok(run(16,10,13,.05)>=5.9,'6초짜리 알림은 6초 그대로');ok(run(10,10,13,.05)<=0,'이미 끝난 알림은 되살아나지 않음');ok(run(10.2,10,13,1)>=2.3,'장면이 1초씩 끊겨도 남음');}
ok(/x2069name #toast','opacity:0!important/.test(hud)&&/if\(!show\)flag\(D\.body,'x2069name',false\)/.test(hud),'카드가 떠 있으면 알림을 가리고, 새 카드가 이어지면 계속 가림');
ok(/background-position:50% 0;/.test(face)&&/transform-origin:58% 0;/.test(face)&&!/x2066near\{from\{transform:scale\(1\.34/.test(face),'불러오는 그림은 맨 위를 붙박아 둠');
ok(/LABEL=/.test(step)&&/finally\{this\.font=f;\}/.test(step),'문 이름표 글꼴을 쓰고 나서 되돌림');
const L=new RegExp(/LABEL=\/(.+?)\/,FONT/.exec(step)[1]);ok(['이전 시작점 · 거점','다음 기억 · 거미동굴','C · 이동','탭 · 이동'].every(s=>L.test(s))&&!['이동 · 공격','환도 · Lv.1','EGO×1'].some(s=>L.test(s)),'문 이름표와 누르기 글에만 닿음');
ok(/#modal\.r255:not\(\.hidden\) #panel\.r255-doc/.test(note),'닫힌 창은 안내 줄을 가리지 않음');
// 처음 막았을 때의 한마디: 설명이 붙으면 읽을 만큼 머물고, 다음 공격의 '지금' 은 가리지 않는다
{const d=rd('client-source/first-duel-r2071.js'),RULE=eval('('+/RULE=Object\.freeze\((\{.+?\})\)/.exec(d)[1]+')'),run={now:false},performance={now:()=>1000};let pr=null,said=null;try{const src=/function praise\(b,s\)\{[^\n]+\}/.exec(d)[0],on=/function saying\(n\)\{[^\n]+\}/.exec(d)?.[0]||'function saying(n){return run.praise&&n<run.until?run.praise:null;}';({praise:pr,saying:said}=eval('(()=>{'+src+on+'return {praise,saying};})()'));}catch(e){}
 pr('막았다','조금 더 늦게 누르면 받아칩니다');ok(!!said(1000+2400)&&!said(1000+3200),'막았다 + 설명은 2.4초 넘게, 3.2초 안');run.now=true;ok(!!said(1000+900)&&!said(1000+1300),'다음 공격이 오면 1.3초 안에 지금 안내로 비켜 줌');run.now=false;pr('비켰다');ok(!!said(1000+900)&&!said(1000+1000),'설명 없는 한마디는 그대로 1초쯤');}
ok(['client-source/first-hud-r2069.js','client-source/first-face-r2066.js','client-source/first-step-r2074.js','client-source/first-duel-r2071.js','client-source/story-note-r2068.js'].every(f=>rd('runtime-manifest.json').includes(require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,f))).digest('hex'))),'묶음 목록의 해시가 지금 파일과 같음');
console.log(`R2075 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
