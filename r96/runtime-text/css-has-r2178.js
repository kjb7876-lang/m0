/* R2178 렉: 화면 전체에 걸린 CSS ':has()' 를 표식으로 바꾼다.
 * 원인: 'body:has(…) …' 규칙이 하나라도 있으면 브라우저는 화면 글씨·막대가 바뀔 때마다 '몸통 전체'의 모양을 다시 계산한다.
 *  싸우는 동안 요소 1,091개를 한 장면에 네 번 넘게 다시 계산해 약 11ms 를 썼다(헤드리스 dist06).
 * 방법: 그 규칙의 ':has(조건)' 을 ':is([data-has-r2178~="번호"],조건)' 으로 바꾸고, 조건이 맞는지는 여기서 보아 body(html)에 번호를 적는다.
 *  :is() 의 무게는 안에 든 것 중 가장 무거운 것이라 규칙의 우선순위는 그대로다. 조건 자체는 body 에 맞을 수 없어 무게만 보탠다.
 *  번호는 바뀐 바로 뒤(같은 장면을 그리기 전)에 적으므로 화면에 보이는 결과는 같다.
 * body·html 이 아닌 자리의 :has() 는 그 자리 안만 다시 계산하므로 그대로 둔다. 다른 파일의 CSS 글은 고치지 않는다.
 * 끄기: localStorage storyworld.r2178.has = off (다시 불러온 뒤) */
(()=>{
 'use strict';if(window.__STORYWORLD_CSS_HAS_R2178__)return;
 const REV='R2178-css-has-1',ATTR='data-has-r2178';let off=false;try{off=localStorage.getItem('storyworld.r2178.has')==='off';}catch(_){}
 const stats={rules:0,checks:0,writes:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e);};
 // 괄호 짝: i 는 '(' 자리, 돌려주는 값은 맞는 ')' 자리(없으면 -1). 따옴표와 대괄호 안의 괄호는 세지 않는다.
 function closing(s,i){let d=0,q='';for(;i<s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q='';continue;}if(c==='"'||c==="'"){q=c;continue;}if(c==='(')d++;else if(c===')'&&--d===0)return i;}return -1;}
 // ':has(' 앞의 겹선택자가 body·html·:root 인가. ':is(' 처럼 묶는 괄호 안에서 시작했으면 그 묶음의 바깥 겹선택자를 본다.
 function anchor(s,i){let d=0,j=i-1;for(;j>=0;j--){const c=s[j];if(c===')')d++;else if(c==='('){if(d)d--;else{const f=/:(is|where)$/.exec(s.slice(0,j));if(!f)return null;j-=f[0].length;}}else if(!d&&/[\s>+~,]/.test(c)){let k=j;while(k>=0&&/\s/.test(s[k]))k--;if(c===','||s[k]===','||s[k]==='('){/* 묶음 안의 다음 항목 → 묶음 시작으로 */let e=0,m=k;for(;m>=0;m--){if(s[m]===')')e++;else if(s[m]==='('){if(!e)break;e--;}}if(m<0)break;j=m+1;continue;}break;}}
  const t=/^(body|html|:root)(?![\w-])/i.exec(s.slice(j+1).trimStart());return t?(t[1].toLowerCase()==='body'?'body':'html'):null;}
 const conds=[];/* {id, on:'body'|'html', arg} */
 function condition(on,arg){let c=conds.find(x=>x.on===on&&x.arg===arg);if(!c){c={id:String(conds.length+1),on,arg};conds.push(c);}return c;}
 function rewrite(sel){let out='',i=0,hit=false;for(;;){const k=sel.indexOf(':has(',i);if(k<0)break;const e=closing(sel,k+4);if(e<0)return null;const arg=sel.slice(k+5,e).trim(),on=/^[>+~]/.test(arg)||/:has\(/.test(arg)?null:anchor(sel,k);
   if(on){out+=sel.slice(i,k)+':is(['+ATTR+'~="'+condition(on,arg).id+'"],'+arg+')';hit=true;}else out+=sel.slice(i,e+1);i=e+1;}
  return hit?out+sel.slice(i):null;}
 function walk(rules){for(const r of rules){if(typeof r.selectorText==='string'&&r.selectorText.includes(':has(')){try{const t=rewrite(r.selectorText);if(t){r.selectorText=t;if(r.selectorText.includes(ATTR))stats.rules++;}}catch(e){fail(e);}}
   if(r.cssRules?.length)walk(r.cssRules);}}
 function sheet(s){let rules;try{rules=s?.cssRules;}catch(_){return;}/* 다른 주소의 CSS 는 읽을 수 없다 */if(rules)walk(rules);}
 const scan=()=>{for(const s of document.styleSheets)sheet(s);};
 function check(){if(!conds.length)return;stats.checks++;for(const on of ['body','html']){const el=on==='body'?document.body:document.documentElement;if(!el)continue;let v='';
   for(const c of conds)if(c.on===on){let m=false;try{m=!!el.querySelector(c.arg);}catch(e){fail(e);}if(m)v+=(v?' ':'')+c.id;}
   if((el.getAttribute(ATTR)||'')!==v){stats.writes++;if(v)el.setAttribute(ATTR,v);else el.removeAttribute(ATTR);}}}
 const isStyle=n=>n&&(n.nodeName==='STYLE'||n.nodeName==='LINK');
 // 조건이 볼 수 있는 것: 요소가 생기고 사라짐, class·id 와 조건에 적힌 [속성]
 let ob=null,seen='';
 function filter(){const a=new Set(['class','id']);for(const c of conds)for(const m of c.arg.matchAll(/\[\s*([\w-]+)/g))a.add(m[1]);return [...a];}
 function watch(){const f=filter(),k=f.join();if(k===seen)return;seen=k;ob.disconnect();ob.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:f});}
 function changed(list){try{let css=false;for(const r of list)if(r.type==='childList'){if(isStyle(r.target))css=true;for(const n of r.addedNodes)if(isStyle(n)){css=true;if(n.nodeName==='LINK')n.addEventListener('load',()=>{scan();check();watch();},{once:true});}}
   if(css){scan();watch();}check();}catch(e){fail(e);}}
 function start(){if(off||typeof MutationObserver!=='function'||!document.documentElement||!document.styleSheets)return;ob=new MutationObserver(changed);scan();check();watch();}
 try{start();}catch(e){fail(e);}
 window.__STORYWORLD_CSS_HAS_R2178__=Object.freeze({revision:REV,ATTR,pure:Object.freeze({closing,anchor,rewrite}),check,inspect:()=>({revision:REV,off,conds:conds.map(c=>({...c})),...stats,lastError})});
})();
