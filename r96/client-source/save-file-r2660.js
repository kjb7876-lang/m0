/* R2660 세이브 파일로 이어하기(사용자 2026-12-26 "세이브파일로도 이어서 할 수 있도록 기능추가").
 *  ① 저장: 지금 진행(또는 고른 슬롯)을 파일 하나로 내려받는다. 슬롯 밖에 따로 적히는 공용 성장(고유 장비·EGO·페르소나 해금·
 *     최종 보스 기록·탑 입구·자아 성장 기록)도 saveFileR2660 묶음으로 함께 담아 다른 PC·브라우저에서도 그대로 이어진다.
 *  ② 이어하기: 파일을 고르면 내용과 세 슬롯을 보여 주고, 고른 슬롯에 넣어 R73 불러오기 거래로 이어 한다. 그 슬롯에 있던 진행은
 *     '이전 진행'(.previous)으로 남고, 실패하면 슬롯·이전 진행·하던 게임을 모두 되돌린다. 고르기 전에는 아무것도 쓰지 않는다.
 *  예전에 내려받은 파일도 읽는다. 777 시험 저장·협동 저장·자동 저장·이어하기는 예전 길 그대로 둔다. */
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SAVE_FILE_R2660__)return;
const S=window.__STORYWORLD_SAVE_SLOTS_R73__,B1=window.__STORYWORLD_TEST_STORAGE_B1__;
if(!S||!B1||typeof restoreSave!=='function')return;
const EXTRA='saveFileR2660',LIMIT=12*1024*1024,SCOPE='hapil.storyworld.depth-full.20261008',SLOTS=[1,2,3];
const REC='storyworld.r950.finale.rec',WING='storyworld.r1431.tower.unlock',base=SAVE+'.slot-r73.';
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const gear=()=>window.__STORYWORLD_GEAR_R1032__,ego=()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__,persona=()=>window.__STORYWORLD_PERSONA_HERO_R1113__,growthLog=()=>window.__STORYWORLD_SELF_GROWTH_R2530__;
const cheat=()=>G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false),coop=()=>G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off')!=='off';
const say=m=>G(()=>toast(m,5));
const stats={saved:0,resumed:0,failed:0,lastError:null};let working=false;

// ── 공용 성장 ──
function cleanRec(o){const out={};if(!obj(o))return out;for(const[k,v]of Object.entries(o).slice(0,12)){if(!/^[a-z?]{1,16}$/i.test(k)||!obj(v))continue;const row={};
 for(const[f,x]of Object.entries(v).slice(0,20))if(/^\w{1,40}$/.test(f)&&(typeof x==='boolean'||Number.isFinite(x)))row[f]=x;if(Object.keys(row).length)out[k]=row;}return out;}
const localRec=()=>cleanRec(G(()=>JSON.parse(localStorage.getItem(REC)),{}));
function collect(){return {version:1,gear:G(()=>gear().data(),null),ego:G(()=>ego().inspect().saved.on===true,false),persona:G(()=>persona().inspect().saved.on===true,false),
 rec:localRec(),tower:G(()=>localStorage.getItem(WING)==='1',false),log:G(()=>growthLog().log(),[])};}
// 이미 더 나아간 쪽을 남긴다. 더하지 않으므로 같은 파일을 거듭 불러도 불어나지 않는다.
function adopt(x,raw){if(!obj(x))return;
 G(()=>obj(x.gear)&&gear().adopt(x.gear));
 G(()=>x.ego===true&&ego().unlock('rc151'));G(()=>x.persona===true&&persona().unlock('silent'));
 // 해금보다 먼저 복원된 영웅 형상은 꺼져 있으므로 파일에 적힌 대로 다시 켠다.
 for(const m of [ego(),persona()])G(()=>raw.player[m.field]===true&&m.setForm(true));
 G(()=>{const mine=localRec(),all={...cleanRec(x.rec),...mine};if(Object.keys(all).length>Object.keys(mine).length)localStorage.setItem(REC,JSON.stringify(all));});
 G(()=>x.tower===true&&localStorage.setItem(WING,'1'));
 G(()=>growthLog().adopt(x.log));}

// ── 파일로 저장 ──
const place=raw=>raw.zone==='ep1a07'?'ep1a08':raw.zone,title=raw=>G(()=>regionById[place(raw)].title,raw.zone);
const two=n=>String(n).padStart(2,'0');
function fileName(raw){const d=new Date(),where=String(title(raw)).replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,30);
 return `합일몽세_세이브_${where}_Lv${Math.floor(+raw.player.level)||1}_${d.getFullYear()}${two(d.getMonth()+1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.json`;}
