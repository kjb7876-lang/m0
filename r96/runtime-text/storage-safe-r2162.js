/* R2162 저장이 막힌 브라우저에서도 게임이 켜지게.
 *  사이트 데이터(쿠키)를 막아 둔 브라우저나 다른 사이트 안에 끼워 넣은 창에서는 window.localStorage 를 읽는 것만으로 오류가 난다.
 *  예전에는 그 오류가 첫 자료 읽기를 끊어 "ZIP 을 압축 해제하세요" 안내만 나오고 게임이 시작되지 않았다.
 *  손을 댈 수 없거나, 비어 있으면서 한 글자도 쓸 수 없는 저장소만 이 창의 기억으로 바꾼다. 꽉 찬 저장소는 옛 저장을 읽어야 하므로 두고
 *  (자동 저장 실패 안내는 save-guard-r1248), 평소 브라우저에서는 아무것도 바꾸지 않는다.
 *  asset-route-r1308 바로 뒤, 저장 어댑터(hospital-b1-test-storage)보다 먼저 실린다. */
(()=>{'use strict';
 if(typeof window==='undefined'||window.__STORYWORLD_STORAGE_SAFE_R2162__)return;
 const AGAIN=600000,made=[];let told=-Infinity;/* 닫으면 사라진다는 안내는 10분에 한 번 */
 const now=()=>{try{return performance.now();}catch(_){return Date.now();}};
 function tell(){if(typeof window.toast!=='function'||now()-told<AGAIN)return;told=now();
  try{window.toast('이 브라우저가 저장을 막고 있어 창을 닫으면 진행이 사라집니다. 메뉴의 ‘세이브 파일 내보내기’로 보관하세요.',7);}catch(_){}}
 function memory(){const m=new Map();return Object.freeze({get length(){return m.size;},key:i=>[...m.keys()][i]??null,
  getItem:k=>{k=String(k);return m.has(k)?m.get(k):null;},setItem:(k,v)=>{k=String(k);m.set(k,String(v));if(/\.slot-r73\.\d$/.test(k))tell();},
  removeItem:k=>{m.delete(String(k));},clear:()=>m.clear()});}
 function usable(name){let s;try{s=window[name];if(!s)return false;s.getItem('storyworld.r2162');}catch(_){return false;}
  try{s.setItem('storyworld.r2162','1');s.removeItem('storyworld.r2162');return true;}catch(_){try{return s.length>0;}catch(_2){return false;}}}
 for(const name of ['localStorage','sessionStorage'])if(!usable(name))try{Object.defineProperty(window,name,{configurable:true,enumerable:true,value:memory()});made.push(name);}catch(_){}
 window.__STORYWORLD_STORAGE_SAFE_R2162__=Object.freeze({revision:'R2162',made:Object.freeze(made)});
})();
