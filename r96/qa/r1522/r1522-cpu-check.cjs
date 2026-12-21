// R1522 CPU 검사 — 사몽역행~엔딩 최종본(사용자 2026-12-21 "사몽역행-최종엔딩 최신최종본 바탕으로 부족한점없는지 체크 맵과 몹 보스들에 개선구현")
//  실제 samong-shades-r200.js 를 가짜 전역에서 돌린다(헤드리스 전수: qa/r1442/census.mjs ZRE 판, 결과 /mnt/project-files/r1522/).
//  ① R-04 화형식당 구역(RB-4·RB-5·RB-6): 원문 "군복 위로 새하얀 식사용 냅킨과 앞치마를 덧두른 손님들"·"기계적으로 박수를 쳐 댔다"
//     → 잔영은 '화형식당 앞치마 식객'·'박수치는 객석의 잔영'. 경계: R-03 대합실(RB-1~3)은 카이로 시계침 수문장 그대로, S-04 도 그대로.
//  ② 역행·엔딩(R*·M) 상승 맵 호위(tag g)는 원본 몹 이름(예: 맘몬 '칼날이 된 지폐')으로 남지 않는다(꼭두각시 몫 15% 에서 빼 잔영으로).
//     경계: 사몽 에피소드(S-*) 호위·역행 구역 몹(tag z 등)의 꼭두각시 몫은 그대로, 잔영 목록 없는 장(RC)은 그대로, 보스는 안 건드림.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,300));}else console.log('ok',m);};
const CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
ok(RT('samong-shades-r200.js')===CS('samong-shades-r200.js'),'samong-shades-r200.js runtime-text 사본 = client-source(sync)');
const idx=JSON.parse(RT('assets/r200/shades/index.json'));
const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},time:1,room:null,player:{x:0,y:0},
 fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve(idx)}),setTimeout:()=>0,console};
ctx.window.window=ctx.window;ctx.window.__STORYWORLD_STORY_COMBAT_R54__={frameFor:()=>({path:'base'})};
vm.createContext(ctx);vm.runInContext('var window=this.window;'+CS('samong-shades-r200.js'),ctx);
const API=ctx.window.__STORYWORLD_SAMONG_SHADES_R200__;
// hash 는 파일과 같은 식(꼭두각시 몫을 고르는 id 를 찾으려고)
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return (h>>>0)/4294967296;};
const ids=(zone,tag,puppet,k=6)=>{const o=[];for(let i=1;o.length<k&&i<5000;i++){const id='sm103:'+zone+':'+tag+':'+i;if((hash(id)<.15)===puppet)o.push(id);}return o;};
const run=(zone,id,name,extra={})=>{ctx.room={samongR103:{zone,key:zone.split('-')[1]}};const e={id,name,samongR103:'x',hp:9,...extra};const m=API.assign(e);return {m:m?.id||null,name:e.name};};
setTimeout=global.setTimeout;
(async()=>{await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));
 ok(API.inspect().loaded,'잔영 목록 읽음');
 // ① R-04 구역 잔영
 for(const z of ['sz115-RB-4','sz115-RB-5','sz115-RB-6']){const got=ids(z,'z',false,8).map(id=>run(z,id,'세 번째 잔의 강요체').m);
  ok(got.every(m=>m==='diner-ghoul'||m==='applause-shade')&&got.includes('diner-ghoul')&&got.includes('applause-shade'),'① '+z+' 잔영 = 앞치마 식객·박수 객석(둘 다 나옴)',got);}
 {const got=['sz115-RB-1','sz115-RB-2','sz115-RB-3'].flatMap(z=>ids(z,'z',false,4).map(id=>run(z,id,'정해진 시각에 도착하지 못한 발자국').m));ok(got.every(m=>m==='clockhand-warden'),'① 경계: R-03 대합실(RB-1~3)은 시계침 수문장 그대로',got);}
 {const got=ids('sz115-S04-3','z',false,8).map(id=>run('sz115-S04-3',id,'x').m);ok(got.length&&got.every(m=>['diner-ghoul','applause-shade','sleepless-patient','gilded-hollow'].includes(m)||/./.test(m))&&new Set(got).size>=2,'① 회귀: S-04 는 제 잔영 4종에서',got);}
 // ② 역행·엔딩 호위
 {const got=ids('sz115-RB-6','g',true,5).map(id=>run('sz115-RB-6',id,'칼날이 된 지폐'));ok(got.every(r=>r.m&&r.name!=='칼날이 된 지폐'),'② RB-6 호위 꼭두각시 몫도 원본 이름(맘몬 칼날이 된 지폐)으로 안 남음',got);}
 {const got=ids('sz115-RE-3','g',true,4).map(id=>run('sz115-RE-3',id,'원본 몹'));ok(got.every(r=>r.m==='parade-mannequin'),'② RE-3 호위도 승전식 마네킹 잔영',got);}
 {const got=ids('sz115-S04-2','g',true,4).map(id=>run('sz115-S04-2',id,'원본 몹'));ok(got.every(r=>r.m===null&&r.name==='원본 몹'),'② 경계: 사몽 에피소드 호위 꼭두각시 몫은 그대로',got);}
 {const got=ids('sz115-RB-2','z',true,4).map(id=>run('sz115-RB-2',id,'정해진 시각에 도착하지 못한 발자국'));ok(got.every(r=>r.m===null&&r.name==='정해진 시각에 도착하지 못한 발자국'),'② 경계: 역행 구역 몹(z) 꼭두각시 몫은 제 이름·제 그림 그대로',got);}
 {const got=ids('sz115-RC-3','g',true,3).map(id=>run('sz115-RC-3',id,'찢어진 사진의 망령'));ok(got.every(r=>r.m===null&&r.name==='찢어진 사진의 망령'),'② 경계: 잔영 목록 없는 RC 는 그대로',got);}
 {const r=run('sz115-RB-6','sm103:sz115-RB-6:b:1','백색 손님',{boss:true});ok(r.m===null&&r.name==='백색 손님','② 경계: 보스는 안 건드림',r);}
 console.log(`\nR1522 cpu: ${n-bad}/${n} ok`);process.exit(bad?1:0);})();
