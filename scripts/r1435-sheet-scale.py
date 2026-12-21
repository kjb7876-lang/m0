#!/usr/bin/env python3
"""R1435 시트 배율표: 같은 몹의 2D 시트(대기·걷기·공격·피격 × 옆·위·아래) 가운데 다른 시트보다 크게·작게 그려진 시트를 찾아 배율(k)을 적는다.
그림은 바꾸지 않는다 — mob-dir-art-r1377.js 가 그 시트만 발 줄·가운데 기준으로 k 배 해서 그린다(mob-uniform-r1435-data.js).

재는 값(칸마다, PIL 만): 몸 키 H = 알파 줄 가운데 가장 넓은 줄의 12% 넘는 줄 범위(가는 무기·실은 뺌), 넓이 A = 알파 칸 수.
시트의 평소 자세: 걷기·대기·피격은 모든 칸의 중앙값, 공격은 첫 칸·끝 칸(휘두르기 전후 — 자세가 큰 가운데 칸은 뺌).
규칙 ① 같은 보기(옆끼리·위끼리·아래끼리): 그 보기 시트들(3장 이상, 또는 걷기·대기 2장)의 중앙값에 대해 H 와 √A 가 같은 쪽으로 둘 다 4% 넘게 다르면 그 시트 배율 오차 = 둘 중 덜 벗어난 쪽(덜 고치는 쪽으로).
     (H 만 다르면 자세·꼬리 차이, A 만 다르면 팔·옷자락 차이로 보고 건드리지 않는다)
규칙 ② 보기 사이(서 있는 몸만 — 옆 걷기 몸이 세로로 긴 몹): 세 보기의 평소 H 중앙값에 대해 10% 넘게 다르고 √A 도 같은 쪽으로 6% 넘게 다르면 그 보기 시트 전부.
     (네발·긴 몸은 위·아래 보기가 원래 더 길게 보이므로 뺀다)
배율은 0.84~1.19 로 자르고 3% 미만은 적지 않는다.

  python3 scripts/r1435-sheet-scale.py            표 다시 만들기(r96/client-source/mob-uniform-r1435-data.js)
  python3 scripts/r1435-sheet-scale.py --check    지금 표로 다시 재서 남은 어긋남이 없는지(CI) — R1435_RAW=1 이면 배율 없이(고치기 전 모습)
"""
import json,os,subprocess,sys,math,statistics
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CS=os.path.join(ROOT,'r96','client-source');RT=os.path.join(ROOT,'r96','runtime-text')
OUT=os.path.join(CS,'mob-uniform-r1435-data.js')
DATA=['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-2d-r1452-data.js']
KMIN,KMAX,KEPS=.84,1.19,.03
def table(with_k):
    js="const fs=require('fs'),vm=require('vm');const w={};const c={window:w};vm.createContext(c);for(const f of JSON.parse(process.argv[1]))vm.runInContext(fs.readFileSync(f,'utf8'),c);process.stdout.write(JSON.stringify(w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies));"
    files=[os.path.join(CS,f) for f in DATA]+([OUT] if with_k and os.path.exists(OUT) else [])
    return json.loads(subprocess.run(['node','-e',js,json.dumps(files)],check=True,capture_output=True,text=True).stdout)
_C={}
def measure(path,n,cell):
    key=(path,n,cell)
    if key in _C:return _C[key]
    p=os.path.join(RT,path);out=None
    if os.path.exists(p):
        a=Image.open(p).convert('RGBA').getchannel('A').point(lambda v:255 if v>24 else 0);out=[]
        for f in range(n):
            c=a.crop((f*cell,0,(f+1)*cell,cell));rows=[v*cell/255 for v in col(c.resize((1,cell),Image.BOX))];m=max(rows)
            if m<2:out.append(None);continue
            ys=[y for y,v in enumerate(rows) if v>=m*.12];bb=c.getbbox();out.append({'h':ys[-1]-ys[0]+1,'a':sum(rows),'w':bb[2]-bb[0]})
    _C[key]=out;return out
