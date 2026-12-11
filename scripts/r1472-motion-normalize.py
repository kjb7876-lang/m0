#!/usr/bin/env python3
"""R1472 모션 칸 크기 보정표: 한 시트 안에서 몸이 '갑자기 한 단계 작게(또는 크게)' 다시 그려진 칸을 찾아 칸 배율(fk)을 적는다.
그림은 바꾸지 않는다 — r96/client-source/motion-r1472-data.js(만든 표)를 motion-r1472.js 가 읽고,
mob-dir-art-r1377.js(살아 있는 몸)·mob-death-r462.js(죽음 6칸)가 그 칸만 발 줄·가운데 기준으로 fk 배 해서 그린다.

사용자 2026-12-11 "둘다개선"(모션 자연스러움·일관성): 악성 사념체 SN-03~14 죽음 6칸은 1칸부터 몸 전체가 0.81~0.89배로
다시 그려져(무너지는 자세가 아니라 같은 자세를 작게) 죽는 순간 '쑥 줄어드는' 것처럼 보였다.

재는 법(PIL 만, CI 와 같음): 칸 알파(>96)를 128px 로 줄인 실루엣을 기준 칸(0칸)에 대고, 발 줄·몸 가운데를 축으로 0.70~1.15배·좌우 ±6px 로
겹쳐 가장 잘 맞는 배율 s 와 겹침(IoU)을 구한다.
규칙(죽음 시트 death_side): 앞 칸이 거의 같은 크기(s≥.95)인데 이 칸에서 s≤.92 로 한 번에 떨어지고(겹침이 1배보다 .05 넘게 좋아짐),
  다음 칸도 그 크기 ±5%(겹침 .40 이상)로 이어지면 '다시 그린 크기 계단'으로 본다 → 그 칸부터 fk=1/s(1~1.22 로 자름).
  뒤 칸은 겹침이 좋으면 제 s, 무너져 겹침이 나쁘면 앞 칸 값을 그대로 쓴다(무너지는 모양은 그대로, 그림 배율만 되돌림).
  처음부터 조금씩 줄어드는 옛 무너짐(제6구역 발록 .94→.74, 검은 고리 .90→.73 등)은 계단이 아니라서 건드리지 않는다.
걷기·대기·피격·공격 칸은 자세(보폭·원근·휘두름)로 크기가 바뀌는 게 정상이라 고치지 않고 보고만 한다(--report-loops).

  python3 scripts/r1472-motion-normalize.py                      표 다시 만들기(+ r96/qa/r1472/report.txt)
  python3 scripts/r1472-motion-normalize.py --check              지금 표가 다시 잰 값과 같은지·범위 안인지(CI)
  python3 scripts/r1472-motion-normalize.py --sheet A.png [--n 6] [--kind death]
                                                                 새 Dots 시트 한 장: 칸마다 발 줄(feet)·몸 키·0칸 대비 배율, death 면 fk 까지
  python3 scripts/r1472-motion-normalize.py --dir 폴더           폴더 안 *_side*/up/down 시트 모두(이름 끝 숫자 = 칸 수, 없으면 가로/512)
"""
import json,os,subprocess,sys,re,math
from PIL import Image,ImageChops
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CS=os.path.join(ROOT,'r96','client-source');RT=os.path.join(ROOT,'r96','runtime-text')
OUT=os.path.join(CS,'motion-r1472-data.js');REP=os.path.join(ROOT,'r96','qa','r1472','report.txt')
# R1377 표에 시트를 더하는 파일(index.html 순서) — 사념체(R1462)·탑(R1463)·사몽 보스(R1464)는 R1435 표보다 늦게 붙어서 여기서 모두 읽는다
DATA=['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-2d-r1452-data.js','mob-uniform-r1435-data.js','mob-2d-r1454-data.js',
      'mob-wingflap-r1466-data.js','thoughtform-r1462.js','thoughtform-tower-r1463.js','samong-boss-dots-r1464-data.js','samong-boss-own-r1464.js']
