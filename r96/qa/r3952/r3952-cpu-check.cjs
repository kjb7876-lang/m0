// R3952 붉은 하이힐 칼날은 붉게: 입체 모델의 겉칠을 바꿔 끼우는 길 CPU 검사(사용자 2026-12-30 "붉은하이힐이면 붉게나와야지").
//  색 자체는 ./r3952-paint-check.py 가 그림을 열어 잰다. 실제 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),CS=R+'/client-source/',RT=R+'/runtime-text/';
let pass=0,bad=0;const ok=(c,m,x='')=>{if(c){pass++;}else{bad++;console.log('FAIL',m,x);}};
const s=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8'),row=(s.match(/^\s*heelBlade:\{.*$/m)||[''])[0],paint=(row.match(/paint:'([^']+)'/)||[])[1];
ok(!!paint,'붉은 하이힐 칼날 줄에 겉칠이 있다',row);
ok(!!paint&&fs.existsSync(RT+paint),'겉칠 파일이 있다',paint);
ok(!!paint&&fs.statSync(RT+paint).size<=120000,'겉칠이 가볍다(12만 바이트 이하)');
ok(row.includes("glb:'assets/r2011/ep1b05-crimson-heel-blade.glb'"),'모델·동작은 그대로');
ok(fs.readFileSync(RT+'mob-3d-hf-r1410.js','utf8')===s,'사본 같음');
for(const f of ['runtime-inputs.json','runtime-manifest.json'])ok(!!paint&&fs.readFileSync(R+'/'+f,'utf8').includes(paint),f+' 에 겉칠이 있다');
// 바꿔 끼우는 함수를 그대로 돌린다
const src=(s.match(/\/\*r3952:start\*\/([\s\S]*?)\/\*r3952:end\*\//)||[])[1];ok(!!src,'바꿔 끼우는 함수');
(async()=>{if(src){
 const mk=load=>{const c={T:{TextureLoader:class{loadAsync(u){c.asked.push(u);return load(u);}}},asked:[],console,setTimeout,stats:{errors:0}};vm.createContext(c);vm.runInContext(src+';this.paintMap=paintMap;this.repaint=repaint;',c);return c;};
 const old=()=>({flipY:false,colorSpace:'srgb',wrapS:1,wrapT:2,magFilter:3,minFilter:4,anisotropy:5,image:{width:2048,height:1024},disposed:0,dispose(){this.disposed++;}}),scene=ms=>({traverse(f){f({isMesh:false});for(const material of ms)f({isMesh:true,material});}});
 {const c=mk(async()=>({flipY:true,colorSpace:'',image:{width:2048,height:1024}})),t=await c.paintMap('assets/x.webp'),o=old(),m={map:o};ok(c.asked[0]==='assets/x.webp','그 그림을 받는다');c.repaint(scene([m,m]),t);
  ok(m.map===t,'그림이 바뀐다');ok(t.flipY===false&&t.colorSpace==='srgb','위아래와 색 공간이 모델과 같다');ok(t.wrapS===1&&t.wrapT===2&&t.magFilter===3&&t.minFilter===4&&t.anisotropy===5,'이음·거르기가 같다');ok(t.needsUpdate===true,'올리도록 표시');ok(o.disposed===1,'안 쓰는 그림은 한 번만 놓는다',o.disposed);}
 {const c=mk(async()=>{throw Error('404');}),t=await c.paintMap('assets/x.webp'),o=old(),m={map:o};ok(t===null,'못 받으면 비어 있다');c.repaint(scene([m]),t);ok(m.map===o&&!o.disposed,'못 받으면 원래 그림으로 나온다');}
 {const c=mk(async()=>({}));c.T={};let t=1;try{t=await c.paintMap('assets/x.webp');}catch(_){t='던짐';}ok(t===null,'그림 읽는 도구가 없어도 모델 불러오기를 막지 않는다',t);}
 {const c=mk(async()=>({})),t=await c.paintMap(undefined);ok(t===null&&c.asked.length===0,'겉칠이 없는 몹은 아무것도 더 받지 않는다');const m={map:null},a=[{map:old()},{map:null}];c.repaint(scene([m,a]),{});ok(m.map===null,'그림 없는 재질은 건드리지 않는다');ok(a[0].map&&!a[0].map.image&&a[1].map===null,'재질이 여럿이어도 된다');}
}
ok(/repaint\(gltf\.scene,/.test(s)&&s.indexOf('repaint(gltf.scene,')<s.indexOf('const m=tone(src,id)'),'먹선·명암을 입히기 전에 바꾼다');
ok(/paintMap\(NEW3D\[id\]\?\.paint\)/.test(s),'겉칠은 줄이 적힌 표(NEW3D)에서 읽는다(KINDS 에는 파일과 이름만 옮겨진다)');
{const L=s.split('\n').filter(l=>/paint:'assets/.test(l)).map(l=>l.trim().split(':')[0]).sort();ok(L.join()==='adoptedEcho,emberDragon,heelBlade','겉칠은 색을 되살린 셋에만 있다(R3953 에서 둘 더함), 다른 몹의 색은 그대로',L.join());}
console.log(bad?`FAIL ${bad} / ${pass+bad}`:`PASS ${pass}`);process.exit(bad?1:0);})();
