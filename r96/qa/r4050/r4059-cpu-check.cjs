// R4059 센 등불 바로 밑의 영웅: 1408호 병원 보스전에서 환도의 옷이 희푸르게 뜨던 것(밝은 10% 경계 175~185, 갈색 기운이 사라짐). 셰이더 글을 그대로 뽑아 채널마다 돌린다.
//  화면 값은 헤드리스 촬영으로 따로 재고, 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..'),act=fs.readFileSync(path.join(R,'client-source/actor-light-r4050.js'),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}};
const i=act.indexOf('vec3 r4059Own('),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);},mix=(p,q,t)=>p+(q-p)*t,Y=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],warm=c=>(c[0]-c[2])/Math.max(...c);
ok(i>0,'제 빛깔을 지키는 셈을 찾음');if(i<0){console.log('R4059 cpu-check FAIL '+fail+'/'+n);process.exit(1);}
const head=act.slice(i,act.indexOf('{',i));ok(/vec3 o,vec3 c,float l,float self/.test(head),'받는 값 '+head);
const js=act.slice(act.indexOf('{',i)+1,act.indexOf('}',i)).replace(/\/\*[\s\S]*?\*\//g,'').replace(/dot\(c,vec3\([^)]*\)\)/g,'YC').replace(/dot\(o,vec3\([^)]*\)\)/g,'YO').replace(/\bfloat /g,'let ');ok(!/vec3|\$\{/.test(js),'채널 하나로 바꿈 '+js.slice(0,120));
const g=new Function('o','c','l','self','YC','YO','smoothstep','mix','max','min','clamp',js),own=(o,c,l,self=0)=>c.map((v,k)=>g(o[k],v,l,self,Y(c),Y(o),sm,mix,Math.max,Math.min,cl));
const CLOTH=[[.72,.67,.59],[.55,.48,.40],[.35,.29,.23]],LIGHT=[[.92,1.04,1.06],[.85,1.03,1.2],[1.1,.98,.85]],lit=(o,L,k)=>o.map((v,j)=>v*L[j]*k);
// ① 센 빛 밑: 갈색이 남는다. 밝은 천은 눌리고 어두운 천은 거의 그대로
for(const L of LIGHT)for(const o of CLOTH){const c=lit(o,L,1.18),r=own(o,c,1.3);ok(Math.abs(warm(r)-warm(o))<=Math.abs(warm(c)-warm(o))*.55+.004,'제 빛깔로 돌아옴 '+o+' '+warm(c).toFixed(3)+' → '+warm(r).toFixed(3)+' / '+warm(o).toFixed(3));ok(Math.abs(warm(r)-warm(o))>0,'방의 빛깔도 조금은 스밈');}
{const b=lit(CLOTH[0],LIGHT[0],1.18),r=own(CLOTH[0],b,1.3);ok(Y(r)<=.70&&Y(r)>=.60,'밝은 두건 '+Y(b).toFixed(3)+' → '+Y(r).toFixed(3));const d=lit(CLOTH[2],LIGHT[0],1.18);ok(Math.abs(Y(own(CLOTH[2],d,1.3))-Y(d))<=.01,'어두운 천은 그대로');}
// ② 경계: 밝기 차례가 안 뒤집힘, 이어짐, 까만 곳·하얀 곳
{let p=-1;for(let v=0;v<=1.4;v+=.02){const r=own([.6,.55,.48],[v*1.05,v,v*.9],1.4);ok(r.every(Number.isFinite)&&Y(r)>=p-1e-9,'밝을수록 밝음 '+v.toFixed(2));p=Y(r);}ok(own([0,0,0],[0,0,0],2).every(v=>v===0),'까만 곳');ok(Math.max(...own([1,1,1],[1.38,1.38,1.38],2))<=1,'하얀 곳도 넘치지 않음');}
{let p=null;for(let l=.4;l<=2;l+=.05){const y=Y(own(CLOTH[0],lit(CLOTH[0],LIGHT[0],1.18),l));if(p!==null)ok(y<=p+1e-9&&p-y<=.03,'자리의 빛이 세질수록 차차 '+l.toFixed(2));p=y;}}
// ③ 회귀: 빛이 세지 않은 자리와 몹은 심사를 지난 그림 그대로
for(const L of LIGHT)for(const o of CLOTH){const c=lit(o,L,1.1);for(const [l,s,m] of [[.5,0,'옅은 빛'],[.8,0,'보통 빛'],[0,0,'빛 없음'],[1.5,1,'몹']])ok(own(o,c,l,s).every((v,k)=>Math.abs(v-c[k])<1e-9),m+' 그대로');}
// ④ 쓰는 자리: 방의 빛을 다 얹은 뒤, 때린 순간의 빛보다 앞(타격 빛은 눌리지 않게)
{const a=act.indexOf('c=r4059Own('),b=act.indexOf('c=r4052Hit(c,n);c*=r4053Calm');ok(a>0&&b>a,'타격 빛보다 앞');ok(act.indexOf('r4053Sky(max(c.r,max(c.g,c.b)),h));',act.indexOf('float h=r4053K.w'))<a,'가장자리 빛 뒤');}
if(fail){console.log('R4059 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R4059 cpu-check OK '+n);
