"""감정의 탑 층마다의 몹 열넷(R3454): 앞·옆·뒤 원화를 보고 덩어리로 새로 짓는다. python emo.py <이름> <나갈 자리>
떠 있는 몹이라 다리가 없다: fclips = 떠서 흔들리기·기울여 다가오기·당겼다 덮치기·움찔·내려앉아 무너지기. 뼈마다의 덧동작은 X"""
import json,os,time
from dream import *
from dkit import _t
from mot import Engine,S_,C_
YY=lambda v:488-v*KG
FK=dict(SAT=1.08,CON=1.05,GAIN=1.4,CR=-.1,floor=.0,fy=.10,WT=1.1,lean=9,bob=.035,yaw=5,back=.17,lunge=.32,pit=(-14,20),tw=14,dip=.05,dfall=78,ddrop=.0,droll=6,dyaw=14,X={},hop=0.)
def fclips(e,K):
    IT=2.8;WT=K['WT'];fy=K['fy'];h=K['hop'];A,B_=K['pit'];tw=K['tw'];has=lambda b:b in e.J
    def g(d):return e.mkd({k:v for k,v in d.items() if has(k.split('.')[0].replace('*','L'))})
    idle=lambda t:(lambda p:g({'hips.t':(.008*S_(p,.2),fy+K['bob']*S_(p),0),'hips':(1.6*S_(p,.1),K['yaw']*.7*S_(p,.3),1.4*S_(p,.2)),'chest':(1.8*S_(p,.2),2*S_(p,.4),0),'head':(2.5*S_(p,.35),5*S_(p,.45),1.5*S_(p,.3))}))(t/IT)
    def walk(t):
        p=t/WT
        if h:return g({'hips.t':(0,fy+h*abs(S_(p)),.02*C_(2*p)),'hips':(K['lean']*.5+3*C_(2*p),K['yaw']*S_(p),7*S_(p,.25)),'chest':(2+3*S_(2*p,.1),0,-4*S_(p,.25)),'head':(-3*S_(2*p,.2),-4*S_(p),-3*S_(p,.25))})
        return g({'hips.t':(.014*S_(p,.1),fy+K['bob']*S_(2*p),0),'hips':(K['lean']+2*S_(2*p,.15),K['yaw']*S_(p),3.5*S_(p,.1)),'chest':(3+2*S_(2*p,.25),-3*S_(p,.1),0),'head':(-K['lean']*.8+2.5*S_(2*p,.4),2*S_(p,.2),0)})
    bk,ln,dp=K['back'],K['lunge'],K['dip'];q=lambda y,z,x,w,c,hd,r=0.:{'hips.t':(0,fy+y,z),'hips':(x*.65,w,r),'chest':(x*.55,w*.5,0),'head':(hd,-w*.8,0)}
    rk=[(0,q(0,0,0,0,0,0)),(.12,q(-.01,-.03,A*.25,-tw*.2,0,2)),(.34,q(.05,-bk*.93,A*.93,-tw*.9,0,-A*.6)),(.42,q(.06,-bk,A,-tw,0,-A*.7)),(.50,q(-dp,ln*.96,B_*.95,tw*.6,0,-B_*.5)),(.58,q(-dp*1.2,ln,B_,tw*.7,0,-B_*.5)),(.76,q(-.01,ln*.35,B_*.3,tw*.2,0,-2)),(1.,q(0,0,0,0,0,0))]
    hk=[(0,q(0,0,0,0,0,0)),(.06,q(.02,-.10,-13,8,0,-9,6)),(.17,q(.01,-.05,-6,3,0,-4,2)),(.30,q(0,.01,2,0,0,2)),(.44,q(0,0,0,0,0,0))]
    f=K['dfall'];o=K['droll'];w=K['dyaw'];dd=lambda k:fy*(1-k)-K['ddrop']*k;D=lambda k,x,r,y0=0.:{'hips.t':(.02*k,dd(k)+y0,.05*k),'hips':(x*.8,w*k,r),'chest':(x*.16,w*.2*k,r*.4),'head':(x*.12,-w*.4*k,r*.8)}
    dk=[(0,q(0,0,0,0,0,0)),(.12,{**D(0,-12,6,.05),'head':(-14,-6,5)}),(.36,D(.45,6,-o*.5)),(.58,D(1.,f*.45,o*.4)),(.80,D(1.,f,o)),(.90,D(1.,f*.95,o*.8,.012)),(1.04,D(1.,f,o)),(1.6,D(1.,f*1.01,o))]
    k=lambda r:e.keyed([(t,{a:v for a,v in d.items() if has(a.split('.')[0])}) for t,d in r])
    return [('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',k(rk),1.,False),('Hit',k(hk),.44,False),('Death',k(dk),1.6,False)]
