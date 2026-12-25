/* R118 map-surface tiles. The Drive map-surface catalog of 2026-10-29 delivers
 * painted floor and wall materials whose canon headings name the region they
 * belong to (dist00 palace garden, dist01 spider cave, dist03 ruined castle,
 * ep1b04 gluttony kitchen, ep1b06 vault, ep1b06b cabin, ep1b09 bootloader
 * snowfield, kair07 black workshop). Each of those regions swaps its floor
 * (and wall, where the catalog supplies one) texture once the image arrives.
 * Geometry, collision, doors, props, saves and the route are untouched, the
 * original art files stay as they are, and a region without a row here keeps
 * its look. Hospital (ep1a08) is not touched: its floor samples the original
 * sheet rectangles, not repeating physical UVs.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
 const A=window.StoryPhase1,C=A?.ThreeRenderer?.prototype;
 if(!A||!C||window.__STORYWORLD_TILES_R118__||typeof makeRoom!=='function'||typeof enterRegion!=='function')return;
 const KEY=(window.__STORYWORLD_TEST_STORAGE_B1__?.prefix||'storyworld.hospital-three-pc.maze.v11:')+'r118.tiles';
 const DEFAULTS=Object.freeze({tiles:true});let prefs={...DEFAULTS},lastError=null;
 const stats={dressed:0,paints:0,floors:0,walls:0,waits:0,errors:0};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof saved?.tiles==='boolean')prefs.tiles=saved.tiles;}catch(_){}
 const fail=e=>{stats.errors++;lastError=String(e?.stack||e);};
 function set(patch={}){if(typeof patch.tiles==='boolean')prefs.tiles=patch.tiles;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
 const DIR='assets/r118/tiles/';
 // region id -> look file (floor on the left 1024 px, wall on the right 1024 px), which halves to paint, and the
 // colour each material multiplies the painted texture by (near white: the picture carries the colour).
 const REGIONS={
  dist00:{file:'garden',floor:0xeceae0},                      // 악마화 나무의 정원 (hedge walls stay: R107)
  dist01:{file:'cave',floor:0xdcdadc},                         // 거미동굴
  dist03:{file:'castle',floor:0xe0dcd8},                       // 무너진 성
  ep1b04:{file:'kitchen',floor:0xffffff,wall:0xe8e8e8},        // 탐식의 주방
  ep1b06:{file:'vault',wall:0xdcdee2},                         // 맘몬의 금고 (wall only)
  ep1b06b:{file:'cabin',floor:0xf2eae2,wall:0xf2eae2},         // 눈보라 속의 소년
  ep1b09:{file:'snow',floor:0xffffff},                         // 생체 부트로더
  kair07:{file:'workshop',floor:0xece4dc,wall:0xe4dcd4},       // 검은 공방
  kair03:{file:'sandblack',floor:0xffffff},kair10:{file:'sandblack',floor:0xffffff}, // 세이렌 모르·붕괴 의식장: 발을 덮는 검은 모래 (R120)
  restKairo:{file:'sandgold',floor:0xd2c8bc},                  // 최초명령 재작성: 풀려난 시간의 금빛 모래, 효과와 겹치지 않게 살짝 낮춤 (R120)
  last304:{file:'meadow',floor:0xe8ecdc},                      // 중립 지역의 재각성 (젖은 풀밭)
  'sz115-S01-1':{file:'rosehouse',floor:0xf0e8dc,wall:0xece4d8}, // S-01 찻잔 안의 집 (흑백 타일·금 간 꽃무늬 벽)
  'sz115-S03-1':{file:'sparring',floor:0xe4e8f0,wall:0xe6e8e6}, 'sz115-S03-2':{file:'sparring',floor:0xe4e8f0,wall:0xe6e8e6}, 'sz115-S03-3':{file:'sparring',floor:0xe4e8f0,wall:0xe6e8e6}, // S-03 대련장
  'sz115-S03-5':{file:'asphalt',floor:0xffffff},                // S-03 스물세 해 전 빗속 (젖은 금 간 아스팔트, R120)
  'sz115-S05-1':{file:'gyeongseong',floor:0xf0e6e0,wall:0xece0dc,zoom:2,calm:.4}, // R1537 무늬 두 배·대비 낮춤(조각이 화면 6px 라 밝은 꽃이 글자처럼 보였다)
                                                                // S-05 전차 지나는 술집
  'sz115-S04-12':{file:'cement14',wall:0xe8e8e8},                   // S-04 14층 벽 너머 신호: 무도장 시멘트 벽(Drive 2026-10-30, R129)
  // R405: 드라이브 SW-TILE B03·B05·B07(2026-11-07/08, scripts/r405-tiles.py) — 전용 바닥이 없던 다섯 지역. 실외 경계벽은 실외 지역에만.
  dist02:{file:'swampmud',floor:0xe8e8e0,wall:0xe4e0dc},        // 늪지대의 뿔악마: 진흙·뿌리 흙 절개면
  kair09:{file:'gravepath',floor:0xe8e4e0,wall:0xe0e0e0},       // 망각의 묘지: 흙길·돌 경계벽
  ep1b05:{file:'theatre',floor:0xffffff,wall:0xeeeaea},         // 붉은 하이힐: 붉은 무대 마루·커튼 벽
  murder01:{file:'asphalt',floor:0x7486aa},                  // R1366 윤하람: 젖은 아스팔트 도로(정본 52절 횡단보도·젖은 도로, 차선·횡단보도 표시는 props-declutter-r1366)
  murder02:{file:'hotel',floor:0xe8e6e4,wall:0xe2e0dc},         // 장민재와 새빛호텔: 복도 석재 타일·얼룩진 벽
  murder03:{file:'rooftop',floor:0xe0e4e2,wall:0xe0e0e0},       // 옥상의 순환: 방수 도장 바닥·콘크리트 난간벽
  // R407: 드라이브 SW-TILE B15·B16·B17·B19(2026-11-08, scripts/r407-tiles.py) — 지역 서사 장소와 테마가 맞는 일곱 곳.
  ep1b02:{file:'slothhouse',floor:0xe8e4e0,wall:0xe4e2de},      // 나태의 집: 마루·바랜 벽지
  kair02:{file:'arbelia',floor:0xe4e4e8,wall:0xe2e2e6},         // 아르벨리아, 유예의 수문장: 봉인 회랑 석회암 바닥·판넬 벽
  u206:{file:'corevault',floor:0xffffff,wall:0xeef0f4},         // 중앙 코어 이주실: 리벳 강판 바닥·강철 벽
  last302:{file:'sleepport',floor:0xeceae4,wall:0xe6e4e0},      // 잠들지 못하는 마을: 포구 젖은 모래·기와 돌담
  last301:{file:'blackkeep',floor:0xe8eaec,wall:0xe4e6e8},      // 타락천사 기사: 검은 바다 성채 슬레이트 바닥·벽
  murder04:{file:'villastair',floor:0xeceae6,wall:0xe8e6e2},    // 고서진과 청록빌라: 계단참 테라조 바닥·청록 도장 벽
  cult04:{file:'cultaltar',floor:0xffffff,wall:0xf4f0f0}        // 교주의 사몽: 최종 제단 흑석·진홍 회로
 };
 // S-02 밤의 출석부 school: wood floor only (the catalog wall is a non-tileable plaster-over-panel design).
 for(let i=1;i<=8;i++)REGIONS['sz115-S02-'+i]={file:'school',floor:0xece4dc};
 // R161: 전용 바닥이 없는 사몽 구역(sz115-*)은 STORY 호스트 지역 바닥을 그대로 빌려 쓰던 것을 드라이브 '피로 얼룩진 기억 타일'
 //  (Samong-Memory-Fallback PART02+03 합본, sha256 f480fb72…, 1254→1024, assets/r161/tiles/blood-memory.webp)로 바꾼다. 전달 문서의 조건(사몽 및 그 이후 맵, 적합한 기존 자산이 없을 때만)대로
 //  위 표에 있는 구역은 그대로 둔다. 바닥만(벽 없음). 엄격 무봉합 검사는 통과하지 못한 조건부 텍스처라 반복 이음매가 약하게 보일 수 있다.
 const BLOOD=Object.freeze({file:'blood-memory',dir:'assets/r161/tiles/',floor:0xd2cac6,r161:true});
 const rowOf=k=>REGIONS[k]||(/^sz115-/.test(String(k||''))?BLOOD:null);
 const solo=()=>!window.__STORYWORLD_COOP_SIM_R62__?.mode||window.__STORYWORLD_COOP_SIM_R62__.mode()==='off';
 // 사몽 구역은 호스트 지역 id(room.id)를 쓰므로 구역 id(samongR115.zone)가 있으면 그것으로 찾는다.
 const keyOf=r=>r?.samongR115?.zone||(r?.samongR103||r?.exploration?.samongR103||r?.exploration?.type==='r103-samong'?null:r?.id);
 const eligible=r=>solo()&&(r?.layer==='STORY'||r?.exploration?.type==='r103-samong')&&!!rowOf(keyOf(r))&&!!r.exploration?.surface?.art?.r55PhysicalUV;
 function dress(r){if(!eligible(r))return r;const art=r.exploration.surface.art;if(art.r118Tiles)return r;
  const k=keyOf(r),row=rowOf(k);r.exploration.surface={...r.exploration.surface,art:{...art,r118Tiles:{id:k,...row}}};stats.dressed++;return r;}
 const makeBase=makeRoom;makeRoom=function(...args){const r=makeBase.apply(this,args);try{dress(r);}catch(e){fail(e);}return r;};
 const enterBase=enterRegion;enterRegion=async function(...args){const out=await enterBase.apply(this,args);try{if(out!==false)dress(room);}catch(e){fail(e);}return out;};
 if(typeof restoreSave==='function'){const restoreBase=restoreSave;restoreSave=async function(...args){const out=await restoreBase.apply(this,args);try{if(out!==false)for(const r of new Set([...Object.values(world||{}),room]))dress(r);}catch(e){fail(e);}return out;};}

 const images=new Map();
 // R1631: 받기가 한 번 끊기면 게임을 끌 때까지 빌려 온 원래 지역의 바닥이 남았다(다시 받지 않았다) → 세 번 더 받고, 그래도 안 오면 구역에 다시 들어올 때(again) 새로 받는다.
 const RETRY=[700,2500,8000];
 function lookImage(file,dir=DIR,again=false){const key=dir+file;let row=images.get(key);if(!row)images.set(key,row={image:null,ready:false,busy:false,gone:false,tries:0,waiters:[]});
  if(!row.ready&&!row.busy&&(!row.gone||again)){row.gone=false;row.tries=0;fetchLook(row,key);}return row;}
 function fetchLook(row,key){const im=new Image();row.busy=true;row.image=im;im.decoding='async';
  im.onload=()=>{row.busy=false;row.ready=true;for(const f of row.waiters.splice(0))try{f(im);}catch(e){fail(e);}};
  im.onerror=()=>{const wait=RETRY[row.tries++];if(wait&&typeof setTimeout==='function'){stats.retries=(stats.retries||0)+1;setTimeout(()=>fetchLook(row,key),wait);return;}
   row.busy=false;row.gone=true;row.waiters.length=0;fail(Error('tile image failed: '+key));};
  im.src=key+'.webp';}
 function cell(r,image,x,spec){const T=r.T,zoom=spec?.zoom||1,S=zoom>1?1024:512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.imageSmoothingEnabled=true;if('imageSmoothingQuality'in g)g.imageSmoothingQuality='high';g.drawImage(image,x,0,1024,1024,0,0,S,S);
  if(spec?.calm){const m=document.createElement('canvas');m.width=m.height=1;const q=m.getContext('2d');q.drawImage(c,0,0,S,S,0,0,1,1);const d=q.getImageData(0,0,1,1).data;g.globalAlpha=spec.calm;g.fillStyle='rgb('+d[0]+','+d[1]+','+d[2]+')';g.fillRect(0,0,S,S);g.globalAlpha=1;}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;if(zoom>1)t.repeat.set(1/zoom,1/zoom);t.anisotropy=Math.min(8,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.userData.r118Tile=true;r.spatialResources?.add(t);return t;}
 // R1740 벽 그림 비율: 엔진은 벽의 세로를 옛 r74 벽 조각의 가로세로 비율로 편다. 대장간풍 조각은 85×291 이라 정사각형 벽 그림이 위아래로 3.4배 늘어나 아래 29% 만 보였다
 //  → 그 비율만큼 되돌린다(맘몬의 금고 ep1b06 도 2026-12-24 사용자 지시로 다른 지역과 같게).
 const wallRepeat=art=>{const q=art?.wallRect,k=q&&q[2]>0&&q[3]>0?q[3]/q[2]:1;return[1,!Number.isFinite(k)||Math.abs(k-1)<.02?1:k];};
 function paint(r,art){const spec=art?.r118Tiles;if(!spec||!prefs.tiles)return;const stone=r.stoneMaterial,wall=r.wallMaterial,back=art.r59Backdrop?null:r.backgroundMaterial;let tries=0;
  const apply=image=>{if(r.disposed||r.stoneMaterial!==stone)return;
   // R99 paints its own ground asynchronously for open regions; let it finish so this look is the last word.
   if(art.r99Ground&&r.r99GroundKind!==art.r99Ground.kind&&++tries<240){stats.waits++;requestAnimationFrame(()=>apply(image));return;}
   if(spec.floor!=null){const t=cell(r,image,0,spec);for(const m of[stone,back])if(m){m.map=t;m.color?.setHex?.(spec.floor);m.needsUpdate=true;}stats.floors++;}
   if(spec.wall!=null&&wall){wall.map=cell(r,image,1024);wall.map.repeat?.set?.(...wallRepeat(art));wall.color?.setHex?.(spec.wall);wall.needsUpdate=true;stats.walls++;}
   r.r118TileLook=spec.file;stats.paints++;};
  const row=lookImage(spec.file,spec.dir||DIR,true);row.ready?apply(row.image):row.waiters.push(apply);}
 const spatialBase=C.createSpatial;
 if(spatialBase)C.createSpatial=function(asset,art,...args){const out=spatialBase.call(this,asset,art,...args);
  try{let a=art;// the zone id of a samong room is only known once the zone is built: dress the shown room here too
   if(!a?.r118Tiles&&typeof room==='object'&&room?.exploration?.surface?.art&&room.exploration.surface.art.path===art?.path){dress(room);a=room.exploration.surface.art;}
   paint(this,a);}catch(e){fail(e);}return out;};
 const clearBase=C.clearScene;C.clearScene=function(...args){this.r118TileLook=null;return clearBase.apply(this,args);};

 // R1537 문틀: R118 이 벽을 새 그림으로 칠한 지역에서 문설주·상인방·사이 기둥은 옛 r74 벽 그림이라 이끼 낀 돌·밝은 회색으로 따로 놀았다
 //  → 문틀 훅(R1298, 카이로는 R1332)이 답하지 않으면 같은 벽 그림·같은 색을 준다. R204 바위 지형이 벽을 대신 그리는 지역은 R264 어두운 바위 문틀 그대로.
 const frameBase=window.__STORYWORLD_DOOR_FRAME_R1298__;
 function frameArt(r){const spec=r?.exploration?.surface?.art?.r118Tiles||(eligible(r)?rowOf(keyOf(r)):null);if(!prefs.tiles||!spec||spec.wall==null||!eligible(r))return null;
  const st=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.__r204;const land=!!(st&&st.zone===r.id&&!st.decorOnly&&!st.failed);if(land&&!String(spec.dir||'').includes('/r1740/'))return null;
  const path=(spec.dir||DIR)+spec.file+'.webp',row=lookImage(spec.file,spec.dir||DIR);if(!row.ready)return null;
  const image=row.frame||(row.frame=bakeFrame(row.image,path,spec.frame));return{path,rect:[0,0,image.width,image.height],tint:land?0x8d9196/* R1740: 새 땅·언덕을 그린 바깥 지역은 그 언덕 옆면 그림을 어둡게(새까만 문틀 대신, 흰 테두리로 뜨지 않게) */:0xeef2f6,image};}
 // 화면의 벽은 지역 색 보정으로 채도가 빠져 회색으로 보이는데 문(2D 그림)은 어두운 색이 더 눌린다 → 벽 그림 윗부분(아래 징두리판·굽도리 제외)을 무채색으로, 평균 밝기를 화면의 벽에 맞춰 한 번 굽는다.
 function bakeFrame(image,path,cut=[1024,40,1024,440]/* R1740: 반반으로 갈린 벽 그림은 한쪽만 쓴다 */){const c=document.createElement('canvas');c.width=512;c.height=220;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,...cut,0,0,512,220);
  const id=g.getImageData(0,0,512,220),d=id.data,n=d.length/4,lum=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;let m=0;for(let i=0;i<d.length;i+=4)m+=lum(i)/n;const mid=100+.00075*m*m;/* R1557: 밝은 벽 지역 문틀이 화면의 벽보다 1.4~1.8배 밝던 것 */
  for(let i=0;i<d.length;i+=4){const v=Math.max(0,Math.min(255,Math.round(mid+(lum(i)-m)*.8)));d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;}g.putImageData(id,0,0);
  c.__storyworldStaticSource=Object.freeze({path:path+'#r1537-door-frame',immutable:true});return c;}
 window.__STORYWORLD_DOOR_FRAME_R1298__=Object.freeze({art(r){let a=null;try{a=window.__STORYWORLD_STORY_SET_R1740__?.frame?.(r)||null;/* R1740: 새로 꾸민 지역은 제 벽과 같은 결·빛깔로 구운 문틀 */}catch(e){fail(e);}if(a)return a;try{a=frameBase?.art?.(r)||null;}catch(e){fail(e);}if(a)return a;try{return frameArt(r);}catch(e){fail(e);return null;}}});

 function settingsSection(){const host=document.getElementById('settingsR118')||document.getElementById('retroSettingsR99Outdoor');if(!host||document.getElementById('r118-tiles-row'))return;
  const l=document.createElement('label');l.id='r118-tiles-row';l.innerHTML='<input type="checkbox" id="r118-tiles"> 지역 맞춤 바닥·벽 타일 (정원·거미동굴·무너진 성·주방·금고·산장·설원·공방)';
  host.appendChild(l);const el=l.querySelector('#r118-tiles');el.checked=prefs.tiles;el.onchange=()=>set({tiles:el.checked});}
 if(typeof showSettings==='function'){const sb=showSettings;showSettings=function(...args){const result=sb.apply(this,args);try{settingsSection();}catch(e){fail(e);}return result;};}

 window.__STORYWORLD_TILES_R118__=Object.freeze({revision:'R118-tiles-1',wallRepeat,prefs:()=>({...prefs}),set,regions:REGIONS,rowOf,
  inspect:()=>({prefs:{...prefs},stats:{...stats},current:typeof room!=='undefined'?room?.exploration?.surface?.art?.r118Tiles||null:null,lastError,collisionChanged:false,layoutRouteChanged:false,savesTouched:false})});
 for(const r of new Set([...Object.values(typeof world==='object'&&world||{}),typeof room==='object'?room:null]))try{dress(r);}catch(e){fail(e);}
})();
