// R2167 벽 모서리 곁에 서면 영웅·적의 '뒤쪽' 벽까지 투시로 지워져 검은 톱니 구멍이 보이던 것 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  투시 셰이더의 판정 함수(r89Behind)를 그대로 떼어 돌린다. 앞면이 배우보다 뒤에 있는 벽은 배우를 가릴 수 없으니 지우지 않는다.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),src=fs.readFileSync(path.join(R,'client-source','world-retro-r89.js'),'utf8'),out=[];
const ok=(n,p,d)=>{out.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const run=fs.readFileSync(path.join(R,'runtime-text','world-retro-r89.js')),man=JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.find(f=>f.path==='world-retro-r89.js');
ok('배포 사본·목록 해시가 원본과 같다',run.toString('utf8')===src&&man?.sha256===crypto.createHash('sha256').update(run).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r2167/r2167-cpu-check.cjs'));
const fn=/bool r89Behind\(vec3 n,vec3 p,vec4 f\)\{([^}]*)\}/.exec(src),dither=/const DITHER=`([\s\S]*?)`;/.exec(src)[1];
ok('뒤쪽 벽 판정 함수가 있다',!!fn);
ok('투시가 그 판정을 쓴다(영웅은 옆면이면 언제나, 윗면이면 지운 자리에 바닥이 없을 때만)',/if\(r89Behind\(r89WorldNormal,r89WorldPos,f\)&&\(i>0\|\|r89WorldNormal\.y<\.5\|\|!r89OnFloor\(r89g\)\)\)continue;/.test(dither));
const packed=/r89Focus\.value\[i\]\.set\(f\.x\*scale,bufH-f\.y\*scale,f\.depth,([^)]*)\)/.exec(src);ok('배우 자리(x-y)를 셰이더에 넘긴다',packed&&packed[1]==='f.side',packed&&packed[1]);
ok('영웅과 적 모두 자리를 담는다',(src.match(/side:e\.x-e\.y/g)||[]).length===2);
if(fn){const js=fn[1].replace(/\bfloat\b/g,'let'),B=new Function('n','p','f',js),at=(x,y)=>({z:(x+y)/2,w:x-y}),Z={x:0,y:0,z:1},X={x:1,y:0,z:0},T={x:0,y:1,z:0},P=(x,h,z)=>({x,y:h,z});
 // 실제로 구멍이 난 자리: murder04 (79.5,46.2) 뒤쪽 벽 앞면 y=46.12, (7.85,6.4) 옆 모서리에서 시작하는 벽 앞면 y=6.12
 ok('뒤쪽 벽 앞면은 지우지 않는다',B(Z,P(80.3,1,46.12),at(79.5,46.2)));
 ok('모서리 옆에서 시작하는 벽도 지우지 않는다',B(Z,P(9.2,1,6.12),at(7.85,6.4)));
 ok('옆(-x)쪽 벽 앞면도 같다',B(X,P(6.12,1,9.2),at(6.4,7.85)));
 ok('경계: 벽에 붙어 몸 중심이 벽 두께 안으로 들어가도 그대로',B(Z,P(80.3,1,46.12),at(79.5,46.05)));
 ok('벽 윗면도 배우보다 뒤면 남긴다',B(T,P(9.2,2.85,6),at(7.85,6.4))&&B(T,P(6,2.85,9.2),at(6.4,7.85)));
 ok('회귀: 카메라 쪽 벽의 앞면은 계속 비쳐 보인다',!B(Z,P(8,1,8.12),at(7.5,7.5))&&!B(X,P(8.12,1,8),at(7.5,7.5)));
 ok('회귀: 카메라 쪽 옆벽(x 가 큰 벽)은 배우보다 뒤로 뻗은 곳도 비쳐 보인다',!B(X,P(8.12,1,6.5),at(7.5,7.5)));
 ok('회귀: 앞 모서리의 윗면은 계속 비쳐 보인다',!B(T,P(8.5,2.85,8.5),at(7.5,7.5)));
 // 몸 한가운데를 가리는 점(시선 위: x·y 가 함께 커짐)은 어떤 면이든 남기지 않는다
 let hid=0;for(let s=.2;s<4;s+=.1)for(const n of[X,Z,T])if(B(n,P(7.5+s,1,7.5+s),at(7.5,7.5)))hid++;ok('몸 한가운데 앞의 벽은 언제나 지운다',hid===0,hid);
}
const bad=out.filter(x=>!x).length;console.log(`${out.length-bad}/${out.length}`);process.exit(bad?1:0);
