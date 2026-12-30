#!/usr/bin/env python3
"""R4000 게임 이름 붓글씨 — 合一(첫 화면)과 진명 合一夢世(본편을 모두 깬 뒤), 그리고 획을 하나씩 쓰는 연출용 조각.

한자는 글꼴이 아니라 이 파일이 획의 뼈대(CHARS)와 붓털 모형(stroke)으로 직접 그린다. 그래서 획마다 따로 떼어 쓰는 순서대로 움직일 수 있다.
한글 곁글씨(East Sea Dokdo)와 낙관 글자(Yuji Boku)만 글꼴을 쓴다(둘 다 SIL OFL 1.1, google/fonts).
  python3 scripts/build-true-name-r4000.py <글꼴 폴더> [미리보기.png]
만드는 것: r96/runtime-text/assets/r4000/{logo,logo-true,strokes}.webp · strokes.json(코드에 넣는 자리표) · index.json
"""
import sys, json, hashlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'r96/runtime-text/assets/r4000'
FD = Path(sys.argv[1])

# ── 붓 ──
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
class Noise:
    def __init__(s,seed):s.r=np.random.default_rng(seed)
    def tex(s,nu,ns,su,ss):
        a=gaussian_filter(s.r.standard_normal((nu,ns)),(su,ss),mode='wrap');return (a-a.mean())/a.std()
