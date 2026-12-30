"""본편 지역 새 몹 둘째 묶음(R3460~): 떠 있거나 물건 모양인 몸. emo.py 의 떠 있는 동작(fclips)을 쓴다"""
import emo
from emo import *
from emo2 import ribbon
from dkit import tail
from home1 import folds,rag,gown,rib,circ
from PIL import ImageDraw,ImageFont
def enamel(c,seed=0,rust=(100,66,48),h=192,w=160,k=1.,edge=.16):
    """칠 벗겨지고 가장자리부터 녹슨 철판"""
    q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,(20,6),seed,.05)+noise(h,w,1.,seed+1,.03))[...,None];y,x=np.mgrid[:h,:w];d=np.minimum(np.minimum(x/w,1-x/w),np.minimum(y/h,1-y/h))/edge;m=np.clip(1.15-d+noise(h,w,6,seed+2,.34)*k-1.0+.30*k,0,1);m=np.clip(m*2.2,0,1)[...,None];r=np.array(rust,float)*(1+noise(h,w,3,seed+5,.30))[...,None];q=q*(1-m)+r*m
    for i in range(5):   # 흘러내린 녹물
        rg=np.random.default_rng(seed+i);X_=int(rg.integers(8,w-8));L=int(rg.integers(24,90));y0=int(rg.integers(0,h//2));q[y0:y0+L,X_:X_+3]=q[y0:y0+L,X_:X_+3]*.62+np.array(rust)*.38
    return None,np.clip(q,0,255)
def label(t,c,bg,h=64,w=128,s=44):
    im=Image.new('RGB',(w,h),tuple(bg));d=ImageDraw.Draw(im);f=ImageFont.load_default(size=s);b=d.textbbox((0,0),t,font=f);d.text(((w-b[2]+b[0])/2-b[0],(h-b[3]+b[1])/2-b[1]),t,font=f,fill=tuple(c));q=np.array(im,float)*(1+noise(h,w,2,3,.10))[...,None];return None,np.clip(q,0,255)
def panel(a,T,c,h,b,M=np.eye(3)):
    """앞면에 그림이 똑바로 들어가는 판"""
    oboxi(a,np.asarray(c,float),M,V(*h),a.tex(cv2.resize(np.clip(T[1],0,255).astype(np.uint8),(160,200))),b,rg=np.random.default_rng(1),j=.0)
def arc(a,R,X,name,axis_at,on,M=None):R.add(name,V(*axis_at),V(axis_at[0],axis_at[1]-.3,axis_at[2]),on)
# ── 나태의 방(ep1b02): 입 벌린 냉장고. 문틈에서 곰팡이 핀 팔이 나오고, 전선 꼬리를 끌며 네 다리로 뒤뚱거린다
def fridge():
    a=Asm();a.op=1;R=Rig();X={k:{} for k in ('Idle','Walk','Attack','Hit','Death')};rg=np.random.default_rng(4);w=rig(R,420,330,230,150,(-.05,-.05,-.05,-.05))
    EN=enamel((186,182,160),3);E2=enamel((172,166,142),8,k=1.3);E3=enamel((160,154,132),12,k=1.6);IN=mean(enamel((150,152,140),6,rust=(70,72,48),k=1.4),92,.3);DK=fab((18,18,16),2);RU=fab((104,62,40),7,a=.25,s=(5,5),grain=.14);IR=fab((92,92,92),5,a=.22,grain=.14);BK=fab((34,32,34),2,a=.16);MO=fab((88,98,66),9,a=.30,s=(5,6),grain=.16);M2=fab((132,136,104),10,a=.26,s=(4,4),grain=.16);BG=fab((44,46,54),3,a=.30,s=(4,9),grain=.05);YE=fab((255,214,120),4,a=.08);GL=[fab(c,i,a=.12) for i,c in enumerate(((92,120,84),(146,96,52),(124,48,44)))];CH=fab((176,176,172),5,a=.12)
    W_,D_,B0,T0=.315,.265,.15,1.42;y1=1.02;t=.022
    # 겉통: 뒤·양옆·위·아래·가운데 칸막이
    panel(a,E2,(0,(B0+T0)/2,-D_),(W_,(T0-B0)/2,t),'hips')
    for s in (1,-1):panel(a,EN if s>0 else E3,(s*W_,(B0+T0)/2,0),(D_,(T0-B0)/2,t),'hips',M=ry(90))
    panel(a,E3,(0,T0,0),(W_+.015,D_+.015,t*1.2),'hips',M=rx(90));panel(a,E3,(0,B0,0),(W_+.015,D_+.015,t*1.4),'hips',M=rx(90));panel(a,E2,(0,y1,.0),(W_,D_,t*1.3),'hips',M=rx(90))
    panel(a,IN,(0,(B0+y1)/2,-D_+.05),(W_-.03,(y1-B0)/2-.02,.01),'hips');panel(a,IN,(0,(T0+y1)/2,-D_+.05),(W_-.03,(T0-y1)/2-.02,.01),'hips')
    for y in (.42,.70):
        for z in np.linspace(-.20,.16,7):pipe(a,CH,[V(-W_+.03,y,z),V(W_-.03,y,z)],1.5,'hips',n=3,m=4)
        pipe(a,CH,[V(-W_+.03,y,.17),V(W_-.03,y,.17)],2.4,'hips',n=3,m=5)
    ball(a,YE,V(.02,y1-.055,-.06),.042,'hips',n=6,m=10);ball(a,IR,V(.02,y1-.02,-.06),.026,'hips',n=4,m=8)
    # 칸마다 상한 것들
    for k,(x,y,h,r) in enumerate(((-.21,.43,.11,.045),(-.11,.43,.14,.04),(.20,.43,.10,.05),(-.20,.71,.12,.042),(.22,.71,.09,.048),(.12,.71,.13,.036))):
        T=GL[k%3];pipe(a,T,[V(x,y,.10),V(x,y+.005,.10),V(x,y+h*.75,.10),V(x,y+h*.9,.10),V(x,y+h,.10)],[2,r*KG,r*KG,r*.7*KG,r*.55*KG],'hips',n=7,m=10);pipe(a,RU if k%2 else M2,[V(x,y+h,.10),V(x,y+h+.018,.10),V(x,y+h+.02,.10)],[r*.72*KG,r*.72*KG,1],'hips',n=4,m=10)
    for k in range(9):ball(a,(MO,M2)[k%2],V(rg.uniform(-.24,.24),B0+.05+.03*(k%3),rg.uniform(-.02,.18)),rg.uniform(.05,.085),'hips',ax=(rg.uniform(-1,1),1,0),sq=.7,n=5,m=8)
    # 아래 문: 왼쪽 경첩, 반쯤 열림. 안쪽 선반과 병, 바깥의 쪽지와 자석
    Md=ry(62);h0=V(W_+.005,(B0+y1)/2-.01,D_+.02);R.add('dr',h0,h0+V(0,-.3,0),'hips');dh=(y1-B0)/2-.015;c=h0+Md@V(-W_-.005,0,.02);panel(a,EN,c,(W_+.005,dh,.034),'dr',M=Md);panel(a,IN,c-Md@V(0,0,.038),(W_-.035,dh-.04,.008),'dr',M=Md)
    for y in (-.22,.02,.24):panel(a,E3,c+Md@V(0,y,-.075),(W_-.06,.030,.030),'dr',M=Md);[pipe(a,GL[(k+int(y*10))%3],[c+Md@V(x,y+.0,-.075),c+Md@V(x,y+.11,-.075),c+Md@V(x,y+.15,-.075),c+Md@V(x,y+.17,-.075)],[7,7,3.4,3.4],'dr',n=6,m=8) for k,x in enumerate((-.17,-.05,.09)) if (k+int(y*10))%4]
    pipe(a,CH,[c+Md@V(-W_+.05,.30,.04),c+Md@V(-W_+.05,.30,.085),c+Md@V(-W_+.05,.02,.085),c+Md@V(-W_+.05,.02,.04)],[4,4.6,4.6,4],'dr',n=14,m=7)
    for x,y,s_,cl,g in ((.02,.18,.062,(196,188,120),6),(.13,.05,.055,(186,150,150),-9),(.0,-.03,.058,(176,186,180),-4),(.17,.24,.05,(202,196,180),12),(-.06,.30,.05,(196,188,120),-14)):
        q=receiptT(int(90*abs(x+y)),c=cl);panel(a,q,c+Md@V(x,y,.037),(s_*.8,s_,.003),'dr',M=Md@rz(g));ball(a,GL[2] if g>0 else MO,c+Md@V(x,y+s_*.8,.044),.013,'dr',ax=tuple(Md@V(0,0,1)),sq=.6,n=4,m=7)
    # 위 냉동실 문: 살짝 벌어져 성에와 눈 둘
    Mu=ry(22);u0=V(W_+.005,(T0+y1)/2,D_+.02);R.add('fz',u0,u0+V(0,-.2,0),'hips');uh=(T0-y1)/2-.012;c2=u0+Mu@V(-W_-.005,0,.02);panel(a,E2,c2,(W_+.005,uh,.034),'fz',M=Mu);pipe(a,CH,[c2+Mu@V(-W_+.05,.10,.04),c2+Mu@V(-W_+.05,.10,.08),c2+Mu@V(-W_+.05,-.12,.08),c2+Mu@V(-W_+.05,-.12,.04)],[4,4.6,4.6,4],'fz',n=12,m=7)
    for x in (-.13,.10):   # 냉동실 문 바깥에 붙은 자석 눈
        p=c2+Mu@V(x,.02,.036);n_=tuple(Mu@V(0,0,1));ball(a,DK,p,.056,'fz',ax=n_,sq=.35,n=5,m=14);ball(a,YE,p+Mu@V(.004,-.006,.012),.030,'fz',ax=n_,sq=.45,n=5,m=11);ball(a,DK,p+Mu@V(.006,-.010,.026),.012,'fz',ax=n_,sq=.5,n=4,m=8)
    for k in range(7):x=-W_+.05+.085*k;pipe(a,CH,[V(x,T0-.03,D_-.02),V(x+.005,T0-.03-.05-.035*(k*7%4),D_-.015),V(x,T0-.03-.10-.05*(k*7%4),D_-.01)],[4.5,3,.5],'hips',n=6,m=6)
    # 머리 위에 얹힌 쓰레기
    for x,z,r,T in ((-.14,.02,.17,BG),(.13,-.06,.15,BG),(.02,.10,.10,BG)):ball(a,T,V(x,T0+r*.62,z),r,'hips',sq=.78,n=9,m=14);pipe(a,T,[V(x,T0+r*1.30,z),V(x+.01,T0+r*1.48,z),V(x+.04,T0+r*1.72,z+.01)],[5,3,7],'hips',n=6,m=8,fl=.6)
    for x,z,g in ((.24,.14,20),(-.26,.16,-30)):pipe(a,GL[2] if x>0 else M2,[V(x,T0+.03,z),V(x+.02,T0+.16,z)],[8,10],'hips',n=4,m=12);loop(a,CH,V(x+.02,T0+.16,z),V(.1,1,0),.052,.052,2,'hips',n=14,m=4)
    # 등: 방열 관과 압축기, 전선 꼬리
    P=[]
    for k in range(9):y=1.26-.085*k;P+=[V((-1)**k*.24,y,-D_-.055),V((-1)**(k+1)*.24,y-.0,-D_-.055)]
    pipe(a,BK,P,3.,'hips',n=110,m=5);[pipe(a,BK,[V(x,1.30,-D_-.05),V(x,.52,-D_-.05)],1.6,'hips',n=3,m=4) for x in (-.16,0,.16)];ball(a,BK,V(.06,B0+.12,-D_-.06),.12,'hips',sq=1.1,n=8,m=14);pipe(a,RU,[V(.06,B0+.22,-D_-.10),V(-.10,B0+.28,-D_-.12),V(-.20,B0+.20,-D_-.06)],3.4,'hips',n=10,m=6)
    TL=tail(a,R,BK,[V(-.12,B0+.06,-D_-.04),V(-.14,.10,-.42),V(-.02,.035,-.58),V(.12,.035,-.70),V(.10,.035,-.84)],[4,3.6,3.4,3.4,4.5],'cd','hips',N=4,n=26,m=6);p=V(.10,.04,-.85);box(a,BK,p,(.03,.022,.035),TL[-1]);[pipe(a,CH,[p+V(s*.013,0,-.03),p+V(s*.013,0,-.08)],2.2,TL[-1],n=3,m=5) for s in (1,-1)]
    # 다리 넷: 휜 녹슨 관과 고무 발
    for i,(x,z) in enumerate(((.22,.17),(-.22,.17),(.22,-.17),(-.22,-.17))):b='lg%d'%i;R.add(b,V(x,B0+.02,z),V(x*1.3,.0,z*1.2),'hips');pipe(a,RU,[V(x,B0+.03,z),V(x*1.32,B0-.02,z*1.25),V(x*1.36,.06,z*1.32),V(x*1.36,.03,z*1.36)],[8,8.5,7.5,8],b,n=11,m=9);ball(a,BK,V(x*1.36,.032,z*1.36),.058,b,sq=.55,n=5,m=11);X['Walk'][b]=[(t_,(16*np.sin(2*np.pi*(t_/1.1)+(0 if i in (0,3) else np.pi)),0,0)) for t_ in np.linspace(0,1.1,9)]
    # 칸 안에서 뻗어 나온 곰팡이 팔 둘
    A=armb(a,R,[(-.10,.60,.12),(-.24,.50,.42),(-.16,.56,.66),(-.16,.55,.80)],[17,15,12,13,10],MO,MO,'R',on='hips',m=12);claw(a,MO,A[2],A[3]-A[2],(0,-1,.1),'haR',L=.23,r=5.6,w=.13,sp=.6,curl=.6,nail=M2)
    A2=armb(a,R,[(.06,.72,.12),(.10,.80,.38),(-.05,.93,.52),(-.09,.98,.60)],[12,11,9,9.5,8],M2,MO,'L',on='hips',m=11);claw(a,M2,A2[2],A2[3]-A2[2],(0,-.6,.8),'haL',L=.17,r=4.4,w=.10,sp=.6,curl=.8,nail=MO)
    for k in range(10):q=A[0]*(1-k/10)+A[1]*(k/10);ball(a,M2,q+V(.05*np.sin(k*2.4),.06*np.cos(k*2.4),0),.022,'uaR',n=4,m=7)
    X['Idle'].update({'dr':wv(0,0,2.8),'uaR':wv(4,.1,2.8),'faR':wv(5,.3,2.8),'uaL':wv(4,.5,2.8)});X['Idle']['dr']=[(t_,(0,6*np.sin(2*np.pi*t_/2.8),0)) for t_ in np.linspace(0,2.8,9)];X['Idle']['fz']=[(t_,(0,-5*np.sin(2*np.pi*t_/2.8+1),0)) for t_ in np.linspace(0,2.8,9)];X['Walk']['dr']=[(t_,(0,12*np.sin(2*np.pi*t_/1.1),0)) for t_ in np.linspace(0,1.1,9)];X['Walk']['fz']=[(t_,(0,8*np.sin(4*np.pi*t_/1.1),0)) for t_ in np.linspace(0,1.1,13)]
    X['Attack'].update({'dr':[(0,0),(.36,(0,-40,0)),(.48,(0,48,0)),(.64,(0,40,0)),(1.,0)],'fz':[(0,0),(.36,(0,-14,0)),(.48,(0,50,0)),(.64,(0,34,0)),(1.,0)]});reach(X,'R',((18,0,-10),(40,0,0),(10,0,0)),((-16,0,6),(-22,0,0),(-10,0,0)));reach(X,'L',((10,0,0),(14,0,0),(0,0,0)),((-20,0,0),(-10,0,0),(0,0,0)));d=(A[2]-A[0])*.34;X['Attack']['uaR.t']=[(0,0),(.40,tuple(-d*.8)),(.50,tuple(d)),(.62,tuple(d)),(.84,0),(1.,0)]
    X['Hit']['dr']=[(0,0),(.10,(0,24,0)),(.24,(0,-10,0)),(.44,0)];X['Death'].update({'dr':[(0,0),(.4,(0,30,0)),(.80,(0,90,0)),(.95,(0,78,0)),(1.6,(0,80,0))],'fz':[(0,0),(.5,(0,60,0)),(.84,(0,110,0)),(1.6,(0,104,0))],'uaR':[(0,0),(.6,(-10,0,0)),(.95,(52,0,-14)),(1.6,(56,0,-14))],'faR':[(0,0),(.6,0),(1.0,(20,0,0)),(1.6,(20,0,0))],'uaL':[(0,0),(.6,0),(.98,(40,0,16)),(1.6,(44,0,16))]});sway(X,TL,2,5,d=(-24,0,0))
    return a,R,dict(X=X,GAIN=1.25,SAT=1.05,CON=1.05,fy=.0,bob=.0,hop=.035,lean=4,tw=10,dfall=-94,ddrop=.0,droll=6,pit=(-9,15),dip=-.02,back=.12,lunge=.26)
# ── 새빛호텔(murder02): 닫히지 않는 7층 방화문. 벽에서 뜯겨 나온 문틀째 뒤뚱거리고, 벌어진 문틈으로 그을린 사람이 손을 내민다
def firedoor():
    a=Asm();a.op=1;R=Rig();X={k:{} for k in ('Idle','Walk','Attack','Hit','Death')};rg=np.random.default_rng(14);w=rig(R,400,300,200,120,(-.02,)*4)
    PT=enamel((112,58,50),3,rust=(46,38,36),k=1.2,edge=.12);FR=enamel((104,104,100),5,rust=(50,44,42),k=1.4,edge=.3);ST=fab((132,132,130),4,a=.16,s=(3,20));SO=fab((30,27,28),6,a=.30,s=(8,6),grain=.12);S2=fab((58,50,48),7,a=.30,s=(5,5),grain=.14);CC=fab((128,124,118),9,a=.20,s=(5,5),grain=.16);BR=fab((120,72,58),8,a=.2,grain=.12);EM=fab((255,120,48),2,a=.25);GR=fab((90,220,150),3,a=.06);SM=fab((62,60,64),5,a=.24,s=(10,8));CH=fab((168,166,158),5,a=.12)
    # 그을음은 문 위쪽으로 갈수록 짙다
    q=PT[1].copy();h=q.shape[0];q*=(1-.62*np.clip(1-np.arange(h)/h*1.7+noise(h,q.shape[1],16,31,.18).mean(1),0,1))[:,None,None];q[int(h*.86):int(h*.97)]=q[int(h*.86):int(h*.97)]*.4+np.array((120,120,116))*.6;PT=(None,q)
    W_,H_,t=.40,1.62,.055;b0=.10
    for s in (1,-1):panel(a,FR,(s*(W_+.045),b0+H_/2,0),(.048,H_/2+.05,.085),'hips')
    panel(a,FR,(0,b0+H_+.045,0),(W_+.093,.050,.085),'hips');panel(a,ST,(0,b0-.02,.0),(W_+.03,.022,.075),'hips')
    # 문틀에 달려 나온 벽 조각: 벽돌과 콘크리트
    for k,(x,y,sx,sy) in enumerate(((.535,1.56,.075,.15),(.54,1.27,.085,.12),(.525,1.02,.055,.12),(.52,.56,.055,.14),(.53,.26,.075,.13),(-.535,1.62,.08,.10),(-.52,1.40,.055,.12),(-.54,1.06,.085,.16),(-.52,.74,.05,.13),(-.53,.44,.075,.14),(-.52,.20,.055,.09),(-.30,b0+H_+.13,.13,.045),(.06,b0+H_+.14,.12,.055),(.38,b0+H_+.125,.10,.045))):box(a,CC if k%3 else BR,(x,y,-.01),(sx,sy,.085),'hips',M=rz((-3,3,4,-4)[k%4]),j=.13,seed=k+2)
    # 뒤쪽은 뜯겨 나온 계단실 벽: 층수 7, 그을음, 떨어진 회벽 아래 벽돌. 안쪽 벽에는 꺼지지 않은 불빛이 아래에서 비친다
    def wallT():
        h,w=600,300;y=np.linspace(0,1,h)[:,None];X_=np.abs(np.linspace(-1,1,w)[None]);n_=noise(h,w,34,77,.9)+noise(h,w,7,78,.22);q=np.ones((h,w,3),np.float32)*np.array((158,153,142),np.float32);q*=(1+.09*noise(h,w,8,5,.9)+.05*noise(h,w,1.2,6,1.))[...,None]
        bk=np.zeros((h,w,3),np.float32);bk[:]=(70,64,60);rg_=np.random.default_rng(8)
        for r_ in range(0,h,30):
            for c_ in range(-30+(r_//30%2)*30,w,60):bk[r_+4:r_+30,max(0,c_+4):c_+60]=np.array((142,80,60),np.float32)*rg_.uniform(.78,1.16);bk[r_+4:r_+7,max(0,c_+4):c_+60]*=1.22
        bk*=(1+.10*noise(h,w,2,9,1.))[...,None]
        q=np.clip(q,0,255).astype(np.uint8);cv2.putText(q,'7',(84,300),cv2.FONT_HERSHEY_DUPLEX,7.6,(38,82,74),26,cv2.LINE_AA);q=q.astype(np.float32);q[noise(h,w,2.2,31,1.)>1.75]=(150,146,136)
        m=(X_*.5+np.abs(y-.56)*.55+n_*.5>.80);k8=np.ones((9,9),np.uint8);d1=cv2.dilate(m.astype(np.uint8),k8)>0;d2=cv2.dilate(np.roll(m,5,0).astype(np.uint8),np.ones((3,3),np.uint8))>0
        q[d1]=(206,200,186);q[m]=bk[m];sh=m&~np.roll(m,6,0);q[sh]*=.42   # 떨어진 회벽의 밝은 턱과 그 아래 그늘
        for x0,y0 in ((150,330),(60,250),(236,400)):   # 갈라진 금
            p=np.array((x0,y0),float)
            for _ in range(26):o=p.copy();p=p+rg_.normal((.8,7),(5,3));cv2.line(q,tuple(int(v) for v in o),tuple(int(v) for v in p),(58,54,50),2,cv2.LINE_AA)
        k=np.clip(.62-y*1.9+noise(h,w,20,9,.16),0,.78)[...,None];q=q*(1-k)+np.array((26,23,24))*k;return None,np.clip(q,0,255).astype(np.float32)
    def glowT():
        h,w=320,160;y=np.linspace(0,1,h)[:,None];k=np.clip((y-.35)*1.5+(noise(h,w,30,3,.9)-.5)*.8,0,1)[...,None];q=np.array((28,24,25))*(1-k)+np.array((176,66,30))*k;return None,q.astype(np.float32)
    oboxi(a,V(0,b0+H_/2,-.135),ry(180),V(W_+.05,H_/2+.03,.034),a.tex(np.clip(wallT()[1],0,255).astype(np.uint8)),'hips',rg=np.random.default_rng(1),j=.0);panel(a,glowT(),(0,b0+H_/2,-.070),(W_-.002,H_/2-.002,.004),'hips')
    # 꺼지지 않는 비상구 표시등
    c=V(0,b0+H_+.045+.17,.05);box(a,ST,c,(.20,.075,.045),'hips',M=rz(-5));panel(a,label('7F',(236,255,244),(34,120,84)),c+V(0,0,.047),(.18,.060,.004),'hips',M=rz(-5));pipe(a,ST,[c+V(.12,-.07,-.02),c+V(.13,-.14,-.03)],3,'hips',n=3,m=5)
    # 문짝: +x 쪽 경첩, 34도 벌어짐
    M=ry(34);h0=V(W_,b0+H_/2,.05);R.add('dr',h0,h0+V(0,-.4,0),'hips');c=h0+M@V(-W_,0,.0);panel(a,PT,c,(W_-.004,H_/2-.012,.036),'dr',M=M);panel(a,SO,c-M@V(0,0,.038),(W_-.02,H_/2-.03,.005),'dr',M=M)
    for y in (.38,-.30):   # 눌린 판 무늬
        for p,q_ in (((-.26,.20),(.26,.20)),((.26,.20),(.26,-.20)),((.26,-.20),(-.26,-.20)),((-.26,-.20),(-.26,.20))):pipe(a,S2,[c+M@V(p[0],y+p[1],.037),c+M@V(q_[0],y+q_[1],.037)],2.4,'dr',n=3,m=5)
    panel(a,label('방화문' if 0 else 'FIRE',(230,216,206),(140,44,38)),c+M@V(0,.52+.13,.038),(.13,.045,.003),'dr',M=M);p=c+M@V(-.31,.03,.04);box(a,ST,p,(.032,.085,.010),'dr',M=M);pipe(a,ST,[p+M@V(0,.02,.0),p+M@V(0,.02,.055),p+M@V(.05,.02,.062),p+M@V(.15,.005,.058)],[4,4.2,4.4,3.6],'dr',n=10,m=8)
    for y in (.55,0,-.55):pipe(a,ST,[h0+V(.004,y-.06,.02),h0+V(.004,y+.06,.02)],5,'hips',n=3,m=8)
    e0=c+M@V(-.05,.72,-.03);pipe(a,ST,[e0,e0+V(-.02,.02,-.14),V(.18,b0+H_-.02,.0)],[4.2,3.6,3.6],'dr',n=8,m=6)   # 도어클로저
    for k in range(5):q0=c+M@V(rg.uniform(-.3,.3),rg.uniform(-.5,.3),.036);pipe(a,SO,[q0,q0+M@V(rg.uniform(-.06,.06),rg.uniform(-.16,-.08),.002)],[2,.6],'dr',n=3,m=4)
    # 문틈의 그을린 사람: 얼굴 없는 검은 몸, 갈라진 틈의 불씨
    R.add('bd',V(-.06,.16,-.02),V(-.14,1.25,.02),'hips');pipe(a,SO,[V(-.06,.14,-.05),V(-.07,.45,-.05),V(-.09,.85,-.04),V(-.11,1.10,-.02),V(-.13,1.24,.0),V(-.14,1.30,.02)],[17,20,23,27,19,8],'bd',n=16,m=14,fl=.62)
    R.add('nk',V(-.14,1.28,.02),V(-.17,1.42,.07),'bd');hc=V(-.175,1.425,.075);pipe(a,SO,[V(-.14,1.26,.02),hc+V(.01,-.08,-.02)],[8,8],'nk',n=4,m=9);pipe(a,S2,[hc+V(0,-.125,.01),hc+V(0,-.10,.015),hc+V(0,-.03,.0),hc+V(0,.05,-.01),hc+V(0,.10,-.015),hc+V(0,.115,-.015)],[5,11,16.5,17.5,11,1],'nk',n=14,m=14)
    for s in (1,-1):ball(a,SO,hc+V(s*.036,.012,.066),.026,'nk',ax=(s*.4,0,1),sq=.5,n=5,m=9);ball(a,EM,hc+V(s*.037,.010,.078),.0095,'nk',ax=(s*.4,0,1),sq=.6,n=4,m=7)
    pipe(a,EM,[hc+V(-.03,-.052,.076),hc+V(0,-.060,.082),hc+V(.03,-.052,.076)],[.6,2.,.6],'nk',n=6,m=5)
    for P in ([(-.17,1.12,.115),(-.12,1.04,.108),(-.15,.94,.09),(-.10,.86,.078)],[(-.06,1.08,.11),(-.09,.99,.10)]):pipe(a,EM,[V(*p) for p in P],[.6,1.8,1.6,.5][:len(P)],'bd',n=10,m=5)
    A=armb(a,R,[(-.22,1.17,.02),(-.38,1.03,.30),(-.20,1.08,.58),(-.18,1.08,.72)],[12.5,11,8.5,9,7.5],SO,S2,'R',on='bd',m=11);claw(a,S2,A[2],A[3]-A[2],(0,-1,.1),'haR',L=.20,r=4.4,w=.11,sp=.6,curl=.5);pipe(a,EM,[A[1]*.6+A[2]*.4+V(.0,.042,.0),A[1]*.35+A[2]*.65+V(.01,.043,.0)],[1.6,.5],'faR',n=5,m=4)
    g_=c+M@V(-W_+.01,.18,-.01);B=armb(a,R,[(-.03,1.15,.0),(-.10,1.06,.17),tuple(g_-M@V(-.02,.0,.07)),tuple(g_+M@V(-.03,0,.03))],[11,10,8,8.5,7],SO,S2,'L',on='bd',m=10)
    for k in range(4):q0=g_+M@V(.0,.045-.030*k,0);pipe(a,S2,[q0+M@V(-.004,0,-.06),q0+M@V(-.020,.002,.0),q0+M@V(-.006,.0,.046),q0+M@V(.055,-.006,.045)],[4.4,4.6,4.2,2.6],'dr',n=9,m=7)
    # 문 밑과 위로 새어 나오는 연기
    TL=[]
    for i,(x,y,z,r) in enumerate(((-.30,.13,.09,.075),(-.17,.12,.13,.095),(-.03,.13,.16,.07),(-.22,.17,.20,.055),(-.34,b0+H_-.04,.07,.07),(-.22,b0+H_-.03,.10,.085),(-.10,b0+H_-.05,.09,.06),(-.27,b0+H_+.05,.13,.06))):b='sm%d'%i;R.add(b,V(x,y,z),V(x,y+.1,z),'hips');TL.append(b);ball(a,SM,V(x,y,z),r,b,ax=(.2*(-1)**i,1,.1),sq=.72,n=7,m=11)
    # 발: 문틀 아래 부서진 바닥
    for s in (1,-1):box(a,CC,(s*(W_+.03),.045,.0),(.11,.046,.14),'hips',M=rz(s*3),j=.18,seed=9+s);box(a,BR,(s*(W_+.13),.035,.07),(.05,.034,.06),'hips',M=ry(s*20),j=.2,seed=12+s)
    X['Idle'].update({'dr':[(t_,(0,7*np.sin(2*np.pi*t_/2.8),0)) for t_ in np.linspace(0,2.8,9)],'nk':wv(6,.2,2.8),'uaR':wv(4,.1,2.8),'faR':wv(5,.35,2.8)});X['Walk'].update({'dr':[(t_,(0,13*np.sin(2*np.pi*t_/1.1),0)) for t_ in np.linspace(0,1.1,9)],'nk':wv(7,.2,1.1),'uaR':wv(7,.1,1.1)})
    X['Attack'].update({'dr':[(0,0),(.36,(0,-28,0)),(.48,(0,58,0)),(.64,(0,50,0)),(1.,0)],'bd':[(0,0),(.40,(-1,0,0)),(.50,(13,0,0)),(.62,(13,0,0)),(1.,0)],'nk':[(0,0),(.40,(-10,0,0)),(.50,(-18,0,0)),(.62,(-16,0,0)),(1.,0)]});reach(X,'R',((26,0,-8),(24,0,0),(10,0,0)),((-22,0,8),(-10,0,0),(-10,0,0)));d=(A[2]-A[0])*.30;X['Attack']['uaR.t']=[(0,0),(.40,tuple(-d*.6)),(.50,tuple(d)),(.62,tuple(d)),(.84,0),(1.,0)]
    X['Hit']['dr']=[(0,0),(.10,(0,26,0)),(.24,(0,-10,0)),(.44,0)];X['Death'].update({'dr':[(0,0),(.4,(0,34,0)),(.8,(0,-26,0)),(1.6,(0,-30,0))],'bd':[(0,0),(.5,(9,0,0)),(1.6,(4,0,0))],'uaR':[(0,0),(.6,(-20,0,-10)),(.95,(-64,0,-16)),(1.6,(-66,0,-16))]})
    for i,b in enumerate(TL):
        for nm,T_ in (('Idle',2.8),('Walk',1.1)):X[nm][b+'.t']=[(t_,(.022*np.sin(2*np.pi*(t_/T_+i*.21)),.026*np.sin(2*np.pi*(t_/T_+i*.37)),.02*np.cos(2*np.pi*(t_/T_+i*.21)))) for t_ in np.linspace(0,T_,9)]
    return a,R,dict(X=X,GAIN=1.52,SAT=1.05,CON=1.05,fy=.0,bob=.0,hop=.03,lean=4,tw=12,dfall=84,ddrop=.0,droll=5,pit=(-9,14),dip=-.02,back=.12,lunge=.24)
D2={'fridge':fridge,'firedoor':firedoor}
if __name__=='__main__':
    n=sys.argv[1]
    if n in D2:makeF(D2[n],n,sys.argv[2])
    else:go({**__import__('home1').D})