def makeF(f,name,out):
    T0=time.time();a,R,K=f();K={**FK,**K};K=__import__('tuned_apply').apply(name,K);P,N,F=np.vstack(a.P),nz(np.vstack(a.N)),np.vstack(a.F);im,uv=a.pack();g=P[:,1].min();P=P-V(0,g,0)
    for b in R.J:
        if b!='root':R.J[b]=R.J[b]-V(0,g,0);R.T[b]=R.T[b]-V(0,g,0)
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in a.W],'tag':'body'}]
    e=Engine(R,M.parts,lift='hips',clamp=('Walk','Attack','Hit','Death'),floor=K['floor']);X=K['X']
    def ex(fn,x):
        if not x:return fn
        T={b:(np.array([t for t,_ in r]),np.array([np.zeros(3) if np.isscalar(v) else v for _,v in r],float)) for b,r in x.items()}
        def h(t):
            o=fn(t)
            for b,(k,v) in T.items():i=int(np.clip(np.searchsorted(k,t)-1,0,len(k)-2));u=np.clip((t-k[i])/(k[i+1]-k[i]),0,1);u=u*u*(3-2*u);o[b]=o[b]+v[i]*(1-u)+v[i+1]*u
            return o
        return h
    res=e.author([(n,ex(fn,X.get(n)),d,l) for n,fn,d,l in fclips(e,K)],verbose=os.environ.get('VB')=='1');im=tone(im,K['SAT'],K['CON'],K['GAIN'],K['CR']);Image.fromarray(im).save(out+'.png')
    print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,im,res),'높이',round(float(P[:,1].max()),2),'폭',round(float(np.ptp(P[:,0])),2),'깊이',round(float(np.ptp(P[:,2])),2),'삼각형',len(F),round(time.time()-T0,1),'초')
def rig(R,hy,cy,ny,ty,z=(0,0,0,0)):
    """hips chest head 세 마디(y 화소)"""
    R.add('root',V(0,0,0),V(0,.1,0));Q=[V(0,Y(y),q) for y,q in zip((hy,cy,ny,ty),z)]
    for i,(b,p) in enumerate((('hips','root'),('chest','hips'),('head','chest'))):R.add(b,Q[i],Q[i+1],p)
    y0,y1=Y(cy),Y(ny)
    def w(q):
        t=float(sm(y0-.10,y0+.10,q[1]));u=float(sm(y1-.05,y1+.05,q[1]));o={'hips':1-t,'chest':t*(1-u),'head':t*u};return {b:x for b,x in o.items() if x>.01}
    return w
def armb(a,R,P,r,T1,T2,n,on='chest',m=10):
    """어깨·팔꿈치·손목·손끝 m 좌표. 뼈 uaX faX haX"""
    P=[V(*p) for p in P];pr=on
    for i,b in enumerate(('ua','fa','ha')):R.add(b+n,P[i],P[i+1],pr);pr=b+n
    if T1 is not None:pipe(a,T1,[P[0],P[0]*.5+P[1]*.5,P[1]],r[:3],'ua'+n,n=9,m=m);pipe(a,T2,[P[1]*1.02-P[0]*.02,P[1]*.55+P[2]*.45,P[2]],[r[2]*1.02,r[3],r[4]],'fa'+n,n=9,m=m)
    return P
