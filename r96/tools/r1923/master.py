"""한 벌만 만들어 모든 보기가 같이 쓰는 것: 칼(가장 또렷한 atk_up 2칸에서 떠서 손에 가린 자루를 가죽 결로 메움), 후광 고리(원화의 생김새를 잰 대로 끊김 없이 다시 그림), 늘어진 쇠사슬 띠"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b70']
from piece import *
import os,math
A='/tmp/b70/art/'
# ---------------- 칼: 자루 끝(0,310) → 칼끝(1933,310), 1960×620 칸. 1 m = PXW 칸
PXW=1933/1.86;GRIP=(368.,315.)
def sword():
    im=cv2.imread(A+'BP.png',cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32);a=np.array((1098,505),float);b=np.array((510,234),float);d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);n=n if n[1]>0 else -n
    W,H=1960,620;s=L/(W-60);y,x=np.mgrid[0:H,0:W].astype(np.float32);Q=a+d*((x-30)*s)[...,None]+n*((y-H/2)*s)[...,None];m=im.copy();m[...,:3]*=m[...,3:]/255
    c=cv2.remap(m,Q[...,0].astype(np.float32),Q[...,1].astype(np.float32),cv2.INTER_CUBIC);al=np.clip(c[...,3:]/255,0,1);c=np.clip(c[...,:3]/np.maximum(al,.02),0,255);c[al[...,0]<.25]=INK
    pom=[(-2,310),(12,292),(30,276),(47,267),(62,271),(80,281),(100,289),(104,346),(84,348),(66,358),(52,367),(36,357),(16,338)]
    grip=[(92,288),(200,286),(300,283),(380,282),(450,280),(456,352),(380,348),(300,346),(200,346),(92,347)]
    guard=[(447,304),(452,285),(462,262),(469,230),(466,200),(468,160),(470,120),(480,98),(497,82),(513,88),(523,108),(520,132),(512,156),(512,185),(515,212),(513,230),(522,262),(530,300),(524,345),(513,386),(510,402),(508,445),(512,490),(521,510),(524,522),(515,545),(500,559),(484,549),(465,532),(461,508),(463,480),(462,440),(466,402),(461,378),(454,345)]
    blade=[(500,232),(513,229),(545,245),(580,250),(601,243),(617,226),(641,226),(666,244),(695,251),(725,244),(750,231),(771,227),(796,239),(830,249),(870,252),(915,251),(950,244),(984,231),(1002,236),(1040,247),(1100,249),(1200,247),(1300,247),(1336,246),(1357,253),(1372,250),(1410,239),(1450,234),(1480,239),(1520,246),(1600,246),(1650,242),(1690,238),(1720,246),(1800,274),(1880,294),(1922,303),(1934,310),(1921,319),(1850,334),(1800,346),(1700,369),(1640,375),(1560,366),(1480,365),(1400,365),(1350,372),(1310,377),(1270,374),(1230,364),(1180,362),(1100,365),(1050,374),(1015,382),(1000,380),(975,369),(950,362),(900,362),(860,363),(820,371),(790,381),(765,393),(750,389),(730,376),(700,369),(670,370),(645,381),(625,394),(610,390),(590,379),(560,376),(535,382),(513,387),(500,388)]
    P=lambda q:poly(q,(H,W));mk=np.maximum.reduce([P(q) for q in (pom,grip,guard,blade)])
    # 손에 가린 자루: 왼쪽 가죽 결(100~286)을 옆으로 옮겨 잇는다
    for x0,x1,dx in ((286,452,-172),(278,300,-120)):
        for X in range(x0,x1):
            w=min(1.,(X-x0+1)/10.,(x1-X)/4.);u=X+dx;c[278:354,X]=c[278:354,X]*(1-w)+c[278:354,u]*w
    # 고리 빛이 얹힌 칼날 자리(1205~1300)를 바로 왼쪽 결로 되돌린다
    y,x=np.mgrid[0:H,0:W];w=np.clip(np.minimum((x-1200)/14.,(1312-x)/16.),0,1)*np.clip(np.minimum((y-252)/4.,(306-y)/4.),0,1);sh=np.roll(c,112,1);lum=lambda q:q.mean(-1);k=np.clip((lum(c)-lum(sh)-14)/22,0,1)*w;k=cv2.GaussianBlur(k.astype(np.float32),(0,0),2.5)[...,None];c=c*(1-k)+sh*k
    lv=(c[...,2]-c[...,0]>10)&(c.max(-1)>70);lv=cv2.dilate(lv.astype(np.uint8),np.ones((5,5),np.uint8))*(mk>.2);c=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),lv.astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32)
    e=edt(mk>.5);rim=np.clip(1-(e-1)/7.,0,1)[...,None]*.80;c=c*(1-rim)+INK*rim      # 둘레 먹선을 고르게 두른다
    g=c.mean(-1,keepdims=True);c=g+(c-g)*np.where((x[...,None]>100)&(x[...,None]<450),1.25,.55)      # 쇠는 무채색, 가죽만 붉게
    c=c*np.where((x[...,None]>100)&(x[...,None]<450),.92,1.05)+3;y0,y1=74,568;return dict(n='wpn_M',PX=PXW,x0=-6,y0=y0,im=np.pad(np.dstack([np.clip(c,0,255),mk*255])[y0:y1,:1942],((0,0),(6,0),(0,0))).astype(np.float32),h=np.pad((np.sqrt(np.clip(e/34.,0,1))*.022)[y0:y1,:1942],((0,0),(6,0))).astype(np.float32),u=np.zeros((y1-y0,1948),np.float32),A=None,B=None)
# ---------------- 후광: 원화(atk_up 3·5칸)를 잰 자리 — 고리 반지름 105 칸, 네 곳에 큰 눈(지름 21)과 안팎 바늘, 사이 네 곳에 작은 고리와 별 바늘, 안쪽에 가는 두 줄, 짧은 새김
RH=.54;UN=2.35;PXH=105*UN/RH      # UN: 원화 한 칸을 몇 칸으로 그리나
def halo(ss=3):
    R0=122;N=int(R0*2*UN*ss);y,x=np.mgrid[0:N,0:N].astype(np.float32);x=(x+.5)/(UN*ss)-R0;y=R0-(y+.5)/(UN*ss);r=np.hypot(x,y);th=np.arctan2(y,x);a=np.zeros((N,N),np.float32);col=np.zeros((N,N,3),np.float32);col[:]=(150,146,214)
    W_=np.array((240,245,255),np.float32);LA=np.array((178,176,240),np.float32);DM=np.array((132,128,200),np.float32);CY=np.array((190,236,252),np.float32);RM=np.array((112,106,186),np.float32)
    aa=1/(UN*ss)*1.6
    def put(d,w,core,edge,k=.62):
        """d 가운데 줄에서 잰 거리, w 반굵기. 가운데는 core, 가장자리는 edge 빛"""
        nonlocal a,col
        m=np.clip((w-d)/aa+.5,0,1);t=np.clip(1-d/np.maximum(w,1e-3)/k,0,1);t=np.clip(t*2.2,0,1)[...,None];c=edge*(1-t)+core*t;q=m[...,None];col=col*(1-q)+c*q;a=np.maximum(a,m)
    def seg(p,q,w0,w1,core,edge):
        p,q=np.array(p,float),np.array(q,float);d=q-p;L=max(np.hypot(*d),1e-6);d/=L;t=np.clip((x-p[0])*d[0]+(y-p[1])*d[1],0,L);put(np.hypot(x-p[0]-d[0]*t,y-p[1]-d[1]*t),w0+(w1-w0)*(t/L),core,edge)
    pol=lambda ra,g:(ra*math.cos(g),ra*math.sin(g))
    noise=cv2.GaussianBlur(np.random.RandomState(7).normal(size=(N//ss//4,N//ss//4)).astype(np.float32),(0,0),2.2);noise=cv2.resize(noise/noise.std(),(N,N),interpolation=cv2.INTER_CUBIC)
    # 안쪽 가는 두 줄과 새김(옅게)
    for ra,w in ((91.,1.36),(84.2,1.26)):
        g=(th/(math.pi/4))%2;g=np.minimum(g,2-g);put(np.abs(r-ra),w*(.92+.10*np.sin(th*8+ra)),LA,DM)
    for k in range(8):   # 고리 안쪽의 짧은 가시(원화의 새김 자리)
        for i,(g0,l,t) in enumerate(((14.5,7.2,.030),(20.,4.6,-.018),(31.,6.4,-.030))):
            s=1 if k%2 else -1;g=math.radians(90*((k+1)//2)+s*g0) if k%2 else math.radians(90*(k//2)+s*g0);p=pol(104.,g);m=pol(104.-l*.55,g+t*.35*s);q=pol(104.-l,g+t*s);seg(p,m,1.05,.95,LA,DM);seg(m,q,.95,.35,LA,DM)
    # 큰 고리
    put(np.abs(r-105.),1.72*(1+.10*np.sin(th*5+1.)+.08*np.sin(th*13)+.05*noise),W_,LA*.94)
    for k in range(4):
        for s in(-1,1):   # 바깥 잔가시
            g=k*math.pi/2+s*math.radians(24.5);seg(pol(105,g),pol(109.6,g),1.6,.35,W_,LA)
    for k in range(4):   # 큰 눈
        g=k*math.pi/2;c=pol(105,g);d=np.hypot(x-c[0],y-c[1]);hole=np.clip((9.4-d)/aa+.5,0,1);a=a*(1-hole);put(np.abs(d-10.6),1.22,W_,LA)
        v=np.arctan2(y-c[1],x-c[0]);v=np.abs((v-g+math.pi+math.pi)%(2*math.pi)-math.pi);put(np.where(v<1.36,np.abs(d-15.2),9e3),1.05,LA*1.05,LA*.9)      # 안쪽을 감싼 반쪽 테
        put(d,4.5,CY,LA);seg(pol(105-9.9,g),pol(105-3.6,g),1.0,1.0,LA,DM);seg(pol(105+3.6,g),pol(105+9.9,g),1.0,1.0,LA,DM)
        seg(pol(105+10.4,g),pol(105+19.5,g),2.0,.35,W_,LA);seg(pol(105-10,g),pol(105-19,g),1.7,3.0,CY,LA);seg(pol(105-19,g),pol(105-30,g),3.0,.35,CY,LA)
        for s in(-1,1):
            h=g+s*math.radians(7.4);seg(pol(105-7,h),pol(105+7,h),.5,1.35,W_,LA);seg(pol(105+7,h),pol(105+7.4,h),1.2,.4,W_,LA)
    for k in range(4):   # 사이 작은 고리와 별 바늘
        g=k*math.pi/2+math.pi/4;c=pol(89.4,g);d=np.hypot(x-c[0],y-c[1]);hole=np.clip((8.2-d)/aa+.5,0,1);a=a*(1-hole);put(np.abs(d-9.4),1.12,W_,LA)
        put(np.abs(d-3.2),.95,LA*1.05,LA);seg(pol(89.4-3.2,g),pol(89.4-9.4,g),.95,.95,LA,DM);seg(pol(89.4-9.4,g),pol(89.4-15.5,g),1.6,.35,CY,LA)
        seg(pol(96,g),pol(105,g),.9,2.5,CY,LA);seg(pol(105,g),pol(117.5,g),2.5,.35,CY,LA)
        for s in(-1,1):p=pol(105,g);t=(p[0]-math.sin(g)*7.5*s,p[1]+math.cos(g)*7.5*s);seg(p,t,2.2,.4,CY,LA);q=(c[0]-math.sin(g)*9.4*s,c[1]+math.cos(g)*9.4*s);z=(c[0]-math.sin(g)*14.*s,c[1]+math.cos(g)*14.*s);seg(q,z,1.4,.35,LA,DM)
    col=col*(1+.07*noise[...,None]+.05*np.sin(th+2.2)[...,None]);n=int(R0*2*UN);q=np.dstack([np.clip(col,0,255)*a[...,None],a*255]);q=cv2.resize(q,(n,n),interpolation=cv2.INTER_AREA);m=q[...,3:]/255;rgb=np.where(m>.004,q[...,:3]/np.maximum(m,.004),180.)
    return dict(n='halo_M',PX=PXH,x0=0,y0=0,im=np.dstack([np.clip(rgb,0,255),np.clip(m[...,0]*1.25,0,1)*255]).astype(np.float32),h=np.zeros((n,n),np.float32),u=np.zeros((n,n),np.float32),A=None,B=None)
HC=(122*UN,122*UN)
# ---------------- 늘어진 쇠사슬 띠: 앞 원화의 곧게 매달린 쇠사슬(가운데 손 밑)에서 고리 네 마디를 떠서 길게 잇는다
def strip(n=7):
    im=cv2.imread(A+'F.png',cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32);c=im[706:775,368:393].copy();m=c[...,3:]/255;c[...,:3]=c[...,:3]*m;U,X=61,8;u=c[:U].copy()      # 고리 세 마디(20.3 칸씩)가 한 무늬: 이음매 여덟 칸을 섞는다
    for i in range(X):k=(i+1)/(X+1);u[i]=c[i]*k+c[U+i]*(1-k)
    q=np.vstack([u]*n);h,w=q.shape[:2];q=cv2.resize(q,(w*2,h*2),interpolation=cv2.INTER_CUBIC);m=np.clip(q[...,3:]/255,0,1);rgb=np.where(m>.05,q[...,:3]/np.maximum(m,.05),40.)
    y,x=np.mgrid[0:h*2,0:w*2].astype(np.float32);mid=np.clip((5.4-np.abs(x-24.8))/2.,0,1)[...,None];m=np.maximum(np.clip(m*1.35-.15,0,1),mid);e=edt(m[...,0]>.5);g=rgb.mean(-1,keepdims=True);rgb=rgb*(1+.75*np.clip((g-46)/60,0,1))+6;rim=np.clip(1-(e-1)/2.8,0,1)[...,None]*.75;rgb=rgb*(1-rim)+INK*rim
    return dict(n='chn_M',PX=780.,x0=0,y0=0,im=np.dstack([np.clip(rgb,0,255),m*255]).astype(np.float32),h=np.zeros((h*2,w*2),np.float32),u=np.zeros((h*2,w*2),np.float32),A=None,B=None)
# ---------------- 금 간 구슬: 쓰러지는 원화(death_side 2칸)의 구슬 쥔 손. 쓰러질 때 성한 구슬과 바꿔 단다
PXC=426.;WC=(925.,707.);TC=(982.,676.)      # 구슬 지름이 선 원화의 것과 같아지는 자, 손목, 구슬 가운데
def crack():
    im=cv2.imread(A+'KC.png',cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32)
    P=[(941,622),(934,636),(928.5,647),(925.5,658),(924.5,670),(925.5,680),(927,690),(921,697),(917,706),(916,716),(920,728),(934,742),(980,748),(1030,740),(1050,710),(1050,650),(1030,620),(1000,606),(988,612),(990,640),(976,650),(960,634),(950,618)]
    m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(P)*8).astype(np.int32)],255,cv2.LINE_AA,3);x0,y0,x1,y1=908,604,1046,746;c=im[y0:y1,x0:x1].copy();m=m[y0:y1,x0:x1].astype(np.float32)/255;al=np.clip(c[...,3]/255*1.2-.1,0,1)*m;c[...,3]=al*255;e=edt(al>.5);k=np.clip(e/46.,0,1);c[...,:3][al<.02]=INK
    return dict(n='handL_C',PX=PXC,x0=x0,y0=y0,im=c.astype(np.float32),h=(np.sqrt(1-(1-k)**2)*.09).astype(np.float32),u=np.zeros(al.shape,np.float32),A=None,B=None)
# ---------------- 칼 자취: 옆 공격 원화(atk_side 3칸)에 그려진 초승달 붓자국을 바깥 호를 따라 곧게 편 띠. 위 = 지금 칼 자리, 아래 = 지나온 길, 왼쪽 = 자루 쪽, 오른쪽 = 칼끝 밖
ARV=(1-118/492.,1+8/492.)      # 띠의 두 가장자리가 칼날의 어디인가(자루 0, 칼끝 1)
def arc(W=126,L=430,m=8):
    im=cv2.imread(A+'SA.png',cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32);im[...,:3]*=im[...,3:]/255
    O=np.array([(1152,893),(1144,866),(1136,832),(1124,783),(1112,746),(1097,706),(1080,672),(1060,636),(1040,605),(1020,580),(1000,558),(980,538),(961,520)],float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(O,axis=0),axis=1))]/1.;t=np.linspace(0,l[-1],L);o=np.c_[np.interp(t,l,O[:,0]),np.interp(t,l,O[:,1])];o=cv2.GaussianBlur(o.astype(np.float32),(1,41),0,borderType=cv2.BORDER_REPLICATE) if 0 else o
    a=np.radians(np.interp(t/l[-1],[0,.12,.5,1],[212.,200.,172.,136.]));d=np.linspace(118,-m,W);X=(o[:,:1]+np.cos(a)[:,None]*d).astype(np.float32);Y=(o[:,1:]+np.sin(a)[:,None]*d).astype(np.float32)
    c=cv2.remap(im,X,Y,cv2.INTER_CUBIC,borderValue=0);al=np.clip(c[...,3]/255,0,1);rgb=np.clip(c[...,:3]/np.maximum(al[...,None],.02),0,255)
    al*=np.clip((d+5.)/4.,0,1)[None]*np.clip((118-d)/10.,0,1)[None];rgb[al<.03]=(24,30,38);return dict(n='arc_M',PX=300.,x0=0,y0=0,im=np.dstack([rgb,al*255]).astype(np.float32),h=np.zeros((L,W),np.float32),u=np.zeros((L,W),np.float32),A=None,B=None)
# ---------------- 튀는 부스러기: 찢긴 옷자락 둘, 구슬 조각 둘, 고리 조각 하나(모두 원화에서 오려 낸 낱장)
def snip(im,P,z,rim=2.2,k=.8):
    P=np.array(P,float);x0,y0=np.floor(P.min(0)-3).astype(int);x1,y1=np.ceil(P.max(0)+3).astype(int);m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(P*8).astype(np.int32)],255,cv2.LINE_AA,3);c=im[y0:y1,x0:x1].astype(np.float32).copy();a=np.clip(c[...,3]/255,0,1)*m[y0:y1,x0:x1]/255.
    e=edt(a>.5);r=np.clip(1-(e-.5)/rim,0,1)[...,None]*k;rgb=c[...,:3]*(1-r)+INK*r;rgb=rgb*a[...,None];rgb=cv2.resize(rgb,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);a=cv2.resize(a.astype(np.float32),None,fx=z,fy=z,interpolation=cv2.INTER_AREA);return np.clip(rgb/np.maximum(a[...,None],.03),0,255),np.clip(a,0,1)
def chips():
    rd=lambda v:cv2.imread(A+v+'.png',cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32);sp,s=rd('SP'),rd('S');lit=lambda c,k:np.clip(c*k+4,0,255);h=halo()['im'];q=lambda r,g:(HC[0]+r*UN*math.cos(math.radians(g)),HC[1]-r*UN*math.sin(math.radians(g)));o={}
    for n,im,P,z,hh in (('fe0',sp,[(640,1086),(652,1094),(664,1076),(678,1092),(692,1100),(684,1125),(672,1150),(671,1165),(655,1179),(650,1165),(640,1180),(620,1188),(600,1212),(600,1190),(616,1172),(630,1160),(626,1140),(638,1118)],.62,.19),
        ('fe1',sp,[(478,1112),(486,1096),(500,1102),(512,1084),(524,1098),(518,1116),(514,1140),(515,1152),(505,1166),(488,1174),(466,1190),(470,1178),(490,1160),(496,1140),(492,1122)],.62,.16),
        ('fe2',s,[(957,614),(968,598),(986,591),(1000,594),(1001,606),(985,617),(972,632),(962,630)],1.,.085),('fe3',s,[(1008,592),(1026,601),(1040,620),(1041,636),(1026,630),(1016,614),(1003,606)],1.,.095)):
        c,m=snip(im,P,z);o[n]=(lit(c,1.25 if n in('fe0','fe1') else 1.08),m,hh)
    P=[q(119.5,45),q(109,48),q(107.5,55),q(103,55.5),q(103,48.5),q(92,45),q(103,41.5),q(103,34.5),q(107.5,35),q(109,42)];c,m=snip(h,P,.9,rim=.1,k=0.);o['fe4']=(c,m,.15);return o
CHL=61*7/390.;CHW=25/390.      # 띠 전체 길이와 너비(m)
def allm():
    import pickle,hashlib;h=hashlib.md5(open(__file__,'rb').read()).hexdigest()[:12];f=f'/tmp/b70/cache/master_{h}.pkl'
    if not os.path.exists(f):pickle.dump({p['n']:p for p in (sword(),halo(),strip(),crack(),arc())},open(f,'wb'))
    return pickle.load(open(f,'rb'))
if __name__=='__main__':
    M=allm();w=M['wpn_M'];h=M['halo_M'];k=M['handL_C'];bg=np.array((98,104,122),np.float32)
    def show(p,f,z=1.):
        a=p['im'][...,3:]/255;c=p['im'][...,:3]*a+bg*(1-a);i=Image.fromarray(np.clip(c,0,255).astype(np.uint8));i.resize((int(i.width*z),int(i.height*z)),Image.LANCZOS).save(f,quality=92);print(f,i.size)
    show(w,'/tmp/b70/v/m_wpn.jpg');show(h,'/tmp/b70/v/m_halo.jpg',1.6);show(M['chn_M'],'/tmp/b70/v/m_chn.jpg',1.);show(k,'/tmp/b70/v/m_crk.jpg',5.);show(M['arc_M'],'/tmp/b70/v/m_arc.jpg',2.)
    T=[Image.fromarray(np.clip(c*m[...,None]+bg*(1-m[...,None]),0,255).astype(np.uint8)).resize((m.shape[1]*5,m.shape[0]*5),Image.LANCZOS) for c,m,_ in chips().values()];S=Image.new('RGB',(sum(t.width+8 for t in T),max(t.height for t in T)));x=0
    for t in T:S.paste(t,(x,0));x+=t.width+8
    S.save('/tmp/b70/v/m_chips.jpg',quality=92);print(S.size)
    l,n=cc(h['im'][...,3]>115,np.ones((3,3)));print('고리 덩어리',n,np.sort(np.bincount(l.ravel())[1:])[::-1][:6])
