// R1403 CPU 검사: 3D 몹 오버레이 11개에서 공격 준비·타격 중 피격 움찔이 공격 자세를 덮지 않는지(teleR1403) 확인.
// 각 소스에서 teleR1403 정의를 그대로 떼어 실행하고, 피격 분기 모두에 가드가 붙었는지 본다. 브라우저·GPU 없음.
'use strict';
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','..','client-source');
const files=['1312','1315','1316','1317','1322','1322c','1329','1330','1338','1343','1382'].map(n=>'mob-3d-r'+n+'.js');
const sh={windup:.5,active:.16,recovery:.3};
const cases=[
 [{state:'attack',attack:{elapsed:0,shape154:sh}},true,'준비 시작'],
 [{state:'attack',attack:{elapsed:.49,shape154:sh}},true,'준비 끝'],
 [{state:'attack',attack:{elapsed:.6,shape154:sh}},true,'타격'],
 [{state:'attack',attack:{elapsed:.7,shape154:sh}},false,'회수'],
 [{state:'attack',attack:{elapsed:.8,castWindup150:.9,shape154:sh}},true,'시전 준비(castWindup150)'],
 [{state:'attack',attack:{elapsed:.1},combatProfile:{attackShape:sh}},true,'combatProfile 모양'],
 [{state:'attack',rangedWindup:.2},true,'원거리 준비'],
 [{state:'idle',attack:{elapsed:.1,shape154:sh}},false,'공격 상태 아님'],
 [{state:'attack',attack:{elapsed:.1,storyWorldPose5:true}},false,'가짜 공격 자세'],
 [{state:'attack',attack:null},false,'공격 없음'],
 [null,false,'몹 없음']];
let bad=0;
for(const f of files){const src=fs.readFileSync(path.join(dir,f),'utf8');
 const m=src.match(/const teleR1403=(e=>\{.*?\}catch\(_\)\{return false;\}\});/);
 if(!m){console.log('FAIL',f,'teleR1403 정의 없음');bad++;continue;}
 const fn=eval('('+m[1]+')');
 for(const [e,want,name] of cases){const got=fn(e);if(got!==want){console.log('FAIL',f,name,'got',got);bad++;}}
 const hits=src.match(/return 'hit';/g)||[],guarded=src.match(/&&!teleR1403\(e\)\)return 'hit';/g)||[];
 if(!hits.length||hits.length!==guarded.length){console.log('FAIL',f,'피격 분기',hits.length,'가드',guarded.length);bad++;}
}
console.log(bad?'R1403 FAIL '+bad:'R1403 OK '+files.length+' files × '+cases.length+' cases');
process.exit(bad?1:0);