def claw(a,T,p,d,nrm,b,L=.20,r=5.,w=.10,sp=.5,curl=.5,thumb=1,nail=None,m=7,k4=4):
    """손목 p 에서 d 로 뻗은 손. nrm 손바닥이 보는 쪽, L 손가락 길이, sp 벌어짐, curl 굽음, thumb 엄지 쪽 ±1(d×nrm)"""
    p=np.asarray(p,float);d=nzv(d);u=nzv(np.cross(d,nrm));nr=np.cross(u,d);pipe(a,T,[p-d*.03,p+d*w*.45,p+d*w],[w*KG*.36,w*KG*.52,w*KG*.46],b,n=7,m=10,fl=.55,side=tuple(u))
    for i in range(k4):
        s=(i-(k4-1)/2)/((k4-1)/2);k=1-.13*abs(s-.15);e=nzv(d+u*s*sp*.55);q=p+d*w*.92+u*s*w*.42;c=[q,q+e*L*.40*k+nr*L*.03*curl,q+e*L*.74*k+nr*L*.20*curl,q+e*L*.98*k+nr*L*.46*curl];pipe(a,T,c,[r*1.05,r*1.12,r*.92,r*.42],b,n=9,m=m)
        if nail is not None:pipe(a,nail,[c[2]*.25+c[3]*.75,c[3],c[3]+e*L*.16+nr*L*.18*curl],[r*.62,r*.56,r*.12],b,n=4,m=5)
    q=p+d*w*.30+u*thumb*w*.42;e=nzv(d*.55+u*thumb*.9);pipe(a,T,[q,q+e*L*.36,q+e*L*.60+d*L*.12+nr*L*.12],[r*1.2,r*1.1,r*.5],b,n=7,m=m)
def poly(a,A,p,at,n,b,k=1.,T=3.,piv=None,roll=0.,M=None,**kw):
    q=np.array(p);piv=piv or tuple((q.min(0)+q.max(0))/2);leaf(a,A,p,T,b,np.asarray(at,float),piv,M=k*(fr(n,roll=roll) if M is None else M),**{**dict(R=T,tri=160),**kw})
def reach(X,n,wind,hit,hold=.62):
    """한 팔: 당김·뻗음 (ua,fa,ha)"""
    for b,u,v in zip(('ua','fa','ha'),wind,hit):X.setdefault('Attack',{})[b+n]=[(0,0),(.12,tuple(np.array(u,float)*.2)),(.40,u),(.50,v),(hold,v),(.80,tuple(np.array(v,float)*.3)),(1.,0)]
def sway(X,L,i_=5,w_=9,WT=1.1,d=None):
    """늘어진 것들: 뼈마다 어긋나게 흔들린다"""
    for i,b in enumerate(L):
        X.setdefault('Idle',{})[b]=wv(i_,i*.13,2.8);X.setdefault('Walk',{})[b]=[(t,(v[0]+w_*.8,v[1],v[2])) for t,v in wv(w_,i*.17,WT)]
        if d is not None:X.setdefault('Death',{})[b]=[(0,0),(.4,tuple(np.array(d,float)*.4)),(.85,d),(1.6,d)]
    return X
def nailbox(a,T,c,h,b,M=np.eye(3),**k):box(a,T,c,h,b,M=M,**k)
def receiptT(seed=0,h=256,w=128,c=(204,202,194)):
    """감열지: 가게 이름, 줄마다 물건 값, 막대 부호, 물에 번진 자리"""
    rg=np.random.default_rng(seed);q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,10,seed,.08)+noise(h,w,1.,seed+1,.03))[...,None];y=6
    while y<h-14:
        z=rg.random()
        if z<.10:
            for x in range(18,w-18,2):
                if rg.random()<.55:q[y:y+11,x:x+1]*=.35
            y+=16
        elif z<.22:q[y+1:y+2,8:w-8:3]*=.45;y+=6
        else:q[y:y+2,10:10+int(rg.integers(24,58))]*=.52;q[y:y+2,w-10-int(rg.integers(10,24)):w-10]*=.45;y+=6
    s=np.clip(noise(h,w,16,seed+5),0,2)[...,None]*.16;return None,np.clip(q*(1-s)+np.array((120,134,150))*s*.6,0,255)