def neutral(k,fr):
    fr=[f for f in fr if f]
    if not fr:return None
    if k.startswith('atk'):fr=[fr[0],fr[-1]]
    med=statistics.median;return {'h':med([f['h'] for f in fr]),'s':math.sqrt(med([f['a'] for f in fr])),'w':med([f['w'] for f in fr])}
def view(k):return k.rsplit('_',1)[-1]
def plan(D,use_k):
    """한 몹 → ({시트:배율}, [남은 어긋남 설명])"""
    N={}
    for k,S in (D.get('sheets') or {}).items():
        if k.startswith('death'):continue  # R1518: 죽음 시트는 무너지는 몸이라 서 있는 몸 키 비교 대상이 아니고, 엔진 죽음 그리기(R462 deathOwn)는 이 배율 k 를 쓰지 않는다
        fr=measure(S['path'],S['n'],D.get('cell',512))
        if fr is None:continue
        v=neutral(k,fr)
        if v:
            k0=float(S.get('k') or 1) if use_k else 1.0;N[k]={'h':v['h']*k0,'s':v['s']*k0,'w':v['w']*k0}
    K={k:1.0 for k in N};flags=[]
    for vw in('side','up','down'):
        G=[k for k in N if view(k)==vw]
        if len(G)<2 or (len(G)==2 and any(k.startswith('atk') for k in G)):continue  # 걷기·공격 둘뿐이면 어느 쪽이 어긋났는지 모른다(공격 첫 칸은 준비 자세일 수 있다)
        mh=statistics.median([N[k]['h'] for k in G]);ms=statistics.median([N[k]['s'] for k in G])
        for k in G:
            rh=N[k]['h']/mh;rs=N[k]['s']/ms
            if (rh-1)*(rs-1)>0 and min(abs(rh-1),abs(rs-1))>.04:K[k]=1/(rh if abs(rh-1)<abs(rs-1) else rs);flags.append('%s 같은 보기 H %.3f √A %.3f'%(k,rh,rs))
    side=N.get('walk_side')
    if side and side['w']/side['h']<.85:
        VH={};VS={}
        for vw in('side','up','down'):
            G=[k for k in N if view(k)==vw and (k.startswith('walk') or k.startswith('idle'))]
            if G:VH[vw]=statistics.median([N[k]['h']*K[k] for k in G]);VS[vw]=statistics.median([N[k]['s']*K[k] for k in G])
        if len(VH)==3:
            th=statistics.median(VH.values());ts=statistics.median(VS.values())
            for vw in VH:
                rh=VH[vw]/th;rs=VS[vw]/ts
                if abs(rh-1)>.10 and (rh-1)*(rs-1)>0 and abs(rs-1)>.06:
                    flags.append('%s 보기 전체 H %.3f √A %.3f'%(vw,rh,rs))
                    for k in N:
                        if view(k)==vw:K[k]/=(rh if abs(rh-1)<abs(rs-1) else rs)
    return K,flags
# R1435c(사용자 "발록보스 이미지 검들고있는손과 검크기등일관성있게"): 한 시트 안에서 그 칸만 크게 그려진 그림의 칸 배율(sheets[k].fk[칸]).
#  제6구역 발록(dist06-boss@ep1a09b) 공격 준비 칸은 머리·검이 같은 시트 다른 칸의 1.2~1.5배로 그려져 있다(갑옷 면적 √ 비: 옆 0·1칸 1.25, 아래 0칸 1.25(머리 폭 1.5배), 위 0칸 1.14).
#  웅크린 자세라 키만으로는 안 드러나 눈으로 머리·검 크기를 견줘 정했다(자동 규칙 아님 — 새 칸을 더할 때는 그림을 열어 보고 적는다). 문 앞 발록(@dist06) 시트는 고르다.
FRAMES={'dist06-boss@ep1a09b':{'atk_side':{0:.80,1:.80},'atk_down':{0:.74},'atk_up':{0:.88}}}
def frames(T):
    out={}
    for key,o in FRAMES.items():
        D=T.get(key)
        if not D:continue
        for k,m in o.items():
            S=(D.get('sheets') or {}).get(k)
            if not S:continue
            out.setdefault(key,{})[k]=[m.get(i) for i in range(max(m)+1)]
    return out