def stroke(size,pts,seed,dry=(0.,.35),end='dry',start='round',S=1.,rag=1.,edge=1.):
    """pts: (x,y,반폭). dry: 처음·끝의 마른 정도. 한 획의 알파와 진행도(0~1)를 돌려준다."""
    n=Noise(seed);p=np.array(pts,float)*S
    k=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]
    L=k[-1];ext=.0
    cs=CubicSpline(k,p[:,:2],bc_type='natural') if len(p)>2 else None
    M=int(max(200,L*1.2));t=np.linspace(0,L,M)
    P=cs(t) if cs is not None else p[0,:2]+(p[1,:2]-p[0,:2])*(t/L)[:,None]
    from scipy.interpolate import PchipInterpolator
    W=PchipInterpolator(k,p[:,2])(t)
    # 양 끝을 곧게 늘려 붓 머리와 갈라진 꼬리를 그릴 자리를 만든다
    e=int(W.max()*2.2/(L/M))+2;d0=P[0]-P[3];d0/=np.hypot(*d0)+1e-9;d1=P[-1]-P[-4];d1/=np.hypot(*d1)+1e-9;ds=L/M
    P=np.vstack([P[0]+d0*ds*np.arange(e,0,-1)[:,None],P,P[-1]+d1*ds*np.arange(1,e+1)[:,None]]);T=np.r_[-ds*np.arange(e,0,-1),t,L+ds*np.arange(1,e+1)];W=np.r_[np.full(e,W[0]),W,np.full(e,W[-1])]
    g=np.gradient(P,axis=0);g/=np.hypot(*g.T)[:,None]+1e-9;nx,ny=-g[:,1],g[:,0]
    H,Wd=size;R=W.max()*1.7+6;x0,y0=np.maximum(0,(P.min(0)-R)).astype(int);x1,y1=np.minimum([Wd,H],(P.max(0)+R)).astype(int)
    yy,xx=np.mgrid[y0:y1,x0:x1];q=np.c_[xx.ravel(),yy.ravel()].astype(float)
    dist,i=cKDTree(P).query(q,distance_upper_bound=R);ok=np.isfinite(dist);i=np.where(ok,i,0)
    dv=q-P[i];u=(dv[:,0]*nx[i]+dv[:,1]*ny[i])/W[i];s=T[i];w=W[i];wm=W.max()
    # 결: 붓털마다 가는 줄, 길이 방향으로 아주 천천히 변함
    nu,ns=240,900;hair=n.tex(nu,ns,1.0,46)*.62+n.tex(nu,ns,2.6,90)*.62+n.tex(nu,ns,.6,9)*.22;big=n.tex(nu,ns,26,60)
    uu=(np.clip(u,-1.6,1.6)+1.6)/3.2*(nu-1);sc=(s/max(L,1)*.5+.25)*(ns-1)
    hv=map_coordinates(hair,[uu,sc],order=1);bv=map_coordinates(big,[uu,sc],order=1)
    f=np.clip(s/L,0,1);D=dry[0]+(dry[1]-dry[0])*f**1.35
    thr=2.6-3.4*np.clip(D+.16*bv*np.clip(D*3,0,1),0,1.1)-.55*np.clip(D*2,0,1)*np.abs(np.clip(u,-1,1))**2
    a=1-sm(-.28,.28,hv-thr)
    # 가장자리: 고른 물결 + 종이에 걸린 잔 거스러미
    en=gaussian_filter1d(n.r.standard_normal((2,ns)),16,axis=1);en/=en.std();fn=gaussian_filter1d(n.r.standard_normal((2,ns)),2.2,axis=1);fn/=fn.std()
    e2=gaussian_filter1d(n.r.standard_normal((2,ns)),55,axis=1);e2/=e2.std()
    side=(u>0).astype(int);ed=map_coordinates(en,[side,sc],order=1)*.018*edge+map_coordinates(e2,[side,sc],order=1)*.045*edge+map_coordinates(fn,[side,sc],order=1)*(.010+.055*D)*edge
    px=1.1/np.maximum(w,1);a*=1-sm(1+ed-px,1+ed+px,np.abs(u))
    # 처음과 끝: 붓털마다 닿고 떨어지는 자리가 다르다
    b0=gaussian_filter1d(n.r.standard_normal(nu),13);b0/=b0.std();b3=gaussian_filter1d(n.r.standard_normal(nu),2.4);b3/=b3.std();b1=gaussian_filter1d(n.r.standard_normal(nu),1.6);b1/=b1.std();b2=gaussian_filter1d(n.r.standard_normal(nu),9);b2/=b2.std()
    iu=np.clip(uu.astype(int),0,nu-1);cu=np.clip(np.abs(u),0,1);round_=1-np.sqrt(1-cu**2)
    if start=='round':st=-W[e]*(.55-.75*round_)+b0[iu]*W[e]*.10
    elif start=='chisel':st=W[e]*(.42*np.clip(u,-1,1))-W[e]*.55+.62*W[e]*cu**3.2+b0[iu]*W[e]*.05+b3[iu]*W[e]*.022
    else:st=b1[iu]*W[e]*.5
    we=W[e+M-1]
    if end=='dry':en_=L-rag*wm*(.9+.75*np.abs(b1[iu])+.55*b2[iu]+.7*cu**2)+wm*.9
    elif end=='blunt':en_=L+we*(.5-.85*round_)+b0[iu]*we*.10+b3[iu]*we*(.03+.30*dry[1])
    else:en_=L+we*.6*(1-cu)
    aa=1.2;a*=sm(st-aa,st+aa,s)*(1-sm(en_-aa,en_+aa,s))
    a=np.where(ok,a,0);A=np.zeros((H,Wd),np.float32);Fm=np.zeros((H,Wd),np.float32)
    A[y0:y1,x0:x1]=a.reshape(yy.shape);Fm[y0:y1,x0:x1]=np.where(ok,f,0).reshape(yy.shape)
    return A,Fm