# ── 1. 젖은 배달 영수증의 잔영: 영수증 두건, 우는 흰 탈, 품속의 켜진 전화기, 끝없이 말려 나오는 꼬리
def receipt():
    F=dart('tm01f');S_a=dart('tm01s');a=Asm();a.op=1;R=Rig();X={};w=rig(R,400,330,232,150,(0,.0,.04,.10))
    RC=[receiptT(i,c=c) for i,c in ((1,(206,204,196)),(4,(188,188,184)),(7,(214,210,198)))];PA=mean(mat(F,196,250,236,320,4,2),150,.22);DK=fab((26,28,32),2);BL=mean((None,F[1][258:298,262:280]),150,.5)
    f=shell(a,PA,[226,238,262,300,340,380,412,430],[.07,.17,.215,.19,.155,.13,.09,.03],[.06,.12,.155,.145,.12,.10,.07,.02],[.05,.04,.02,.0,.0,.0,-.01,-.02],w,n=20,m=18)
    P1=(F,[(238,228),(214,236),(196,262),(182,290),(188,304),(206,290),(222,300),(246,276),(250,244)],(238,234),40);P2=(F,[(204,302),(194,318),(202,336),(222,332),(244,350),(248,330),(232,312)],(214,304),20);P3=(S_a,[(196,232),(172,262),(158,294),(168,318),(186,300),(204,312),(222,280),(226,250)],(208,236),30)
    ST=lambda q,k=0:(sheet(q),[(226,196),(286,196),(290,280),(284,372),(270,362),(258,380),(244,364),(232,374),(224,290)],(256,200),(-6,5,9)[k])
    H=[]
    for y,gs,pc,k,tag,on in ((226,(-150,-100,-52,52,100,150,180),[P1,P3],.95,'a','chest'),(268,(-160,-118,-76,-34,40,80,122,164),[ST(RC[0]),P1,ST(RC[1],1)],.62,'b','chest'),(312,(-140,-92,-44,0,48,96,144,186),[ST(RC[2],2),P2,ST(RC[0])],.60,'c','hips'),(356,(-120,-60,8,62,122,180),[ST(RC[1]),ST(RC[2],1)],.52,'d','hips')):H+=hem(a,R,f,pc,y,gs,k,on=on,tag=tag,ln=.3,curl=-.5,tri=110,lean=.10,sp=.20,T_=2.4)
    # 두건: 앞이 열린 자루와 구멍 뚫린 가장자리
    c=V(0,Y(196),.12);M=rx(12);q=lambda y,z:_t(c+M@V(0,y,z));rod(a,PA,[q(-.02,-.20),q(.0,-.17),q(.02,-.10),q(.03,-.02),q(.03,.055),q(.028,.062)],[4,22,33,36,34,31],'head',n=15,m=18,fl=1.22)
    loop(a,RC[2],c+M@V(0,.03,.055),M@V(0,.12,1),.172,.205,4.6,'head',n=28,m=7);[ball(a,DK,c+M@V(.178*np.sin(t),.03+.212*np.cos(t),.072),.0085,'head',ax=(0,0,1),sq=.5,n=3,m=6) for t in np.linspace(-2.1,2.1,17)]
    pipe(a,RC[2],[c+M@V(0,.23,.02),c+M@V(0,.29,-.06),c+M@V(.02,.27,-.16)],[13,8,2],'head',n=8,m=8)
    for g,k in ((-140,.9),(140,.9),(180,1.),(-96,.8),(96,.8)):r=np.radians(g);poly(a,sheet(RC[0]),[(214,200),(296,196),(312,268),(290,300),(262,282),(236,306),(206,272)],c+V(np.sin(r)*.15,-.06,np.cos(r)*.18-.03),(np.sin(r),.25,np.cos(r)),'head',k=.70*k,T=2.2,piv=(256,204),roll=g%13-6,curl=-.6,tri=80)
    # 흰 탈
    rod(a,DK,[q(.03,-.02),q(.03,.045)],[29,28],'head',n=3,m=14,fl=1.2);poly(a,F,[(250,186),(258,174),(270,168),(282,172),(292,184),(294,200),(290,214),(282,228),(276,238),(268,228),(258,216),(250,202)],c+M@V(0,.0,.085),(0,-.10,1),'head',k=1.42,T=12,piv=(272,200),R=16,tri=420)
    for s in (1,-1):
        for i in range(3):pipe(a,DK,[c+M@V(s*(.05+.022*i),-.05,.13-.01*i),c+M@V(s*(.052+.024*i),-.10-.03*i,.125-.01*i)],[1.8,.5],'head',n=4,m=4)
    # 켜진 전화기
    p=V(.02,Y(278),f(278)[1]+f(278)[2]+.045);Mp=ry(6)@rz(-4)@rx(-6);box(a,DK,p,(.082,.128,.016),'chest',M=Mp);poly(a,F,[(260,258),(281,258),(281,296),(260,296)],p+Mp@V(0,0,.019),(0,0,1),'chest',k=1.28,T=1.6,M=1.28*Mp,tri=60);box(a,fab((74,80,92),3),p-Mp@V(0,0,.004),(.092,.138,.012),'chest',M=Mp)
    # 소매만 남은 팔
    for s,n in ((1,'L'),(-1,'R')):
        P=armb(a,R,[(s*.17,Y(250),.03),(s*.27,Y(300),.06),(s*.24,Y(322),.23),(s*.20,Y(318),.33)],[13,12,10,11,13],PA,RC[1],n,m=10)
        for i,(t,rr) in enumerate(((.2,-20),(.55,30),(.85,-10))):poly(a,sheet(RC[i]),[(222,196),(290,196),(298,262),(280,300),(262,288),(246,310),(228,290),(218,250)],P[1]*(1-t)+P[2]*t+V(s*.03,-.01,0),(s*.8,-.1,.5),'fa'+n,k=.52,T=2.,piv=(256,204),roll=rr,curl=-1.,tri=70)
        for i in range(3):pipe(a,RC[i],[P[2]+V(0,(i-1)*.025,0),P[2]+V(-s*.02,(i-1)*.05+.02,.10),P[2]+V(-s*(.02+.03*i),-.06-.03*i,.16),P[2]+V(-s*(.05+.03*i),-.15-.03*i,.12)],[9,10,7,1.5],'ha'+n,n=11,m=7,fl=.22,side=(1,0,.2))
    # 말려 나오는 꼬리
    TL=tail(a,R,RC[0],[V(0,Y(392),-.02),V(.05,Y(420),.05),V(-.09,Y(442),.08),V(-.02,Y(462),-.07),V(.12,Y(470),.02),V(.05,Y(482),.12)],[17,20,18,16,13,2],'t','hips',N=5,n=34,m=8)
    n0=len(a.P[-1]);p=a.P[-1];
    for b,s0 in zip(TL,range(5)):X.setdefault('Attack',{})[b]=[(0,0),(.40,(24-4*s0,0,0)),(.50,(-52+3*s0,0,0)),(.60,(-56+3*s0,0,0)),(.80,(-14,0,0)),(1.,0)]
    sway(X,TL,7,8,d=(-14,0,10));X=swing(X,[(b,g) for b,g in H],i_=3,w_=8,d=20,WT=1.1)
    for n,s in (('L',1),('R',-1)):reach(X,n,((28,0,0),(-30,0,0),(0,0,0)),((-46,0,0),(16,0,0),(-16,0,0)));X['Idle']['ua'+n]=wv(4,.1,2.8);X['Walk']['ua'+n]=wv(7,.2,1.1)
    return a,R,dict(X=X,GAIN=1.28,SAT=1.1,lean=12,ddrop=.30,dfall=84,lunge=.34)