def col(im):
    # Pillow 11(CI 고정 11.3)·12 모두: 한 줄 그림의 값 목록(12 는 getdata 대신 get_flattened_data 권장)
    f=getattr(im,'get_flattened_data',None)
    return list(f() if f else im.getdata())
def build():
    T=table(False);OUTK={};rep=[]
    for key in sorted(T):
        K,flags=plan(T[key],False)
        o={k:round(max(KMIN,min(KMAX,v)),3) for k,v in K.items() if abs(max(KMIN,min(KMAX,v))-1)>=KEPS}
        if o:OUTK[key]=o;rep.append((key,T[key].get('name'),o,flags))
    js=("// R1435 2D 몹 시트 배율표 — scripts/r1435-sheet-scale.py 가 만든다(손으로 고치지 않는다).\n"
        "// 사용자 2026-12-07 \"모든 2d몹들 모션및방향전환등에서 크기나 굵기가 오차가 심해지는거 개선\". 같은 몹의 다른 시트보다 크게·작게 그려진 시트만 배율 k 를 표(sheets[k].k)에 붙인다.\n"
        "// mob-dir-art-r1377.js place() 가 그 시트를 발 줄·가운데 기준으로 k 배 해서 그린다. 그림 파일은 그대로.\n"
        "// frames(R1435c 발록 검·몸 크기): 한 시트 안에서 그 칸만 크게 그려진 칸의 배율(sheets[k].fk[칸], 없으면 1).\n"
        "(function(){'use strict';const K="+json.dumps({'rev':'R1435-sheet-scale-2','sheets':OUTK,'frames':frames(T)},ensure_ascii=False,separators=(',',':'))+";window.__STORYWORLD_MOB_UNIFORM_R1435_DATA__=K;"
        "const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;for(const key in K.sheets){const D=T.enemies[key];if(!D||!D.sheets)continue;for(const k in K.sheets[key]){const S=D.sheets[k];if(S)S.k=K.sheets[key][k];}}for(const key in K.frames||{}){const D=T.enemies[key];if(!D||!D.sheets)continue;for(const k in K.frames[key]){const S=D.sheets[k];if(S)S.fk=K.frames[key][k];}}})();\n")
    open(OUT,'w',encoding='utf8').write(js)
    for key,name,o,flags in rep:print(key,name,o,'|',' ; '.join(flags))
    print('몹',len(OUTK),'시트',sum(len(o) for o in OUTK.values()))
def check():
    raw=os.environ.get('R1435_RAW')=='1';T=table(not raw);bad=[];nk=0;mobs=0;miss=0
    for key in sorted(T):
        D=T[key];mobs+=1
        for k,S in (D.get('sheets') or {}).items():
            if measure(S['path'],S['n'],D.get('cell',512)) is None:miss+=1
            if S.get('k') is not None:
                nk+=1
                if not(KMIN<=S['k']<=KMAX) or abs(S['k']-1)<KEPS:bad.append('%s %s 배율 범위 밖 %s'%(key,k,S['k']))
        K,flags=plan(D,not raw)
        # 남은 어긋남: 배율을 붙인 뒤에도 같은 규칙에 걸리는 시트(잘린 배율로 다 못 맞춘 것은 3% 안쪽까지 허용)
        left={k:v for k,v in K.items() if abs(v-1)>=KEPS and not(S_at_clip(D,k))}
        if left:bad.append('%s %s 남은 어긋남 %s'%(key,D.get('name'),{k:round(v,3) for k,v in left.items()}))
    print('R1435 시트 배율 검사: 몹 %d, 배율 붙은 시트 %d, 못 읽은 시트 %d%s'%(mobs,nk,miss,' (RAW: 배율 없이)' if raw else ''))
    for b in bad[:60]:print('FAIL',b)
    ok=not bad and miss==0 and (raw or nk>0)
    print('R1435 SHEET PASS' if ok else 'R1435 SHEET FAIL %d'%len(bad));sys.exit(0 if ok else 1)
def S_at_clip(D,k):
    v=(D['sheets'][k].get('k') or 1);return v<=KMIN+1e-9 or v>=KMAX-1e-9
if __name__=='__main__':
    check() if '--check' in sys.argv else build()