R=128;THR=96;SCALES=[round(.70+i*.01,2) for i in range(46)];DXS=range(-6,7,2)
STEP_MAX,PREV_MIN,GAIN,PLATEAU,IOU_MIN,FK_MAX=.92,.95,.05,.07,.40,1.22
JS=r"""const fs=require('fs'),vm=require('vm'),path=require('path');const st={};const ls={getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=String(v)},removeItem:k=>{delete st[k]}};
const w={localStorage:ls,setTimeout:()=>0,setInterval:()=>0,clearTimeout:()=>{},clearInterval:()=>{},addEventListener:()=>{},requestAnimationFrame:()=>0,
 document:{createElement:()=>({getContext:()=>null,style:{}}),addEventListener:()=>{},querySelector:()=>null,body:null},console:{log(){},warn(){},error(){},info(){}},location:{search:'',href:''},navigator:{userAgent:''}};
w.window=w;const c=vm.createContext(w);const [dir,files]=[process.argv[1],JSON.parse(process.argv[2])];
for(const f of files){const p=path.join(dir,f);if(!fs.existsSync(p))continue;try{vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:f});}catch(e){process.stderr.write('skip '+f+': '+String(e.message).slice(0,120)+'\n');}}
const E=(w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__||{}).enemies||{};const out={};const seen=new Set();
for(const k of Object.keys(E).sort()){const D=E[k];if(!D||seen.has(D))continue;seen.add(D);out[k]={name:D.name||'',cell:D.cell||512,foot:D.foot||488,sheets:D.sheets||{}};}
process.stdout.write(JSON.stringify(out));"""
def table():
    return json.loads(subprocess.run(['node','-e',JS,CS,json.dumps(DATA)],check=True,capture_output=True,text=True).stdout)

def alpha(path):return Image.open(path).convert('RGBA').getchannel('A')
def mask(A,i,cell):return A.crop((i*cell,0,i*cell+cell,cell)).resize((R,R),Image.BILINEAR).point(lambda v:255 if v>THR else 0).convert('1')
def count(m):return m.histogram()[255]
def iou(a,b):
    u=count(ImageChops.logical_or(a,b));return count(ImageChops.logical_and(a,b))/u if u else 0.0
def xmid(m):
    bb=m.getbbox();return (bb[0]+bb[2]-1)/2 if bb else R/2
def warp(m,s,ax,ay,dx):
    # 출력 (x,y) ← 입력 ((x-dx-ax)/s+ax, (y-ay)/s+ay): 발 줄(ay)·몸 가운데(ax)를 축으로 s 배, 좌우 dx
    return m.transform((R,R),Image.AFFINE,(1/s,0,ax-(ax+dx)/s,0,1/s,ay-ay/s),resample=Image.NEAREST)
def register(m0,m1,ay):
    """기준 칸 m0 를 s 배 했을 때 m1 과 가장 잘 겹치는 (s, IoU, 1배 IoU)"""
    ax=xmid(m0);best=(0.0,1.0);one=0.0
    for s in SCALES:
        b=0.0
        for dx in DXS:
            v=iou(warp(m0,s,ax,ay,dx),m1)
            if v>b:b=v
        if s==1.0:one=b
        if b>best[0]+1e-9:best=(b,s)
    return best[1],best[0],one

def feet_of(A,i,cell):
    """새 시트 발 줄: 칸 아래에서 위로, 알파(>24) 칸 수가 max(3, 가장 넓은 줄의 2%) 넘는 첫 줄"""
    c=A.crop((i*cell,0,i*cell+cell,cell)).point(lambda v:255 if v>24 else 0)
    rows=[v*cell/255 for v in list(c.resize((1,cell),Image.BOX).getdata())];m=max(rows) if rows else 0
    if m<2:return None
    lim=max(3,m*.02)
    for y in range(cell-1,-1,-1):
        if rows[y]>=lim:return y
    return None
def height_of(A,i,cell):
    c=A.crop((i*cell,0,i*cell+cell,cell)).point(lambda v:255 if v>24 else 0);bb=c.getbbox();return (bb[3]-bb[1]) if bb else 0