# ── 글자 뼈대 ──
# 한 획 = (점들[(x,y,반폭)], 옵션). 1000×1000 칸, 넘쳐도 된다. 획 순서대로.
CHARS={
'合':[
 ([(548,10,20),(520,75,50),(440,240,50),(300,420,40),(130,560,26),(-30,650,9)],dict(dry=(.02,.55),end='dry',start='chisel')),
 ([(505,150,16),(600,300,30),(730,440,50),(870,545,74),(975,590,56),(1075,590,8)],dict(dry=(.0,.42),end='taper',start='round')),
 ([(368,530,28),(470,518,22),(588,500,28)],dict(dry=(0,.3),end='blunt',start='chisel')),
 ([(262,690,34),(286,810,34),(318,985,28)],dict(dry=(0,.22),end='blunt',start='chisel')),
 ([(272,722,22),(460,698,22),(640,674,32),(712,686,44),(706,776,40),(676,880,34),(650,985,22)],dict(dry=(.05,.42),end='blunt',start='round')),
 ([(322,944,22),(470,928,22),(668,912,30)],dict(dry=(.05,.4),end='blunt',start='round')),
],
'一':[
 ([(20,470,50),(80,545,96),(250,556,76),(520,520,68),(790,478,84),(930,482,104),(1050,560,34)],dict(dry=(.06,.80),end='dry',start='chisel')),
],
'夢':[
 ([(120,175,22),(300,150,27),(560,118,24),(800,92,36),(880,108,18)],dict(dry=(0,.5),end='blunt',start='chisel')),
 ([(350,20,34),(372,110,33),(398,232,16)],dict(dry=(0,.2),end='taper',start='chisel')),
 ([(668,-10,38),(645,90,33),(600,215,12)],dict(dry=(0,.35),end='taper',start='chisel')),
 ([(232,268,32),(255,350,31),(290,452,24)],dict(dry=(0,.15),end='blunt',start='chisel')),
 ([(245,296,20),(480,272,22),(720,250,30),(785,268,40),(765,350,33),(735,432,22)],dict(dry=(0,.35),end='blunt',start='round')),
 ([(415,300,21),(425,360,21),(432,425,18)],dict(dry=(0,.15),end='blunt',start='round')),
 ([(588,285,21),(586,350,21),(578,412,18)],dict(dry=(0,.15),end='blunt',start='round')),
 ([(285,440,20),(500,424,20),(738,412,24)],dict(dry=(.05,.35),end='blunt',start='round')),
 ([(142,482,18),(132,560,36),(72,668,8)],dict(dry=(0,.2),end='taper',start='round')),
 ([(150,556,24),(400,528,25),(700,496,32),(905,480,46),(935,512,40),(880,585,20),(822,632,4)],dict(dry=(.04,.4),end='taper',start='round')),
 ([(502,560,34),(450,650,33),(340,752,20),(222,822,5)],dict(dry=(0,.35),end='taper',start='chisel')),
 ([(440,668,22),(580,648,26),(705,632,42),(690,720,48),(585,850,46),(400,972,32),(170,1062,10)],dict(dry=(.0,.72),end='dry',start='round')),
 ([(425,735,14),(500,790,32),(560,838,30)],dict(dry=(0,.1),end='blunt',start='round')),
],
'世':[
 ([(-20,440,30),(60,470,46),(330,425,36),(640,378,38),(900,342,54),(1005,375,20)],dict(dry=(.02,.55),end='blunt',start='chisel')),
 ([(500,90,42),(512,240,42),(505,420,36),(500,628,26)],dict(dry=(0,.35),end='blunt',start='chisel')),
 ([(770,20,48),(765,190,46),(745,400,38),(722,620,26)],dict(dry=(0,.42),end='blunt',start='chisel')),
 ([(495,602,20),(600,594,20),(730,582,24)],dict(dry=(.05,.3),end='blunt',start='round')),
 ([(225,195,40),(243,400,42),(248,650,40),(262,850,42),(330,905,46),(560,888,38),(800,856,48),(925,868,22)],dict(dry=(0,.58),end='blunt',start='chisel')),
]}

B={'合':1.30,'一':1.0,'夢':1.14,'世':1.24}
CHARS={k:[([(x,y,w*B[k]) for x,y,w in p],o) for p,o in v] for k,v in CHARS.items()}

# ── 두 이름의 짜임(1400×455 칸, 예전 제목 그림과 같은 크기라 화면 배치가 그대로다) ──
Q=2;W,H=1400,455
def chars_at(lay):
    out=[]
    for ch,x,y,s,seed in lay:
        for k,(p,o) in enumerate(CHARS[ch]):
            a,f=stroke((H*Q,W*Q),[(px+x/s,py+y/s,w) for px,py,w in p],seed=seed+k,S=s*Q,**o);out.append((ch,k,a,f))
    return out
def text(t,size,x,y,font='EastSeaDokdo-Regular.ttf',sp=0):
    im=Image.new('L',(W*Q,H*Q),0);d=ImageDraw.Draw(im);f=ImageFont.truetype(str(FD/font),int(size*Q));cx=x*Q
    for c in t:d.text((cx,y*Q),c,font=f,fill=255);cx+=d.textlength(c,font=f)+sp*Q
    return np.asarray(im,np.float32)/255