function write(raw){const name=fileName(raw);download(JSON.stringify({...raw,[EXTRA]:collect()}),name,'application/json');stats.saved++;say(`세이브 파일을 내려받았습니다. ${name}`);return true;}
const GUARD=()=>window.__STORYWORLD_SAVE_GUARD_R1248__,lost=()=>G(()=>GUARD().inspect().failedSaves,0);
const shelved=()=>G(()=>GUARD().conflicts().includes(S.inspect().active),false);// 다른 창과 겹쳐 충돌 사본으로 남은 상태
// 슬롯에 먼저 저장하고 그 내용을 담는다(생존 방·장면 도중은 엔진이 지키는 마지막 저장이 담긴다). 저장이 막혔으면 지금 진행을 바로 담는다.
function current(){const before=lost();if(!saveGame(false)&&(lost()>before||shelved()))return serializeSave();return S.read(S.inspect().active);}
function save(n){if(!SLOTS.includes(n))return false;try{const raw=started&&!cheat()&&n===S.inspect().active?current():S.read(n);if(!raw){say('아직 파일로 저장할 진행이 없습니다.');return false;}return write(raw);}
 catch(e){stats.lastError=String(e?.message||e).slice(0,200);say('파일로 저장하지 못했습니다. '+(e?.message||e));return false;}}
const exportBase=exportSave;exportSave=function(...a){if(cheat()||coop())return exportBase.apply(this,a);return save(S.inspect().active);};

// ── 파일 읽기 ──
function parse(text){text=String(text).replace(/^\ufeff/,'');if(text.length>LIMIT)throw Error('파일이 너무 큽니다. 합일몽세에서 내려받은 세이브 파일인지 확인하세요.');
 let raw;try{raw=JSON.parse(text);}catch(_){throw Error('파일이 비었거나 중간에 잘렸습니다. 세이브 파일을 다시 내려받아 주세요.');}
 if(!obj(raw)||!obj(raw.player)||!raw.version||!raw.scope)throw Error('합일몽세 세이브 파일이 아닙니다.');return raw;}
const modern=raw=>raw.version===6&&raw.scope===SCOPE;
function check(raw){if(!modern(raw)||!['STORY','DREAM'].includes(raw.layer)||typeof raw.zone!=='string'||!raw.progress||!raw.rooms)throw Error('합일몽세 세이브 파일이 아닙니다.');
 const {[EXTRA]:_,...plain}=raw;try{normalizeSave3({...plain,zone:place(plain)});}catch(e){throw Error(/[가-힣]/.test(e?.message||'')?e.message:'파일 내용이 손상되어 읽을 수 없습니다.');}return raw;}
const read=text=>check(parse(text));

// ── 이어하기 ──
const store=()=>B1.store,put=(k,v)=>v===null?store().removeItem(k):store().setItem(k,v);
async function resume(raw,n){
 if(working||!SLOTS.includes(n))return false;working=true;
 const key=base+n,prev=key+'.previous';let slotBefore=null,prevBefore=null,touched=false,why='';
 try{
  const st=S.inspect();if(coop()||st.busy||loading||!booted)throw Error('로딩이나 함께 하기를 마친 뒤 다시 시도하세요.');
  if(started&&!cheat()&&player?.hp>0&&!saveGame(false)&&!shelved())throw Error('지금 하던 진행을 먼저 저장하지 못해 멈췄습니다. 하던 진행을 메뉴의 ‘세이브 파일 내보내기’로 보관한 뒤, 게임을 다시 열어 첫 화면에서 이어 하세요.');
  slotBefore=store().getItem(key);prevBefore=store().getItem(prev);
  const {[EXTRA]:extra,...plain}=raw;if(plain.saveSlotR73)plain.saveSlotR73={...plain.saveSlotR73,slot:n};
  touched=true;
  try{if(slotBefore!==null)put(prev,slotBefore);put(key,JSON.stringify(plain));}catch(e){throw Error(/[가-힣]/.test(e?.message||'')?e.message:'브라우저 저장 공간이 부족합니다. 안 쓰는 슬롯을 세이브 파일로 옮겨 두고 다시 시도하세요.');}
  if(await S.confirm('load',n)!==true)throw Error(S.inspect().message||'파일의 진행을 불러오지 못했습니다.');
  adopt(extra,plain);stats.resumed++;say(`세이브 파일을 슬롯 ${n}에서 이어 합니다.`);return true;
 }catch(e){why=String(e?.message||e);stats.failed++;stats.lastError=why.slice(0,200);
  if(touched)for(const[k,v]of [[key,slotBefore],[prev,prevBefore]])try{if(store().getItem(k)!==v){store().removeItem(k);put(k,v);}}catch(x){why+=' 슬롯을 되돌리지 못했습니다. '+(x?.message||x);}
  bad(why);return false;
 }finally{working=false;}
}

// ── 창 ──
const back=()=>started?showMenu():showTitle(),choose=()=>$('saveInput')?.click();
function bad(why){if(G(()=>storyScene,null)){say(why);return;}
 openPanel(`<h2>이어 할 수 없는 파일</h2><p role="alert">${escapeHTML(why)}</p><p class="small">지금 진행과 저장 슬롯은 그대로입니다.</p><div class="actions"><button id="fileAgainR2660" class="primary">다른 파일 고르기</button><button id="fileBackR2660">돌아가기</button></div>`);
 button('fileAgainR2660',choose);button('fileBackR2660',back);}
