// R3560 진짜 브라우저·진짜 시계: 옛 굽기와 새 조각 굽기의 픽셀이 같은지, 한 번에 붙잡는 시간. BASE=(정적 서버) OLD=옛 roster 주소 NEW=새 판 주소
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const B=process.env.BASE||'http://127.0.0.1:4483',b=await chromium.launch(),p=await b.newPage();
async function run(js,site){await p.goto(B+'/blank.html');return p.evaluate(async({js,site})=>{
 const T=[],st=window.setTimeout.bind(window);window.setTimeout=(f,ms)=>st(()=>{const t=performance.now();f();T.push(performance.now()-t);},ms);
 const add=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.append(s);});
 const im={};window.imageCache=new Map();window.room={id:'dist00'};window.readyImage=q=>imageCache.get(q)||(im[q]?{image:im[q],ready:true}:null);
 for(const f of ['mob-dir-art-r1377-data','mob-2d-r1392-data','mob-2d-r1395-data','mob-2d-r1452-data','mob-2d-r1454-data','mob-2d-r1480-data','samong-art-r1394-data','samong-art-r1837-data'])await add(site+f+'.js');await add(js);const A=__STORYWORLD_MOB_ROSTER_R2291__,out={};
 for(const n of ['검은 뿌리 포획체','면도날 종이 아이','흑백 잔상의 투사']){const e={name:n};const q=A.drop[n],D=A.artOf(q.as);
  for(const k in D.sheets){const u=D.sheets[k].path;if(im[u])continue;const i=new Image();i.src=site+u.replace(/^\.?\//,'');await i.decode();im[u]=i;}
  A.see(e);for(let i=0;i<400&&A.inspect().waiting;i++)await new Promise(r=>st(r,20));
  for(const k in D.sheets){const t=performance.now(),v=A.tinted(D.sheets[k].path,q.tint),c=document.createElement('canvas');c.width=v.image.width;c.height=v.image.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v.image,0,0);const d=g.getImageData(0,0,c.width,c.height).data;
   const h=await crypto.subtle.digest('SHA-256',d);out[n+k]={hash:[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join(''),size:[c.width,c.height]};}}
 T.sort((a,b)=>a-b);return{out,runs:T.length,max:T.at(-1),p95:T[Math.floor(T.length*.95)],ahead:A.inspect().ahead,err:A.inspect().lastError};},{js,site});}
const site=(process.env.SITE||B+'/t/'),o=await run(process.env.OLD||B+'/roster-old.js',site),n=await run(process.env.NEW||site+'mob-roster-r2291.js',site),K=Object.keys(o.out),bad=K.filter(k=>o.out[k].hash!==n.out[k]?.hash);
console.log('시트',K.length,'픽셀이 다른 시트',bad.length,bad.slice(0,4),'| 새 판 미리 구운 수',n.ahead,'나눈 횟수',n.runs,'한 번 최대 ms',n.max,'95%',n.p95,'오류',n.err,'크기',JSON.stringify(K.slice(0,3).map(k=>o.out[k].size)));await b.close();process.exit(K.length&&!bad.length?0:1);
