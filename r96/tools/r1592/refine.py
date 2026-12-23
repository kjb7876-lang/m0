"""나눈 결과 다듬기: 손은 살색으로, 신발은 손으로 딴 자리로 바로잡는다 → {v}_lab2.npz"""
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1590')]
from paths import OUT,ART,HERE
from parts import *
from scipy.ndimage import binary_fill_holes, binary_opening, binary_closing, binary_dilation
def poly(P,shape):m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*8).astype(np.int32)],1,shift=3);return m>0
BOOT=dict(
 P=dict(bootF=[(735,815),(778,820),(783,850),(776,880),(778,912),(792,935),(815,950),(838,960),(842,970),(836,974),(735,975),(730,968),(733,935),(736,910),(728,885),(722,862),(725,840)],bootB=[(338,858),(322,893),(302,918),(289,934),(276,950),(267,964),(269,974),(330,976),(355,975),(358,967),(346,957),(335,948),(327,938),(329,925),(337,905),(352,882),(370,858)]),
 S=dict(bootR=[(370,872),(412,882),(406,905),(398,926),(393,947),(391,962),(379,979),(366,984),(354,979),(348,965),(352,951),(362,926),(367,900)],bootL=[(549,872),(574,878),(578,910),(594,934),(617,952),(627,958),(620,964),(593,960),(567,956),(546,954),(541,944),(542,926),(547,905)]),
 F=dict(bootR=[(446,888),(472,890),(466,921),(465,947),(460,966),(446,975),(430,976),(420,969),(423,954),(432,936),(441,916)],bootL=[(560,888),(588,888),(597,916),(604,941),(616,957),(618,969),(601,976),(577,975),(565,966),(564,947),(561,921)]),
 B=dict(bootL=[(384,900),(433,900),(430,930),(429,949),(429,970),(419,973),(386,972),(368,968),(368,958),(378,947),(386,937),(383,919)],bootR=[(596,900),(621,900),(634,918),(642,937),(653,951),(661,959),(660,969),(641,973),(607,973),(598,968),(600,948),(597,926)]))
DROP=dict(P=('fore',))
SKIN=dict(S=('handL',),F=('handL',),B=('handL','handR'),P=('fore',),BR=(),FP=())
HAND=dict(FP=dict(hand=[(387,234),(378.6,244),(378.6,266),(380.6,286),(381,303),(369.8,303),(355,288),(338,275),(328,274.6),(321,281),(323.4,290.7),(338,303),(352.7,317.6),(355,322.5),(333,323.5),(308.7,325),(296.5,327.4),(291.6,333),(296.5,340.6),(313.6,342),(338,338),(350,339.6),(345.4,349.4),(338,364),(328.3,376.3),(317.5,383.6),(316,389.5),(325.8,393.4),(338,388.5),(352.7,376.3),(362.5,377.3),(374.7,386),(382,400),(391.8,415.4),(404,415.4),(426,398.3),(434.9,376.3),(445.6,366.5),(460.3,359),(480,354),(499.4,342),(505.3,334.7),(497,328.4),(480,329.8),(465,332),(450.5,330.8),(430.9,320),(418.7,305.4),(406.5,295.6),(401.6,276),(397.7,251.6),(395.3,239.4),(391,233.5)]),S=dict(handR=[(344,326),(351,337),(357,347),(364,356),(372,366),(380,364),(379,350),(376,338),(372,326),(366,318),(360,313.5),(357,308),(358.5,305.5),(361.5,300),(365,292),(367.3,288),(366.5,285),(364.3,284.7),(360,288.5),(355,294.5),(351.5,299),(350,299.5),(353,291.5),(360,284.5),(364.8,279.3),(365.7,276.4),(363.2,274.3),(360,275.6),(353,283.5),(347,289),(343.5,291),(342,286.5),(347,277.5),(351,270.5),(353.6,265.5),(352.6,262.2),(350,261.4),(347.2,263.6),(341,271.5),(335,280),(332.5,280.5),(326,276.8),(324,274.5),(326.7,268),(328.4,263),(327.2,260),(325.3,259.6),(321.7,263.6),(319.7,269),(318.6,270),(316,267.4),(313.7,267.1),(312,269.5),(313.3,273.2),(316.2,277),(316.3,282),(316.8,286.3),(321,291.3),(326,297.3),(329,302.3),(333,307.3),(337,313.3),(340,319.3)]))
def skin(a):
    c=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);L,A_,B_=c[...,0],c[...,1]-128,c[...,2]-128;return c,L,A_,B_
