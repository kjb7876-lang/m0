import sys,os,math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np  # local tool only (not CI)
D,OUT=sys.argv[1],sys.argv[2]
# 중립초원 슬라임 r4(이미지 손질): 젤리 속에 삼킨 눈알(이토준지풍), 젤리는 더 탁하고 가장자리 짙게
# r4c(QA 11-30 8.65): '붙인 만화 눈' → 누런 흰자·핏줄·신경 꼬리, 젤리 막이 30~40% 덮고 굴절로 살짝 어긋남.
#   공격 칸에서도 눈 개수 그대로(몸이 얇아지면 가장 가까운 몸속 자리로 밀림), 동공 확대가 보이게. 뒤 방향 큰 그림자에 붉은 동공 기운.
EYES=[(.30,.66,.95),(.55,.52,1.55),(.78,.72,.8)]
def eye(dr,cx,cy,r,dirx,wide,seed):
    rng=np.random.default_rng(seed)
    # 신경 꼬리(눈 뒤로 끌림): 반대쪽 아래로 가늘어지는 붉은 갈색 줄
    tx=-1 if dirx>=0 else 1
    for k in range(10):
        t=k/9; x=cx+tx*r*(1.0+1.6*t); y=cy+r*(.25+.5*t)+math.sin(t*5+seed)*r*.18; w=max(1,round(r*.32*(1-t)))
        dr.ellipse((x-w,y-w,x+w,y+w),fill=(110,40,34,230))
    ry=r*(.8 if not wide else .96)
    dr.ellipse((cx-r,cy-ry,cx+r,cy+ry),fill=(214,198,140,255),outline=(70,52,26,255),width=max(1,round(r*.1)))
    for k in range(5):  # 핏줄
        a=rng.random()*math.tau; x0,y0=cx+math.cos(a)*r*.95,cy+math.sin(a)*ry*.95
        x1,y1=cx+math.cos(a+.3)*r*.45,cy+math.sin(a+.3)*ry*.45
        dr.line((x0,y0,(x0+x1)/2+rng.normal()*r*.08,(y0+y1)/2,x1,y1),fill=(168,40,32,220),width=max(1,round(r*.07)))
    ir=r*.55; ix=cx+dirx*r*.3
    dr.ellipse((ix-ir,cy-ir,ix+ir,cy+ir),fill=(92,46,24,255))
    pr=ir*(.42 if not wide else .86); dr.ellipse((ix-pr,cy-pr,ix+pr,cy+pr),fill=(10,6,4,255))
    hr=max(1.5,r*.13); dr.ellipse((ix-ir*.5-hr,cy-ir*.5-hr,ix-ir*.5+hr,cy-ir*.5+hr),fill=(250,248,230,230))
def spot(core,cx,cy):
    h,w=core.shape; ix,iy=int(cx),int(cy)
    if 0<=iy<h and 0<=ix<w and core[iy,ix]: return cx,cy
    ys,xs=np.nonzero(core)
    if not len(xs): return None
    j=np.argmin((xs-cx)**2+(ys-cy)**2); return float(xs[j]),float(ys[j])
def proc(c,view,wide,seed):
    A=c.getchannel('A'); a=np.asarray(A)>60
    bb=Image.fromarray((a*255).astype(np.uint8)).getbbox()
    if not bb: return c
    x0,y0,x1,y1=bb; W,H=x1-x0,y1-y0
    solid=np.asarray(A)>200  # 반투명 틈(벌린 입)은 몸으로 치지 않음
    core=np.asarray(Image.fromarray((solid*255).astype(np.uint8)).filter(ImageFilter.MinFilter(15)))>0
    rgb=ImageEnhance.Color(c.convert('RGB')).enhance(.85); rgb=ImageEnhance.Contrast(rgb).enhance(1.12)
    edge=np.asarray(Image.fromarray((core*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255
    arr=np.asarray(rgb).astype(np.float32)*(.72+.28*edge)[...,None]
    body=Image.merge('RGBA',(*Image.fromarray(arr.clip(0,255).astype(np.uint8)).split(),A))
    lay=Image.new('RGBA',c.size,(0,0,0,0)); dr=ImageDraw.Draw(lay)
    base=max(14,min(W,max(H,W*.45))*.15)*(1.12 if wide else 1)
    dirx={'side':1,'up':0,'down':0}[view]
    used=[]
    for idx,(u,v,s) in enumerate(EYES):
        p=spot(core,x0+u*W,y0+v*H)
        if not p: continue
        cx,cy=p; r=base*s
        if wide: cx+=(idx-1)*r*.25  # 공격 때 젤리 속에서 밀려 흐름
        # 몸 안에 들어가는 가장 큰 크기와 자리 찾기(벌린 입·얇아진 몸에서 잘리지 않게, 개수는 그대로)
        sm=Image.fromarray((solid*255).astype(np.uint8)); best=None
        for f in (1,.85,.72,.6,.5):
            rr=r*f; k=int(rr*1.7)|1
            er=np.asarray(sm.filter(ImageFilter.MinFilter(min(k,61))))>0
            for (ox,oy) in used: er[max(0,int(oy-rr*1.6)):int(oy+rr*1.6),max(0,int(ox-rr*1.8)):int(ox+rr*1.8)]=False
            q=spot(er,cx,cy)
            if q and math.hypot(q[0]-cx,q[1]-cy)<W*.22: best=(q[0],q[1],rr); break
        if not best: continue
        cx,cy,r=best; used.append((cx,cy))
        if view=='up':
            dr.ellipse((cx-r,cy-r*.7,cx+r,cy+r*.7),fill=(24,28,12,170))
            if idx==1: dr.ellipse((cx-r*.35,cy-r*.3,cx+r*.35,cy+r*.3),fill=(150,24,20,150))  # 붉은 동공 기운
        else: eye(dr,cx,cy,r,dirx,wide,seed*7+idx)
    # 젤리 막이 눈을 덮음: 굴절로 살짝 흐리고 어긋나게, 젤리 색 35% 덮기
    lay=lay.filter(ImageFilter.GaussianBlur(.9)); la=np.asarray(lay).astype(np.float32)
    sh=np.roll(la,2,axis=1); la[...,:3]=la[...,:3]*.8+sh[...,:3]*.2
    al=la[...,3:4]/255
    out=np.asarray(body).astype(np.float32)
    mix=la[...,:3]*.65+out[...,:3]*.35  # 젤리 색 35%
    out[...,:3]=out[...,:3]*(1-al)+mix*al
    return Image.fromarray(out.clip(0,255).astype(np.uint8),'RGBA')
for k in ['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6','idle_side4']:
    im=Image.open(f'{D}/SW-2D-R1395_099_{k}_r3.png').convert('RGBA'); n=im.size[0]//512; o=Image.new('RGBA',im.size,(0,0,0,0))
    view=k.split('_')[1].rstrip('0123456789')
    for i in range(n):
        c=im.crop((i*512,0,i*512+512,512)); o.paste(proc(c,view,k.startswith('atk') and i in (3,4),i+1),(i*512,0))
    o.save(f'{OUT}/SW-2D-R1395_099_{k}_r4.png'); print(k)