function brief(raw){const at=new Date(raw.saveSlotR73?.savedAt||NaN),done=Object.values(raw.progress?.STORY||{}).filter(v=>v===true).length;
 return {where:(raw.layer==='DREAM'?'사몽 · ':'')+title(raw),more:`Lv.${Math.floor(+raw.player.level)||1} · 지나온 기억 ${done}`,when:Number.isNaN(at.getTime())?'':at.toLocaleString('ko-KR',{dateStyle:'medium',timeStyle:'short'})};}
const lines=b=>`<p>${escapeHTML(b.where)}<br><span class="small">${escapeHTML(b.more)}${b.when?'<br>'+escapeHTML(b.when):''}</span></p>`;
function choosePanel(raw){const active=S.inspect().active;
 const rows=SLOTS.map(n=>{try{const r=S.read(n);return {n,body:r?lines(brief(r)):'<p>비어 있음</p>',empty:!r};}catch(_){return {n,body:'<p>읽을 수 없는 저장</p>',empty:false};}}),best=rows.find(r=>r.empty)?.n||0,b=brief(raw);
 openPanel(`<h2>세이브 파일로 이어하기</h2><p><strong>${escapeHTML(b.where)}</strong> · ${escapeHTML(b.more)}${b.when?' · '+escapeHTML(b.when):''}</p><p id="fileStatusR2660" class="small" role="status">이어 할 슬롯을 고르세요. 진행이 있는 슬롯을 고르면 그 진행은 보관되고, 첫 화면의 ‘이전 진행 불러오기’로 되찾을 수 있습니다.</p>
 <div class="cards">${rows.map(r=>`<div class="card"><strong>슬롯 ${r.n}${r.n===active&&!r.empty?' · 현재 진행':''}</strong>${r.body}<div class="actions"><button data-file-slot="${r.n}"${r.n===best?' class="primary"':''}>${r.empty?'여기서 이어하기':'바꾸고 이어하기'}</button></div></div>`).join('')}</div><button id="fileBackR2660">돌아가기</button>`);
 button('fileBackR2660',back);
 const all=[...($('panel')?.querySelectorAll('[data-file-slot]')||[])];
 for(const x of all)x.onclick=()=>{for(const y of all)y.disabled=true;const s=$('fileStatusR2660');if(s)s.textContent='이어 하는 중입니다.';resume(raw,Number(x.dataset.fileSlot));};}
async function pick(file){
 try{if(!file)return false;if(coop())throw Error('함께 하기를 마친 뒤 이어 할 수 있습니다.');
  if(file.size>LIMIT)throw Error('파일이 너무 큽니다. 합일몽세에서 내려받은 세이브 파일인지 확인하세요.');
  const raw=parse(await file.text());
  if(raw.cheat777?.active===true){await restoreSave(raw);return true;}
  // 아주 예전 버전 파일은 엔진이 옮겨 주는 길로만 열린다. 덮일 활성 슬롯을 먼저 보관한다.
  if(!modern(raw)){normalizeSave3(raw);const k=base+S.inspect().active,old=store().getItem(k);if(old!==null)put(k+'.previous',old);await restoreSave(raw);return true;}
  choosePanel(check(raw));return true;
 }catch(e){stats.lastError=String(e?.message||e).slice(0,200);bad(/[가-힣]/.test(e?.message||'')?e.message:'파일을 읽지 못했습니다. 다시 골라 주세요.');return false;}}

// 저장 슬롯 창: 슬롯마다 '내보내기', 아래에 '세이브 파일로 이어하기'
if(typeof openPanel==='function'){const panelBase=openPanel;openPanel=function(...a){const out=panelBase.apply(this,a);G(()=>{
 if(!document.getElementById('slotsMessageR73'))return;
 document.querySelectorAll('#panel .cards .card').forEach((card,i)=>{const n=i+1,row=card.querySelector('.actions');if(!row||row.querySelector('[data-slot-file]'))return;
  const b=document.createElement('button');b.dataset.slotFile=String(n);b.textContent='내보내기';b.disabled=!G(()=>S.read(n),null);b.onclick=()=>save(n);row.append(b);});
 const end=document.getElementById('slotsBackR73');if(end&&!document.getElementById('slotsFileR2660')){const b=document.createElement('button');b.id='slotsFileR2660';b.textContent='세이브 파일로 이어하기';b.onclick=choose;end.before(b);}
});return out;};}

window.__STORYWORLD_SAVE_FILE_R2660__=Object.freeze({revision:'R2660-save-file-1',save,read,resume,pick,collect,inspect:()=>({...stats,working})});
})();