# ── 2. 번호 없는 우편함 인식기: 겹겹의 우편함 비늘, 투입구에서 나온 팔, 먼지 연기 꼬리
def mailbox():
    F=dart('tm02f');Q_=dart('tm02s');a=Asm();a.op=1;R=Rig();X={};w=rig(R,340,300,170,140,(0,0,0,0));yc=258;c=V(0,Y(yc),0)
    IR=mean(mat(Q_,240,216,300,240,4,2),92,.26);PL=mean(mat(Q_,170,262,196,296,3,2),82,.26);DK=fab((20,17,16),2);ST=mean(mat(Q_,180,200,200,240,2,3),72,.2);RU=mix(PL,(120,66,40),.45);SK=mean(mat(Q_,322,294,350,306,3,1),150,.16);LB=fab((196,186,158),5);CL=mean(mat(Q_,290,276,306,310,2,2),120,.24);SM=fab((132,126,118),9,a=.22)
    ball(a,DK,c,.47,'hips',n=14,m=20)
    # 비늘 = 뚜껑이 반달로 말린 우편함
    for i,(el,n_) in enumerate(((66,5),(42,9),(18,12),(-6,13),(-30,11),(-52,7))):
        for k in range(n_):
            az=360*(k+.5*(i%2))/n_+(0 if i%2 else 360/n_*.0);az=(az+180)%360-180
            if abs(az)<37 and -40<el<34:continue
            e_=np.radians(el);z_=np.radians(az);d=V(np.sin(z_)*np.cos(e_),np.sin(e_),np.cos(z_)*np.cos(e_));t=nzv(np.cross(V(0,1,0),d));u=np.cross(d,t);p=c+d*.47;h=.115;wd=.108 if el>50 else .118
            M=np.stack([t,u,d],1);T=(PL,RU,IR)[(i+k)%3];arc=[p+t*np.cos(x)*wd+u*(np.sin(x)*h*.62+.02)+d*(.035+.030*np.sin(x)) for x in np.linspace(-.25,np.pi+.25,9)]
            lid=[(pp-d*.10,pp+d*.035) for pp in arc];V_=np.array([q for pr in lid for q in pr]);Fc=[];
            for j in range(8):b0=2*j;Fc+=[(b0,b0+1,b0+3),(b0,b0+3,b0+2)]
            N_=np.array([nzv((V_[2*(j//2)]-(p+u*.02))-d*((V_[2*(j//2)]-(p+u*.02))@d)) for j in range(len(V_))]);Fc=np.array(Fc);g=np.cross(V_[Fc[0,1]]-V_[Fc[0,0]],V_[Fc[0,2]]-V_[Fc[0,0]])
            if g@N_[0]<0:Fc=Fc[:,::-1]
            a.add(V_,N_,Fc,a.tex(cv2.resize(np.clip(T[1],0,255).astype(np.uint8),(96,48))),np.array([(j/8,s_) for j in range(9) for s_ in (0,1)],float),'hips');loop_=[q_+d*.036 for q_ in arc];pipe(a,IR,loop_,3.6,'hips',n=12,m=5)
            box(a,T,p+d*.030-u*.03,(wd*.92,h*.46,.012),'hips',M=M,seed=k);box(a,DK,p+d*.040+u*.035,(wd*.66,.012,.008),'hips',M=M);box(a,LB,p+d*.044-u*.030,(wd*.48,.018,.006),'hips',M=M,j=.02)
    # 감은 쇠띠
    for ax,r_ in (((1,0,.32),.535),((1,0,-.32),.535),((.25,1,.0),.545)):
        ax=nzv(ax);u=nzv(np.cross(ax,(0,0,1) if abs(ax[2])<.7 else (0,1,0)));v=np.cross(ax,u);L=[c+(u*np.cos(t)+v*np.sin(t))*r_ for t in np.linspace(0,2*np.pi,41)];L=L if ax[1]<.5 else None
        if L is None:continue
        # 앞의 투구 자리는 비운다
        seg=[];cur=[]
        for q in L:
            d=nzv(q-c)
            if d[2]>.72 and -.62<d[1]<.60:
                if len(cur)>3:seg.append(cur)
                cur=[]
            else:cur.append(q)
        if len(cur)>3:seg.append(cur)
        for s_ in seg:pipe(a,ST,s_,[9]*len(s_),'hips',n=max(10,len(s_)),m=7,fl=.42,side=tuple(ax));[bolt(a,IR,q+nzv(q-c)*.02,'hips',r=.016,ax=nzv(q-c)) for q in s_[2::5]]
    # 앞의 큰 우편함: 상자, 덮개, 어두운 투입구
    o=c+V(0,.0,.42);box(a,PL,o+V(0,-.13,.02),(.235,.115,.13),'hips',j=.02);box(a,IR,o+V(0,-.125,.155),(.205,.092,.012),'hips',j=.02)
    box(a,DK,o+V(0,.03,.03),(.215,.052,.10),'hips');cap=[(.0,.0,-.10),(.0,.0,.06),(0,.0,.15),(0,0,.19)]
    A_=[];N_=[];U_=[];rows=[(.262,-.16),(.268,.02),(.272,.14),(.262,.20),(.225,.225)]
    for j,(r_,z) in enumerate(rows):
        for i,t in enumerate(np.linspace(0,np.pi,15)):n1=V(np.cos(t),np.sin(t)*.92,.0 if j<3 else .9);A_.append(o+V(np.cos(t)*r_,.075+np.sin(t)*r_*.80,z));N_.append(nzv(n1));U_.append((i/14,j/4))
    k0=len(A_);A_.append(o+V(0,.13,.232));N_.append(V(0,0,1));U_.append((.5,.9));Fc=[(j*15+i,j*15+i+1,j*15+i+16) for j in range(4) for i in range(14)]+[(j*15+i,j*15+i+16,j*15+i+15) for j in range(4) for i in range(14)]+[(60+i,61+i,k0) for i in range(14)]+[(74,60,k0)];A_,N_,Fc=np.array(A_),np.array(N_),np.array(Fc);g=np.cross(A_[Fc[:,1]]-A_[Fc[:,0]],A_[Fc[:,2]]-A_[Fc[:,0]]);bad=(g*N_[Fc[:,0]]).sum(1)<0;Fc[bad]=Fc[bad][:,::-1]
    a.add(A_,N_,Fc,a.tex(cv2.resize(np.clip(fab((108,80,64),9,a=.30)[1],0,255).astype(np.uint8),(200,120))),np.array(U_),'hips');pipe(a,IR,[o+V(np.cos(t)*.272,.075+np.sin(t)*.272*.80,.145) for t in np.linspace(0,np.pi,15)],4.6,'hips',n=20,m=6);pipe(a,ST,[o+V(-.285,.078,.18),o+V(.285,.078,.18)],7,'hips',n=5,m=7);[bolt(a,ST,o+V(np.cos(t)*.20,.075+np.sin(t)*.155,.238),'hips',r=.016) for t in (.5,1.1,2.04,2.64)]
    for s in (1,-1):pipe(a,RU,[o+V(s*.232,.05,.10),o+V(s*.238,-.245,.13)],6,'hips',n=5,m=7,fl=.6)
    # 투입구에서 나온 팔: 너덜너덜한 소매
    P=armb(a,R,[(0,Y(yc)+.015,.40),(.0,Y(yc)-.005,.66),(.0,Y(yc)-.045,.84),(.0,Y(yc)-.06,.96)],[14,13,11,11,8.5],SK,SK,'R','hips',m=12);pipe(a,CL,[P[0]+V(0,0,-.05),P[0]*.6+P[1]*.4,P[1]*.95+P[0]*.05],[18,20,16],'uaR',n=9,m=12,fl=.9)
    for i in range(6):t=2*np.pi*i/6;poly(a,sheet(CL),[(226,200),(286,200),(292,262),(276,300),(262,276),(248,316),(230,280)],P[1]*.86+P[0]*.14+V(np.cos(t)*.085,np.sin(t)*.075,0),(np.cos(t),np.sin(t),.2),'uaR',k=.46,T=2.2,piv=(256,206),M=.46*np.stack([nzv(np.cross(V(np.sin(t)*.0,-.55,.6),V(np.cos(t),np.sin(t),0))),-nzv(V(0,-.55,.6)),nzv(np.cross(nzv(np.cross(V(0,-.55,.6),V(np.cos(t),np.sin(t),0))),-nzv(V(0,-.55,.6))))],1),curl=-.4,tri=50)
    claw(a,SK,P[2],(0,-.10,1),(0,-1,0),'haR',L=.19,r=4.8,w=.105,sp=.75,curl=.8)
    # 아래로 새는 먼지 연기
    TL=[]
    for j,(x,z,y0,L,r_) in enumerate(((0,-.04,340,.62,20),(-.17,.05,330,.44,14),(.18,.02,332,.46,14),(.05,-.22,332,.42,13),(-.10,-.20,336,.34,11))):
        g=[V(x,Y(y0)+.06,z),V(x+.05,Y(y0)-L*.25,z+.03),V(x-.06,Y(y0)-L*.52,z-.03),V(x+.05,Y(y0)-L*.78,z+.02),V(x-.01,Y(y0)-L,z)];TL+=tail(a,R,SM,g,[r_*1.25,r_*.8,r_*.62,r_*.34,.6],'s%d_'%j,'hips',N=3,n=18,m=9)
    sway(X,TL,8,9,d=(-20,0,14));reach(X,'R',((0,0,0),(0,0,0),(30,0,0)),((0,0,0),(-6,0,0),(-14,0,0)));X['Attack']['uaR.t']=[(0,0),(.12,(0,0,-.06)),(.40,(0,0,-.27)),(.50,(0,-.02,.22)),(.62,(0,-.02,.22)),(.80,(0,0,.06)),(1.,0)];X['Idle']['uaR']=wv(5,.1,2.8);X['Walk']['uaR']=wv(8,.2,1.1);X['Idle']['haR']=wv(9,.3,2.8);X['Death']['uaR']=[(0,0),(.5,(20,0,0)),(.9,(-52,0,0)),(1.6,(-52,0,0))]
    return a,R,dict(X=X,GAIN=1.5,SAT=1.12,lean=7,ddrop=.50,dfall=34,droll=24,tw=8,pit=(-16,12))
D2={'receipt':receipt,'mailbox':mailbox}
if __name__=='__main__':makeF(D2[sys.argv[1]],sys.argv[1],sys.argv[2])