# 자동 규칙이 못 잡는 시트 — 몸 둘레 가면·종이·연기 조각이 많아 온몸 겹침이 흐리다. 그림을 열어 몸(머리·몸통) 크기를 견주고
#  몸 가운데 띠 겹침으로 배율을 재어 적었다(자동 규칙 아님 — 새 시트를 더할 때는 그림을 열어 보고 적는다).
#  띠 겹침은 발록 문지기(.99→.87→.70 차례로 무너짐) 같은 옛 무너짐도 계단으로 잘못 잡아서 자동 규칙에는 쓰지 않는다.
MANUAL={'r1462-sn08':{3:.88},'r1462-sn10':{1:.88},'r1462-sn13':{1:.86}}
def band(m):
    """몸 가운데 띠(가로 36~64%)만 — 몸 둘레에 흩어지는 가면·종이·연기 조각이 겹침을 흐리는 시트(SN-10 종이)용"""
    c=Image.new('1',m.size,0);c.paste(1,(int(R*.36),0,int(R*.64),R));return ImageChops.logical_and(m,c)
def step(reg,n):
    for i in range(1,n-1):
        s,b,o=reg[i];ps=reg[i-1][0] if i>1 else 1.0
        if s<=STEP_MAX and b-o>=GAIN and ps>=PREV_MIN:
            s2,b2,_=reg[i+1]
            if abs(s2/s-1)<=PLATEAU and b2>=IOU_MIN:return i
    return None
def death_fk(path,n,cell,feet,foot,manual=None):
    """죽음 시트 한 장 → (fk 목록 또는 None, 칸별 [s,IoU,1배IoU], 이유). manual(눈으로 정한 {칸:배율})이 있으면 그것(보고는 몸 가운데 띠로 잰 값)"""
    A=alpha(path);M=[mask(A,i,cell) for i in range(n)]
    ay=(feet[0] if feet and feet[0] else foot)*R/cell
    reg=[(1.0,1.0,1.0)]+[register(M[0],M[i],ay) for i in range(1,n)]
    j=step(reg,n)
    if manual:
        B=[band(m) for m in M];reg=[(1.0,1.0,1.0)]+[register(B[0],B[i],ay) for i in range(1,n)];fk=[1.0]*n
        for i,v in manual.items():
            for q in range(i,n):fk[q]=round(min(FK_MAX,max(1.0,1/v)),3)
        return fk,reg,'눈으로 정한 칸 배율 %s'%manual
    if j is None:return None,reg,'계단 없음'
    fk=[1.0]*n;last=reg[j][0]
    for i in range(j,n):
        s,b,o=reg[i]
        if b-o>=.03 and abs(s/last-1)<=.08 and b>=IOU_MIN:last=s
        fk[i]=round(min(FK_MAX,max(1.0,1/last)),3)
    return fk,reg,'%d칸부터 %.2f배로 다시 그림'%(j,reg[j][0])

