// 시간수문장 무리(순서표 101~148)의 공용 검사. 한 라운드가 여러 몹을 담으므로 차례로 돌리고, 다른 새 몹들의 회귀(lib 의 siblings)는 라운드마다 첫 몹에서 한 번만 한다.
//  L = [{n:'01', H:[lo,hi], extra(k)}…]. trail 은 자락이 뒤로 날리는 깊이(원화가 곧게 선 뿌리 송곳·문짝이면 낮춘다). 모두 다리 없이 떠 있고, 자락이 뒤로 날리며, 공격은 .50 에 온몸으로 내지른다.
const {spawnSync}=require('child_process'),path=require('path');
module.exports=(round,file,art0,zone,L)=>{const only=process.argv[2];
 if(only){const m=L.find(q=>q.n===only),nn=Number(m.n);require('./lib.cjs')({round:round+' 시간수문장 '+m.n,kind:'gate'+m.n,name:'시간수문장 '+m.n,zone,glb:`assets/${round.toLowerCase()}/${zone}-time-gatekeeper-${m.n}.glb`,art:`assets/r1395/${art0+nn}-${zone}-time-gatekeeper-${m.n}/`,others:['시간수문장 '+String(nn===48?1:nn+1).padStart(2,'0'),'상위수문장 49','대수문장 01'],eye:[8,18],turn:m.turn??28,H:m.H,float:m.float??.02,skipSiblings:m!==L[0],tri:[8000,30000]},
  require('./flo.cjs')({up:.02,reach:m.reach??.4,quick:m.quick??.3,lie:1.1},k=>{const {ok,rest,mm}=k;
   const y=(a,b)=>rest.filter(p=>p[1]>a&&p[1]<b),avg=(P,i)=>P.reduce((s,p)=>s+p[i],0)/P.length;ok(avg(y(.2,.6),2)<avg(y(1.1,1.3),2)-(m.trail??.12),'자락이 뒤로 날림 '+(avg(y(.2,.6),2)-avg(y(1.1,1.3),2)).toFixed(2));
   ok(y(.75,1.05).length>300,'다리 대신 자락 '+y(.75,1.05).length);return m.extra&&m.extra({...k,at:(f)=>rest.filter(f)});}));return;}
 for(const m of L){const r=spawnSync(process.execPath,[file,m.n],{encoding:'utf8'});process.stdout.write(r.stdout);if(r.status){process.stderr.write(r.stderr);process.exit(1);}}
 console.log(round+' cpu-check PASS '+L.length+'종');
};
