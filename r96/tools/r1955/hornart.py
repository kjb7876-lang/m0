"""원화에서 뜨는 그림판: 나팔 몸통 타일(종이·천을 지우고 메움), 늘어진 천, 종이, 빨려 드는 조각."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
from horngeo import *
from piece import poly,dense,quilt
from gcut import capsule
import cv2,os,pickle,hashlib
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,label as cc,binary_fill_holes
from paths955 import OUT,ART,SRC,SHEET,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
_c={}
def art(n):
    if n not in _c:_c[n]=np.asarray(Image.open(f'{ART}/{n}.png').convert('RGBA')).astype(np.float32).copy()
    return _c[n]
def resz(a,k,q=cv2.INTER_AREA):return cv2.resize(a,(max(4,round(a.shape[1]*k)),max(4,round(a.shape[0]*k))),interpolation=q)
# ================= 나팔 몸통 타일: 불투명 네모. 나팔 밖은 가장자리 색을 번지게 =================
TILE=dict(hS0=('S',(120,350,1040,1030),.60),hS1=('S',(745,430,1930,1705),.60),hF0=('F',(605,255,958,662),.76),hF1=('F',(345,560,1210,1480),.70),hB0=('B',(596,805,906,1475),.78),hB1=('B',(362,255,1132,985),.74))
PAPER=dict(pS0=('S',[(1180,1235),(1255,1230),(1262,1300),(1290,1360),(1375,1425),(1385,1470),(1330,1452),(1255,1430),(1210,1370)]),pS1=('S',[(1360,1418),(1400,1430),(1440,1452),(1484,1436),(1502,1468),(1532,1483),(1560,1503),(1602,1520),(1590,1533),(1540,1536),(1504,1550),(1440,1538),(1412,1506),(1382,1456)]),pS2=('S',[(1612,1214),(1670,1232),(1720,1246),(1792,1224),(1784,1250),(1762,1276),(1724,1346),(1682,1457),(1668,1442),(1652,1413),(1598,1409),(1565,1397),(1493,1385),(1550,1337),(1592,1291)]),pS3=('S',[(1675,1160),(1740,1125),(1775,1020),(1775,960),(1800,965),(1845,1050),(1830,1150),(1780,1195)]),
    pF0=('F',[(445,1045),(480,1050),(518,1025),(530,1090),(550,1160),(600,1190),(612,1255),(560,1215),(500,1205),(460,1140)]),pF1=('F',[(615,1215),(660,1245),(765,1265),(790,1320),(840,1365),(830,1380),(720,1370),(650,1335),(640,1290)]),pF2=('F',[(770,1240),(850,1200),(900,1110),(920,1100),(990,1140),(1090,1155),(1060,1195),(1010,1240),(965,1330),(930,1295),(840,1265)]),pF3=('F',[(970,1090),(1040,1060),(1055,950),(1080,945),(1125,1000),(1115,1080),(1060,1115)]))
def inside(v,s=.985):
    H,W=art(v).shape[:2];c,a,b,w,sl,Q=inner(v,np.array([0.]));y,x=np.mgrid[0:H,0:W];d=np.stack([x-c[0,0],y-c[0,1]],-1);u=(d@a[0])/(a[0]@a[0]);w=(d@b[0])/(b[0]@b[0]);return np.hypot(u,w)<s
def paper_mask(n):
    v,P=PAPER[n];a=art(v);L=a[...,:3].mean(-1);m=(L>(74 if n[2]=='3' else 98))&(a[...,0]-a[...,2]>(15 if n[2]=='3' else 22))&(poly(P,L.shape)>.5)&inside(v);r=15 if v=='S' else 13;k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));m=cv2.morphologyEx(np.pad(m.astype(np.uint8),30),cv2.MORPH_CLOSE,k)[30:-30,30:-30]>0;m=binary_fill_holes(m);l,_=cc(m);z=np.bincount(l.ravel());z[0]=0;m=l==z.argmax();return m&inside(v)
def tile(n):
    v,(x0,y0,x1,y1),k=TILE[n];a=art(v);sil=hull(v,a.shape[:2],grow=-5.)&(a[...,3]>220);c=a[...,:3].copy();fix=np.zeros(sil.shape,bool);sh=np.zeros(sil.shape,bool)
    if v+'1'==n[1:] and v!='B':
        for q in PAPER:
            if PAPER[q][0]==v:m=paper_mask(q);fix|=cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(43,43)))>0;sh|=cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(85,85)))>0
        fix&=inside(v,1.0)
    c=c[y0:y1,x0:x1];s=sil[y0:y1,x0:x1];f=fix[y0:y1,x0:x1];h=sh[y0:y1,x0:x1]
    i=edt(~s,return_distances=False,return_indices=True);c=c[i[0],i[1]];c=resz(c,k)
    if f.any():   # 종이가 붙어 있던 자리: 옆의 붓결을 이어 붙여 메운다
        f=cv2.resize(f.astype(np.uint8),(c.shape[1],c.shape[0]))>0;h=cv2.resize(h.astype(np.uint8),(c.shape[1],c.shape[0]))>0;I=cv2.resize(inside(v,.95)[y0:y1,x0:x1].astype(np.uint8),(c.shape[1],c.shape[0]))>0;L=c.mean(-1);ok=I&~f&~h
        o=quilt(c,ok|(~I),f,b=30,step=13,src=ok,near=.004);lo=cv2.GaussianBlur(np.where(ok[...,None],c,0),(0,0),24)/np.maximum(cv2.GaussianBlur(ok.astype(np.float32),(0,0),24),1e-4)[...,None];lq=cv2.GaussianBlur(o,(0,0),14);g=np.where(I[...,None],o-lq*.85+lo*.85,c)
        # 종이 그림자(둘레의 어두운 번짐)도 옅게 걷어 낸다
        w=np.clip(edt(f)/9,0,1)[...,None].astype(np.float32)*I[...,None];c=c*(1-w)+np.clip(g,0,255)*w
    return np.clip(c,0,255)
def tiles():
    o={}
    for n in TILE:
        f=OUT+f'/cache/{n}_{hashlib.md5(str((TILE[n],PAPER,VIEW[TILE[n][0]],'v3')).encode()).hexdigest()[:8]}.npy'
        if os.path.exists(f):o[n]=np.load(f)
        else:o[n]=tile(n);np.save(f,o[n].astype(np.float32))
    return o
def tuv(n,px):
    """그림 칸 → 타일 안 비율"""
    v,(x0,y0,x1,y1),k=TILE[n];p=np.asarray(px,float);return np.clip((p[...,0]-x0)/(x1-x0),.002,.998),np.clip((p[...,1]-y0)/(y1-y0),.002,.998)
# ================= 오려 낸 조각 =================
def cut(a,m,k,ink=2.2,pad=4,dark=None,name=''):
    """가림판 m 대로 오린다: 가장자리 색은 속에서 번지게, 둘레 한 줄은 먹으로 살짝 누른다. k 배로 줄인다"""
    ys,xs=np.where(m);y0,y1,x0,x1=max(ys.min()-pad,0),min(ys.max()+pad+1,m.shape[0]),max(xs.min()-pad,0),min(xs.max()+pad+1,m.shape[1]);c=a[y0:y1,x0:x1,:3].copy();s=m[y0:y1,x0:x1];al=a[y0:y1,x0:x1,3]
    good=s&(al>235);good=good if good.any() else s;i=edt(~good,return_distances=False,return_indices=True);c=c[i[0],i[1]]
    if dark is not None:c*=dark[y0:y1,x0:x1,None]
    d=edt(np.pad(s,1))[1:-1,1:-1];e=np.clip(1-(d-.5)/ink,0,1)[...,None]*s[...,None];c=c*(1-.45*e);A=cv2.GaussianBlur(np.where(s,np.minimum(al,255),0).astype(np.float32),(0,0),.7);A=np.where(s,np.maximum(A,al*.9),A*.6)
    im=np.dstack([c,A]).astype(np.float32)
    if k!=1:p=im.copy();p[...,:3]*=p[...,3:]/255;p=resz(p,k);p[...,:3]/=np.maximum(p[...,3:]/255,1e-3);im=p
    return dict(n=name,x0=x0,y0=y0,k=k,im=np.clip(im,0,255))
def comp(m,seed,least=30):
    """씨앗에 닿은 덩어리만"""
    l,n=cc(m,np.ones((3,3)));z=np.bincount(l.ravel());k=np.unique(l[seed&m]);k=k[(k>0)];k=k[z[k]>=least];return np.isin(l,k)
def paper(n,k):
    v,_=PAPER[n];return cut(art(v),paper_mask(n),k,ink=2.6,name=n)