def seal(chars,w,h,rot=-4,seed=5):
    k=4;W_,H_=int(w*Q*k),int(h*Q*k);im=Image.new('L',(W_,H_),0);d=ImageDraw.Draw(im);m=int(W_*.035);d.rounded_rectangle((m,m,W_-m,H_-m),W_*.09,fill=255)
    tx=Image.new('L',(W_,H_),0);td=ImageDraw.Draw(tx);cols=1 if len(chars)==2 else 2;cw=W_*(.86/cols);chh=H_*.44;fs=int(min(cw,chh)*1.08);f=ImageFont.truetype(str(FD/'YujiBoku-Regular.ttf'),fs)
    order=[(0,0),(0,1)] if cols==1 else [(1,0),(1,1),(0,0),(0,1)]  # 세로쓰기: 오른쪽 줄부터
    for c,(cx,cy) in zip(chars,order):
        l,t,r,b=f.getbbox(c);X=W_*.07+cw*(cx+.5)-(l+r)/2;Y=H_*.06+chh*(cy+.5)-(t+b)/2;td.text((X,Y),c,font=f,fill=255,stroke_width=int(fs*.014),stroke_fill=255)
    sz=(int(w*Q),int(h*Q));a,g=[np.asarray(z.resize(sz,Image.LANCZOS),np.float32)/255 for z in (im,tx)]
    r=np.random.default_rng(seed);n=gaussian_filter(r.standard_normal(a.shape),1.1*Q);n/=n.std();n2=gaussian_filter(r.standard_normal(a.shape),9*Q);n2/=n2.std()
    a=a*(1-sm(1.5,2.2,n+n2*.5)*.85);col=np.array([182,30,34.])*(1-g[...,None])+np.array([255,238,214.])*g[...,None]
    return Image.fromarray(np.dstack([col,a*255]).clip(0,255).astype('uint8'),'RGBA').rotate(rot,Image.BICUBIC,expand=True)
YY=np.linspace(0,1,H*Q)[:,None];KK=np.clip((YY-.30)/.62,0,1)[...,None]
INK=np.broadcast_to(np.array([255,249,236.])*(1-KK)+np.array([222,176,110.])*KK,(H*Q,W*Q,3))  # 위는 뼈빛, 아래는 잿불이 비친 금빛(예전 제목 글씨와 같은 결)
rgba=lambda A:Image.fromarray(np.dstack([INK,A*255]).clip(0,255).astype('uint8'),'RGBA')
def layers(spec):
    """이름 하나를 이루는 조각들: (종류, 이름, 1배 칸 좌표의 그림)"""
    out=[(ch,k,rgba(a)) for ch,k,a,f in chars_at(spec['lay'])]
    out.append(('hangul','',rgba(text(*spec['hang'][0],**spec['hang'][1])*.96)))
    c,w,h,x,y=spec['sl'];z=Image.new('RGBA',(W*Q,H*Q),(0,0,0,0));z.alpha_composite(seal(c,w,h),(int(x*Q),int(y*Q)));out.append(('seal','',z));return out
def flat(L):
    im=Image.new('RGBA',(W*Q,H*Q),(0,0,0,0))
    for *_,g in L:im.alpha_composite(g)
    return im.resize((W,H),Image.LANCZOS)
