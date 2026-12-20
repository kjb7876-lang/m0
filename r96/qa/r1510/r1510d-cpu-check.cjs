// R1510d CPU 검사: 완전 3D 탑 장면을 치울 때(disposeTree) 뼈대 텍스처(Skeleton.boneTexture)까지 놓는지.
// 원인: 드나들 때마다 영웅·보스 스킨 메시의 뼈 텍스처(8×8·16×16 DataTexture)가 GPU 에 남아 2개씩 쌓임(헤드리스 측정 14회 50→74).
const fs=require('fs'),path=require('path'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'../../client-source/tower-full3d-r1487.js'),'utf8');
const m=src.match(/function disposeTree\(o\)\{[\s\S]*?\n/);assert(m,'disposeTree 찾기');
const disposeTree=new Function(m[0]+';return disposeTree;')();
let n=0;const ok=(c,msg)=>{assert(c,msg);n++;};
function mk(){const log=[];const tex={isTexture:true,dispose(){log.push('tex');}};
 const skel={boneTexture:{dispose(){log.push('bone');}},dispose(){if(this.boneTexture){this.boneTexture.dispose();this.boneTexture=null;}}};
 const skinned={isSkinnedMesh:true,isMesh:true,skeleton:skel,geometry:{dispose(){log.push('geo');}},material:{map:tex,dispose(){log.push('mat');}},userData:{}};
 const shared={isSkinnedMesh:true,isMesh:true,skeleton:{boneTexture:{dispose(){log.push('bone-shared');}},dispose(){this.boneTexture.dispose();this.boneTexture=null;}},geometry:{dispose(){log.push('geo2');}},material:{dispose(){log.push('mat2');}},userData:{r87Shared:true}};
 const plain={isMesh:true,geometry:{dispose(){log.push('geo3');}},material:[{dispose(){log.push('mat3');}}],userData:{}};
 const root={children:[skinned,shared,plain],traverse(f){f(this);for(const c of this.children)f(c);}};return {root,log,skel};}
{const {root,log,skel}=mk();disposeTree(root);
 ok(log.includes('bone')&&skel.boneTexture===null,'스킨 메시 뼈 텍스처 놓음 '+log.join(','));
 ok(log.includes('bone-shared'),'공유 재질(r87Shared) 메시도 뼈 텍스처는 놓음(뼈대는 복제마다 새것, three 가 다음 그릴 때 다시 만듦) '+log.join(','));
 ok(!log.includes('mat2'),'공유 재질은 그대로 둠');
 ok(log.includes('geo')&&log.includes('mat')&&log.includes('tex')&&log.includes('geo3')&&log.includes('mat3'),'기존 정리(지오메트리·재질·텍스처) 유지');}
{let threw=null;try{disposeTree(null);disposeTree({traverse(f){f({userData:{},skeleton:null,isSkinnedMesh:true});}});}catch(e){threw=e;}ok(!threw,'빈 값·뼈대 없는 스킨 메시에서 오류 없음 '+threw);}
console.log('R1510d cpu ok',n);
