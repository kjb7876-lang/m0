"""콘셉트 그림에서 뜬 한 벌: 머리·목·가지 뿔(H), 고리 셋(rgA~C), 미늘창(wp)·시계판(dial)·붉은 술(rib), 눈빛·가슴 빛. 앞모습 머리(F)와 뒷모습 머리(BH)는 시트 원화의 것"""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from piece import *
import seg as SG,pcs as P_
from scipy.ndimage import gaussian_filter1d
W0,H0,CX,Y0=224,920,126,55      # 창 칸: 세로 = 콘셉트 y - 55, 가로 가운데 = 축
AXY=[(60,248),(149,248),(264,254),(400,252),(500,256),(600,264),(650,271),(700,275),(750,278),(800,282),(850,287),(900,293),(968,298)]
DC=(CX,265.5-Y0);DR=31.5;GRIP=(CX,480-Y0);TIPY=61-Y0;PPM=349.      # 시계판 가운데·반지름, 손으로 쥐는 자리, 1 m 의 칸 수
def halberd():
    a=np.asarray(Image.open(ART9+'/C.png').convert('RGBA')).astype(np.float32);a=bleed(a);y,x=np.mgrid[0:H0,0:W0].astype(np.float32);ys=y+Y0;cx=np.interp(ys,*zip(*AXY)).astype(np.float32);p=a.copy();p[...,:3]*=p[...,3:]/255
    r=cv2.remap(p,cx+(x-CX),ys,cv2.INTER_CUBIC,borderValue=(0,0,0,0));r[...,:3]/=np.maximum(r[...,3:]/255,1e-3);r=np.clip(r,0,255);u=x-CX;q=lambda Y:int(Y-Y0);A=r[...,3]>128
    def pp(d0,d1,s0,s1):   # 가린 자리를 바로 옆 자루의 결로 되접어 잇는다
        n=s1-s0
        for i in range(d1-d0):k=i%(2*n);k=k if k<n else 2*n-1-k;r[q(d0+i),CX-30:CX+31]=r[q(s0+k),CX-30:CX+31]
    B=(u<-34)&A&(ys<442)      # 도끼날(왼쪽)
    pp(404,466,470,508);pp(798,856,780,797);A=r[...,3]>128
    lim=np.interp(ys[:,0],[290,293,300,325,326,404,466,467],[78,30,25,24,18,16,13,30]);top=(ys<404)&A&(u<lim[:,None])&(u>-125)
    lw=np.array([next((k for k in range(0,34) if not A[i,CX-k]),34) for i in range(H0)],float);lw[:q(404)]=0;rw=np.array([next((k for k in range(0,34) if not A[i,CX+k]),34) for i in range(H0)],float)
    from scipy.ndimage import median_filter;lw=np.minimum(median_filter(lw,5),24);w=np.minimum(rw,lw+2.5);w=np.minimum(median_filter(w,5),24);low=(ys>=404)&A&(u>-lw[:,None])&(u<w[:,None])
    m=B|top|low;l,n=cc(m);z=np.bincount(l.ravel());z[0]=0;m=l==z.argmax();o=r.copy();o[...,3]=np.where(m,255,0);return o,m,a
def cut(a,m,name,**k):
    b=a.copy();b[...,3]=np.where(m,255,0);return make(b,m,name=name,**{**dict(PX=PPM,q=0,open=0,ink=.5,grow=1.6),**k})
def ring(a,x,y,n):
    """고리 하나 + 매단 금실"""
    h,w=70,52;Y,X=np.mgrid[0:h,0:w].astype(np.float32);cx,cy=26.,45.;r=cv2.remap(np.dstack([a[...,:3]*a[...,3:]/255,a[...,3]]),X-cx+x,Y-cy+y,cv2.INTER_CUBIC);r[...,:3]/=np.maximum(r[...,3:]/255,1e-3);r=np.clip(r,0,255);d=np.hypot(X-cx,Y-cy);m=(r[...,3]>110)&(d<23.2)&((d>14.5)|(np.abs(X-cx)<9.5))
    t=(Y>=2)&(Y<=cy-19)&(np.abs(X-cx+.5*np.sin(Y*.9))<2.9);k=.62+.38*np.sin((Y+X*.9)*1.25);c=np.array([226,172,92],np.float32)*k[...,None]+np.array([18,8,2],np.float32);g=t&~m;r[g,:3]=c[g];m=m|t;L=r[...,:3]@np.array([.3,.59,.11],np.float32);r[...,:3]=np.clip(r[...,:3]*1.22+(r[...,:3]-L[...,None])*.12,0,255);r[...,3]=np.where(m,255,0);p=make(r,m,PX=PPM,name=n,q=0,open=0,ink=.5,grow=1.4,R=9,D=.018);p['ctr']=(cx,2.);return p