BASE=dict(lay=[('合',24,8,.415,7),('一',478,-62,.52,107)],hang=(('합일',150,566,262),dict(sp=6)),sl=('合一',66,118,772,298))
TRUE=dict(lay=[('合',14,40,.330,7),('一',356,-12,.340,107),('夢',692,36,.350,207),('世',1052,44,.326,307)],hang=(('합일몽세',88,372,274),dict(sp=2)),sl=('合一夢世',92,92,604,286))
# ── 흩어진 금빛 획(정본 최종장: "단순한 테두리 장식이라 여겨 미처 읽지 않았던 … 흩어져 있던 금빛 획들이 하나로 모이더니 '몽세(夢世)'가 되었다") ──
# 夢世의 열여덟 획을 그대로 쓰되, 一 의 붓끝에서 튀어 날리는 금빛 조각으로 흩어 둔다. 본편을 깨기 전에는 읽을 수 없다. 값 = 획 → (흐름 위의 자리 0~1, 흐름에서 옆으로 비킴 -1~1, 크기, 흐름 각에서 더 돌림)
GOLD=((204,142,56),(230,176,78),(255,241,204));FLOW=((900,372),(1110,372),(1210,190),(1340,48))  # 베지에
SCAT={('夢',5):(.05,.1,.60,6),('夢',9):(.13,-.35,.34,-5),('夢',12):(.17,.45,.50,8),('世',0):(.30,.10,.42,-4),('夢',1):(.31,.95,.36,10),('夢',4):(.42,-.62,.38,5),('世',3):(.44,.72,.48,-8),
 ('夢',11):(.53,.02,.36,6),('夢',2):(.56,-1.0,.36,-6),('世',2):(.60,.92,.40,4),('夢',7):(.66,-.45,.44,-4),('夢',10):(.71,.40,.40,8),('夢',8):(.77,1.0,.40,-6),('夢',0):(.79,-.10,.42,2),('夢',3):(.84,-.85,.36,6),
 ('世',1):(.88,.55,.38,-5),('世',4):(.91,-.30,.30,4),('夢',6):(.95,.25,.58,0)}
def leaf(g,ang):
    """조각 한 점의 금빛: 붓을 댄 쪽은 짙은 금, 뗀 끝은 이름 글씨의 뼈빛. 이름과 같은 붓으로 그린 것으로 읽히게(코드의 gild 와 같은 값)"""
    w,h=g.size;c,s_=np.cos(np.radians(ang)),np.sin(np.radians(ang));R=(abs(w*c)+abs(h*s_))/2;yy,xx=np.mgrid[0:h,0:w];t=np.clip(((xx-w/2)*c+(yy-h/2)*s_)/R/2+.5,0,1)
    col=np.dstack([np.interp(t,(0,.5,1),[z[i] for z in GOLD]) for i in range(3)]);im=Image.fromarray(np.dstack([col,np.asarray(g.getchannel('A'))]).astype('uint8'),'RGBA');return im
def scatter(ch,k):
    """획 하나의 흩어진 자리: 가운데 x·y, 크기, 돌린 각(도), 짙기. 획의 긴 방향이 흐름을 따라 눕고, 멀리 날릴수록 옅다."""
    t,side,sc,add=SCAT[ch,k];P=np.array(FLOW,float);u=1-t;c=u**3*P[0]+3*u*u*t*P[1]+3*u*t*t*P[2]+t**3*P[3];d=3*u*u*(P[1]-P[0])+6*u*t*(P[2]-P[1])+3*t*t*(P[3]-P[2]);d/=np.hypot(*d);n=np.array([-d[1],d[0]]);c=c+n*side*(26+t*64)
    p=CHARS[ch][k][0];ang=np.degrees(np.arctan2(p[-1][1]-p[0][1],p[-1][0]-p[0][0]));rot=(np.degrees(np.arctan2(d[1],d[0]))+add-ang+180)%360-180
    return [round(float(c[0]),1),round(float(c[1]),1),sc,round(float(rot),1),round(.98-.20*t,2),round(float(ang),1)]
def gild(items):
    im=Image.new('RGBA',(W*Q,H*Q),(0,0,0,0))
    for it in items:
        if 'far' not in it:continue
        x,y,sc,rot,ga,ang=it['far'];g=leaf(it['g'],ang);g.putalpha(g.getchannel('A').point(lambda v:int(v*ga)))
        g=g.resize((max(1,int(g.width*sc)),max(1,int(g.height*sc))),Image.LANCZOS).rotate(-rot,Image.BICUBIC,expand=True);im.alpha_composite(g,(max(0,int(x*Q-g.width/2)),max(0,int(y*Q-g.height/2))))
    return im