def hand(v,a,l,n,names,W):
    """살색 씨앗 → GrabCut 으로 손만"""
    i=names.index(n);ys,xs=np.where(l==i);y0,y1,x0,x1=max(ys.min()-14,0),ys.max()+15,max(xs.min()-14,0),xs.max()+15;s=np.clip(a[y0:y1,x0:x1,:3],0,255).astype(np.uint8);c,L,A_,B_=skin(a[y0:y1,x0:x1]);g=l[y0:y1,x0:x1]
    sk=(L>112)&(A_>11)&(B_>6)&(g==i);sk=binary_opening(sk,np.ones((2,2)));m=np.full(g.shape,cv2.GC_BGD,np.uint8);near=binary_dilation(sk,np.ones((3,3)),iterations=5);m[near]=cv2.GC_PR_BGD;m[binary_closing(sk,np.ones((3,3)),iterations=2)]=cv2.GC_PR_FGD;m[sk&(L>140)&(A_>14)]=cv2.GC_FGD
    m[a[y0:y1,x0:x1,3]<60]=cv2.GC_BGD;bg,fg=np.zeros((1,65)),np.zeros((1,65));cv2.grabCut(s,m,None,bg,fg,5,cv2.GC_INIT_WITH_MASK);o=(m==1)|(m==3);o=binary_fill_holes(binary_opening(o,np.ones((3,3))))
    k,q=cc(o)
    if q>1:z=np.bincount(k.ravel());z[0]=0;o=k==z.argmax()
    r=np.zeros(l.shape,bool);r[y0:y1,x0:x1]=o;return r
def run(v):
    a=art(v);n,l=labels(v);l=l.copy();H={}
    for h in SKIN[v]:H[h]=hand(v,a,l,h,n,None)
    for h,P in HAND.get(v,{}).items():H[h]=poly(P,l.shape)
    # 손과 신발 자리를 비우고 이웃 조각으로 메운다
    bad=np.zeros(l.shape,bool)
    for h in H:bad|=l==n.index(h)
    for b in BOOT.get(v,{}):bad|=l==n.index(b)
    i=edt(bad|(l<0),return_distances=False,return_indices=True);o=l.copy();o[bad]=l[i[0],i[1]][bad]
    for h in DROP.get(v,()):o[(l==n.index(h))&~H[h]]=-1
    for h,m in H.items():o[m&(l>=0)]=n.index(h)
    for b,P in BOOT.get(v,{}).items():o[poly(P,l.shape)&(l>=0)]=n.index(b)
    np.savez_compressed(OUT+f'/{v}_lab2.npz',l=o,n=np.array(n));return a,n,o,H
if __name__=='__main__':
    T=[]
    for v in ('S','F','B','P','BR','FP'):
        a,n,o,H=run(v)
        for h,m in H.items():
            ys,xs=np.where(m);y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7;im=a[y0:y1,x0:x1,:3].copy();im[~m[y0:y1,x0:x1]]=(90,140,90);T.append(Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((int((x1-x0)*380/(y1-y0)),380),Image.LANCZOS));print(v,h,m.sum())
    w=sum(t.width+4 for t in T);O=Image.new('RGB',(w,380));x=0
    for t in T:O.paste(t,(x,0));x+=t.width+4
    O.save(OUT+'/hands.jpg',quality=90);print(O.size)