def pieces():
    o={};r,m,a=halberd();Y,X=np.mgrid[0:H0,0:W0];o['wp_W']=cut(r,m,'wp_W',R=16,D=.035);d=np.hypot(X-DC[0],Y-DC[1]);q=r.copy();th=np.arctan2(X-DC[0],DC[1]-Y);k=np.clip(1-np.abs(th)/.42,0,1)*np.clip((d-5)/6,0,1);q[...,:3]=np.clip(q[...,:3]*(1.08+.85*k[...,None])+k[...,None]*np.array([46,26,4]),0,255);o['dial_W']=cut(q,d<DR,'dial_W',R=30,D=.03,ink=.3)
    t=np.zeros(a.shape[:2],bool);t|=(poly([(287,288),(300,288),(306,312),(318,330),(330,360),(352,400),(352,440),(330,470),(300,470),(284,452),(286,420),(276,392),(268,352),(272,322),(284,304)],t.shape)>.5);t&=(a[...,3]>110);t&=(np.arange(1024)[:,None]<444);R_=a[...,0]-a[...,2];l,n=cc(t);z=np.bincount(l.ravel());z[0]=0;t=l==z.argmax();o['rib_W']=cut(a,t,'rib_W',R=16,D=.03)
    # 머리 한 벌(콘셉트)
    c=SG.art('C');n,l=P_.labs('C');L=lambda *q:np.isin(l,[n.index(i) for i in q]);E=(552.,290.,10.5,23.)
    b=P_.dim(c,E[0],E[1],E[2],E[3]);o['hd_H']=make(b,L('hd'),PX=316.,name='hd_H',R=40,D=.06,q=0,open=0,ink=.45);o['nk_H']=make(c,L('nk'),PX=316.,name='nk_H',R=26,D=.05,q=1,open=1,ink=.45,under=[[(514,276),(552,282),(556,344),(546,362),(520,360),(508,330)]])
    for s in('aL','aR'):o[s+'_H']=make(c,L(s),PX=316.,name=s+'_H',R=9,D=.03,q=0,open=0,ink=.5,grow=1.5,add=[[(446,150),(462,143),(482,142),(512,131),(515,135),(486,150),(464,153),(450,160)]] if s=='aL' else [[(641,158),(651,158),(653,200),(650,230),(636,230),(642,205)]],under=[[(538,336),(560,340),(566,366),(552,372),(540,360)]] if s=='aL' else [[(552,346),(574,332),(580,356),(560,372)]])
    Y,X=np.mgrid[0:1024,0:1024];raw=np.asarray(Image.open(ART9+'/C.png').convert('RGBA')).astype(np.float32)
    for nm,(x,y,rx,ry) in dict(eye_H=E,core_H=(567.,391.,12.,26.)).items():m=(np.abs((X-x)/rx)**1.7+np.abs((Y-y)/ry)**1.7)<1;p=cut(raw,m,nm,PX=316.,R=26,D=.02,ink=0.,grow=.8);p['ctr']=(x,y);o[nm]=p
    ra=bleed(raw)
    for nm,i in(('rgA',2),('rgB',1),('rgC',10)):o[nm+'_H']=ring(ra,*SG.RG[i],nm+'_H')
    # 앞모습 머리
    f=SG.art('F');n,l=P_.labs('F');L=lambda *q:np.isin(l,[n.index(i) for i in q]);E=(590.,250.,9.,40.);b=P_.dim(f,*E);o['hd_F']=make(b,L('head'),PX=315.,name='hd_F',R=46,D=.07,q=0,open=0,ink=.45);m=(np.abs((X-E[0])/E[2])**1.7+np.abs((Y-E[1])/E[3])**1.7)<1;o['eye_F']=cut(f,m,'eye_F',PX=315.,R=26,D=.02,ink=0.,grow=.8)
    al=f[...,3]>60
    for s in('L','R'):
        w=L('ant'+s);g=binary_closing_(w,6)&L('rg');o[f'a{s}_F']=make(f,w|(g&al),PX=315.,name=f'a{s}_F',R=10,D=.035,q=0,open=0,ink=.5,grow=1.5)
    P1=P_.WLOW['F']
    m=(L('wpn')&(np.arange(1024)[:,None]<530))|((poly(P1,al.shape)>.5)&al);o['wpn_F']=make(f,m,PX=315.,name='wpn_F',R=26,D=.06,q=0,open=0,ink=.5,under=[P_.quad((347,440),(347,560),13,14)])
    e=SG.art('FA');n,l=P_.labs('FA');P1=P_.WLOW['FA']
    P2=[(272,338),(232,348),(208,357),(188,376),(169,404),(155,441),(154,472),(160,510),(172,541),(194,579),(219,610),(240,629),(229,591),(223,560),(226,535),(242,513),(270,494),(288,501),(330,470),(330,400),(290,340)]
    ea=e[...,3]>60;m=((l==n.index('wpn'))&(np.arange(1024)[:,None]<512)&(np.arange(1024)>262))|((poly(P1,ea.shape)>.5)&ea)|((poly(P2,ea.shape)>.5)&ea);o['wpn_FA']=make(e,m,PX=345.,name='wpn_FA',R=30,D=.07,q=0,open=0,ink=.5,under=[P_.quad((308,470),(303,610),17,18)])
    # 뒷모습 머리
    e=SG.art('BA');n,l=P_.labs('BA');o['hd_BH']=make(e,l==n.index('ant'),PX=300/1.08,name='hd_BH',R=24,D=.07,q=0,open=0,ink=.5,grow=1.5)
    # 낙엽 더미
    a_,l_=P_.bare('BA');m=l_>=0;ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=a_[y0:y1,x0:x1].copy();q[...,3]=np.where(m[y0:y1,x0:x1],q[...,3],0);q[...,:3]*=q[...,3:]/255;w,h=int((x1-x0)*.72),int((y1-y0)*.37);q=cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA);q[...,:3]/=np.maximum(q[...,3:]/255,1e-3);q=np.pad(q,((6,6),(6,6),(0,0)));q=bleed(q);p=make(q,q[...,3]>110,PX=300.,name='pile_K',R=60,D=.12,q=0,open=0,ink=.5);p['ctr']=(q.shape[1]/2,q.shape[0]-8.);o['pile_K']=p
    return o
def binary_closing_(m,r):
    from scipy.ndimage import binary_closing;return binary_closing(m,P_.disk(r))
if __name__=='__main__':D=pieces();sheet(list(D.items()),OUT9+'/_p1.jpg',z=1.1,W=1900)