# ── 획 조각을 한 장에 모으기 ──
def pack(items,width=2048,pad=3):
    items=sorted(items,key=lambda i:-i['g'].height);x=y=row=0
    for it in items:
        g=it['g']
        if x+g.width+pad>width:x=0;y+=row+pad;row=0
        it['u'],it['v']=x,y;x+=g.width+pad;row=max(row,g.height)
    im=Image.new('RGBA',(width,y+row),(0,0,0,0))
    for it in items:im.paste(it['g'],(it['u'],it['v']))
    return im
def crop(g):
    b=g.getbbox();b=(max(0,b[0]-1),max(0,b[1]-1),min(g.width,b[2]+1),min(g.height,b[3]+1));return g.crop(b),b
def main():
    OUT.mkdir(parents=True,exist_ok=True);lb,lt=layers(BASE),layers(TRUE)
    flat(lt).save(OUT/'logo-true.webp',quality=90,method=6,alpha_quality=95)
    items=[]
    for tag,L in (('true',lt),('base',[z for z in lb if z[0] in('hangul','seal')])):
        for kind,name,g in L:
            c,b=crop(g);it=dict(g=c,x=b[0]/Q,y=b[1]/Q,w=c.width,h=c.height,set=tag,kind=kind,name=name);items.append(it)
            if (kind,name) in SCAT:it['far']=scatter(kind,name)
    flat([('gold','',gild(items))]+lb).save(OUT/'logo.webp',quality=90,method=6,alpha_quality=95)
    order=list(items);atlas=pack(items);atlas.save(OUT/'strokes.webp',quality=86,method=6,alpha_quality=90)
    D=dict(size=[W,H],q=Q,chars={ch:dict(base=next(([x,y,s] for c,x,y,s,_ in BASE['lay'] if c==ch),None),true=next([x,y,s] for c,x,y,s,_ in TRUE['lay'] if c==ch)) for ch in CHARS},
      parts=[[it['set'][0],it['kind'],it['name'],it['u'],it['v'],it['w'],it['h'],it['x'],it['y']]+([it['far']] if 'far' in it else []) for it in order])
    (OUT/'strokes.json').write_text(json.dumps(D,ensure_ascii=False,separators=(',',':')))
    js=ROOT/'r96/client-source/true-name-r4000.js'
    if js.exists():
        import re
        t=js.read_text();js.write_text(re.sub(r'/\*DATA\*/.*?/\*END\*/',lambda _:'/*DATA*/'+json.dumps(D,ensure_ascii=False,separators=(',',':'))+'/*END*/',t,count=1,flags=re.S))
    sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
    use={'logo.webp':'첫 화면 게임 이름 合一(합일)','logo-true.webp':'본편을 모두 깬 뒤의 첫 화면 이름 合一夢世(합일몽세)','strokes.webp':'진명을 한 획씩 쓰는 연출 조각','strokes.json':'조각 자리표(코드 안에도 같은 값)'}
    fonts=[('EastSeaDokdo-Regular.ttf','eastseadokdo','한글 곁글씨'),('YujiBoku-Regular.ttf','yujiboku','낙관 글자')]
    (OUT/'index.json').write_text(json.dumps({'round':'R4000','note':'한자 획은 scripts/build-true-name-r4000.py 가 직접 그린 그림(글꼴 아님). 글꼴은 곁글씨와 낙관에만 썼고 모두 SIL OFL 1.1.',
      'files':[{'file':f,'use':u,'source':'scripts/build-true-name-r4000.py','bytes':(OUT/f).stat().st_size,'sha256':sha(OUT/f)} for f,u in use.items()],
      'fonts':[{'file':f,'use':u,'sha256':sha(FD/f),'url':'https://raw.githubusercontent.com/google/fonts/main/ofl/'+k+'/'+f} for f,k,u in fonts]},ensure_ascii=False,indent=1)+'\n')
    for f in use:print(f,(OUT/f).stat().st_size)
    print('atlas',atlas.size)
    if len(sys.argv)>2:
        bg=Image.new('RGB',(1460,1130),(16,12,16))
        for i,f in enumerate(('logo.webp','logo-true.webp')):
            m=Image.open(OUT/f);bg.paste(m,(30,20+i*480),m);m=m.resize((300,98),Image.LANCZOS);bg.paste(m,(30+i*400,1010),m)
        bg.save(sys.argv[2])
if __name__=='__main__':main()