def build(check=False):
    T=table();FK={};NOTE={};rep=[];seen={}
    for key in sorted(T):
        D=T[key];S=(D.get('sheets') or {}).get('death_side')
        if not S or not S.get('path') or not S.get('n'):continue
        p=S['path']
        if p in seen:continue
        fp=os.path.join(RT,p)
        if not os.path.exists(fp):rep.append('없음 %s %s'%(key,p));continue
        man=next((v for k,v in MANUAL.items() if key==k or key.startswith(k+'@')),None)
        fk,reg,why=death_fk(fp,int(S['n']),int(D.get('cell') or 512),S.get('feet'),D.get('foot') or 488,man);seen[p]=fk
        line='%-34s %-14s %s | %s'%(key[:34],(D.get('name') or '')[:14],' '.join('%.2f/%.2f'%(r[0],r[1]) for r in reg[1:]),why)
        if fk:FK[p]=fk;NOTE[p]=key;line+=' → fk '+','.join('%.3g'%v for v in fk)
        rep.append(line)
    data={'rev':'R1472-motion-1','fk':FK,'from':NOTE}
    if check:return data,rep
    js=("// R1472 모션 칸 크기 보정표 — scripts/r1472-motion-normalize.py 가 만든다(손으로 고치지 않는다).\n"
        "// 사용자 2026-12-11 \"둘다개선\": 한 시트 안에서 몸이 한 단계 작게 다시 그려진 칸(사념체 죽음 1칸부터 0.81~0.89배)을 시트 경로·칸별 배율 fk 로 적는다.\n"
        "// motion-r1472.js 가 읽고, mob-dir-art-r1377.js(R1435 칸 배율이 없는 시트)·mob-death-r462.js(죽음 칸)가 발 줄·가운데 기준으로 fk 배 해서 그린다. 그림 파일은 그대로.\n"
        "window.__STORYWORLD_MOTION_R1472_DATA__="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n")
    open(OUT,'w',encoding='utf8').write(js)
    os.makedirs(os.path.dirname(REP),exist_ok=True)
    head=['R1472 죽음 시트 칸 크기 계단 보고 (칸마다 0칸 대비 배율/겹침, 고친 시트는 → fk)','고친 시트 %d장 / 잰 죽음 시트 %d장'%(len(FK),len(seen)),'']
    open(REP,'w',encoding='utf8').write('\n'.join(head+rep)+'\n')
    print('\n'.join(head+[l for l in rep if '→' in l]))

def check():
    cur=None
    try:
        src=open(OUT,encoding='utf8').read();cur=json.loads(src.split('__STORYWORLD_MOTION_R1472_DATA__=',1)[1].rsplit(';',1)[0])
    except Exception as e:print('표를 못 읽음',e);sys.exit(1)
    bad=[]
    for p,fk in cur['fk'].items():
        if not os.path.exists(os.path.join(RT,p)):bad.append('시트 없음 '+p)
        if any(not(1.0<=v<=FK_MAX) for v in fk):bad.append('범위 밖 %s %s'%(p,fk))
        if fk and fk[0]!=1.0:bad.append('0칸은 기준(1) 이어야 함 '+p)
    new,rep=build(check=True)
    for p in sorted(set(new['fk'])|set(cur['fk'])):
        a=cur['fk'].get(p);b=new['fk'].get(p)
        if a is None or b is None or len(a)!=len(b) or any(abs(x-y)>.02 for x,y in zip(a,b)):bad.append('다시 잰 값과 다름 %s 표 %s 새로 %s'%(p,a,b))
    print('R1472 표 시트 %d장, 다시 잰 시트 %d장'%(len(cur['fk']),len(new['fk'])))
    if bad:print('\n'.join(bad));sys.exit(1)
    print('OK')

def sheet_report(path,n=None,kind=None,cell=512):
    A=alpha(path);W,H=A.size;cell=H if H in(256,384,512,768) else cell;n=n or max(1,W//cell)
    feet=[feet_of(A,i,cell) for i in range(n)];hs=[height_of(A,i,cell) for i in range(n)]
    ay=(feet[0] or cell*.95)*R/cell;M=[mask(A,i,cell) for i in range(n)]
    reg=[(1.0,1.0,1.0)]+[register(M[0],M[i],ay) for i in range(1,n)]
    print('%s  칸 %d  cell %d'%(os.path.basename(path),n,cell))
    print('  feet  '+','.join(str(f) for f in feet))
    print('  키px  '+','.join(str(h) for h in hs))
    print('  0칸대비 배율/겹침  '+'  '.join('%.2f/%.2f'%(r[0],r[1]) for r in reg))
    warn=[i for i in range(1,n) if reg[i][1]-reg[i][2]>=GAIN and abs(reg[i][0]-1)>.08]
    if warn:print('  ! 0칸보다 %s 칸이 다른 크기로 그려졌을 수 있음(자세 때문일 수도 — 그림을 열어 보기)'%','.join(map(str,warn)))
    fd=[f for f in feet if f is not None]
    if fd and max(fd)-min(fd)>16:print('  ! 발 줄이 칸마다 %dpx 넘게 오르내림(떠오르는 모션이 아니면 Dots 재요청)'%(max(fd)-min(fd)))
    if kind=='death' or (kind is None and 'death' in os.path.basename(path)):
        fk,_,why=death_fk(path,n,cell,feet,488);print('  죽음 계단: '+why+(' → fk '+','.join('%.3g'%v for v in fk) if fk else ''))

def main(a):
    if '--check' in a:check();return
    if '--sheet' in a:
        p=a[a.index('--sheet')+1];n=int(a[a.index('--n')+1]) if '--n' in a else None;k=a[a.index('--kind')+1] if '--kind' in a else None
        sheet_report(p,n,k);return
    if '--dir' in a:
        d=a[a.index('--dir')+1]
        for f in sorted(os.listdir(d)):
            if not re.search(r'\.(png|webp)$',f):continue
            m=re.search(r'(\d+)\.(png|webp)$',f);sheet_report(os.path.join(d,f),int(m.group(1)) if m and int(m.group(1))<=16 else None)
        return
    build()
if __name__=='__main__':main(sys.argv[1:])
