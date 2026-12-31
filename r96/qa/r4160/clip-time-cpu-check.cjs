// R4165: 게임이 담은 동작이 모델 파일에 적힌 때와 같은 때에 같은 자세인지 본다(Node, GPU 없음).
//  용량을 줄이며 겹치는 키를 뺀 모델은 키 사이가 고르지 않은데, 받는 쪽이 고른 줄로 여겨 동작이 최대 .3초 앞뒤로 밀렸다(교만 제72문·흑마법사의 시체경호체, 문지기 새 판).
//  node clip-time-cpu-check.cjs     ONLY=rootkeeper (골라 보기)
'use strict';
const fs=require('fs'),path=require('path'),{stage,modules,SITE,RT,SRC,KINDS}=require('../r1590/stage.cjs');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},WHO={rootkeeper:['뿌리의 문지기','dist00'],gate72:['교만의 잔향 · 제72문','ep1b01'],corpseBodyguard:['흑마법사의 시체경호체','ep1b08'],balrog:['발록 · 지옥의 문지기','dist06'],lucifer:['루시퍼 · 가면 벗은 초천사','ep1a11']},IDS=(process.env.ONLY||Object.keys(WHO).join()).split(',');
const TXT=[SRC,...KINDS].filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n'),file=k=>TXT.match(new RegExp('\\b'+k+":\\{name:[\\s\\S]*?glb:'([^']+)'"))[1];
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules();
 for(const kid of IDS){const S=await stage({kid,room:{id:WHO[kid][1],layer:'STORY',enemies:[]},storage:ON}),e=S.boss({name:WHO[kid][0]});
  if(!e||!await S.ready(e)){ok(false,`${kid}: 모델을 받음`);continue;}
  const A=S.live().A,glb=[RT,SITE].map(r=>path.join(r,file(kid))).find(f=>fs.existsSync(f)),b=fs.readFileSync(glb),l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);
  const g=await new Promise((r,j)=>l.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j));
  let worst=0,at='',seen=0,uneven=0;const q=new T.Quaternion(),p=new T.Quaternion();
  for(const c of g.animations){const C=A.clips[c.name];if(!C)continue;for(const k of c.tracks){if(!/quaternion$/.test(k.name)||k.times.length<3)continue;const id=k.name.slice(0,k.name.lastIndexOf('.')),t9=C.tr.find(x=>x.q&&x.n===id);if(!t9)continue;const F=k.createInterpolant(),N=t9.v.length/4;seen++;
    for(let i=1;i<k.times.length;i++)if(Math.abs(k.times[i]-i*c.duration/(k.times.length-1))>.0025){uneven++;break;}
    for(let i=0;i<N;i++){const t=i/(N-1)*c.duration;/* 그림이 바뀌는 순간은 한 칸 사이에 자세가 뛰므로 뺀다 */if((C.m.at9||[]).some(x=>Math.abs(x-t)<.04))continue;q.fromArray(F.evaluate(t)).normalize();p.fromArray(t9.v,i*4).normalize();const d=p.angleTo(q)*57.3;if(d>worst){worst=d;at=`${c.name} ${id} ${t.toFixed(2)}초`;}}}}
  ok(seen>50&&worst<2.5,`${kid}: 파일에 적힌 때의 자세와 같음(가장 큰 차이, 도)`,[+worst.toFixed(2),at,`줄 ${seen}, 고르지 않은 줄 ${uneven}`]);
 }
 console.log(`R4165 동작의 때: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);})();
