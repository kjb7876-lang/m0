"""본편에서 몹이 한두 종류뿐이던 지역의 새 몹(R3460~): 원화 없이 이야기 글에서 바로 지은 입체. dkit 위에 얹는다"""
import dkit
from dkit import *
from dkit import _t
rib=lambda n=7,w=256,h=96,c=(120,120,120),d=.45,seed=0:(None,np.clip(np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,7,seed,.10)+noise(h,w,1.,seed+1,.05))[...,None]*(1-d*(np.abs(np.sin(np.pi*n*np.arange(h)/h))<.35))[:,None,None],0,255))
def folds(c,seed=0,n=9,d=.35,h=128,w=256):
    """세로 주름이 진 천"""
    x=np.arange(h)/h*2*np.pi;g=np.zeros(h);r=np.random.default_rng(seed)
    for k in range(3):g+=np.sin(x*(n+k*4)+r.uniform(0,6))/(k+1)
    q=1+d*g[:,None]/1.6+noise(h,w,(3,16),seed,.08)+noise(h,w,1.,seed+3,.05);return (None,np.clip(np.array(c,float)[None,None]*q[...,None],0,255))
def rag(T,k=0,l=170):
    """찢긴 자락 조각 셋"""
    P=[[(214,196),(300,196),(312,250),(306,300),(318,196+l),(294,176+l),(280,204+l),(258,182+l),(240,210+l),(226,178+l),(204,190+l),(210,280)],[(222,196),(292,196),(300,280),(284,190+l),(270,170+l),(256,214+l),(236,180+l),(214,196+l),(212,260)],[(210,196),(304,196),(300,260),(316,160+l),(296,190+l),(276,164+l),(262,196+l),(244,172+l),(220,206+l),(200,164+l),(212,270)]][k%3]
    S=sheet((None,np.transpose(T[1],(1,0,2))));g=np.clip((np.arange(512)-(110+l))/110,0,1)[:,None,None];return ((S[0],(S[1]*(1-.45*g)+np.array((112,106,102.))*.45*g).astype(np.float32)),P,(256,200),(-4,4,0)[k%3])
def horn(a,T,P,r,b,ring=0,T2=None):
    pipe(a,T,P,r,b,n=26,m=12)
    if ring:
        c,_=curve([np.asarray(p,float) for p in P],ring+2);rr=np.interp(np.linspace(0,1,ring+2),np.linspace(0,1,len(r)),r)
        for i in range(1,ring+1):loop(a,T2 or T,c[i],c[i+1]-c[i-1] if i+1<len(c) else c[i]-c[i-1],rr[i]*1.06/KG,rr[i]*1.06/KG,max(1.6,rr[i]*.16),b,n=12,m=4)
def gown(a,R,T,cy,cw,cd,cz,tag,on='hips',N=8,pl=11,am=.055,top=1,jag=0.,m=66,seed=0,ln=.42,rep=3):
    """이어진 치마: 허리 아래로 갈수록 깊어지는 주름, 아래는 둘레 뼈 N 개가 나누어 끈다. cy 화소, cw·cd 반폭·반깊이 m"""
    from scipy.interpolate import PchipInterpolator as Pc
    rg=np.random.default_rng(seed);n=16;ys=np.linspace(cy[0],cy[-1],n);W_,D_,Z_=[Pc(cy,q)(ys) for q in (cw,cd,cz)];th=np.linspace(0,2*np.pi,m+1);j=rg.uniform(0,jag,m//2+1).repeat(2)[:m];j=np.r_[j,j[:1]];ph=rg.uniform(0,6);G=np.zeros((n,m+1,3))
    for i,y in enumerate(ys):v=i/(n-1);k=1+am*min(1.,v*1.6)*(np.cos(pl*th+ph+.6*np.sin(2*v))+.35*np.cos((2*pl+1)*th));yy=Y(y)+j*v**6;G[i]=np.stack([np.sin(th)*W_[i]*k,yy,Z_[i]+np.cos(th)*D_[i]*k],1)
    du=np.gradient(G,axis=1);du[:,0]=du[:,-1]=(G[:,1]-G[:,-2])/2;NN=np.cross(np.gradient(G,axis=0),du);NN/=np.linalg.norm(NN,axis=2,keepdims=True)+1e-9;c=G-np.stack([0*Z_,G[:,0,1],Z_],1)[:,None];NN*=np.sign((NN*c).sum(2,keepdims=True)+1e-9)
    H=[];tp=(W_[0]+D_[0])/2
    for i in range(N):
        g=360*i/N;g=g-360 if g>180 else g;r=np.radians(g);b='%s%d'%(tag,i);k=top;p=V(np.sin(r)*W_[k],Y(ys[k]),Z_[k]+np.cos(r)*D_[k]);R.add(b,p,p+V(np.sin(r)*.08,-ln,np.cos(r)*.08),on);H.append((b,g))
    WW=[]
    for i in range(n):
        u=float(sm(.02,.42,i/(n-1)))
        for q in range(m+1):x=th[q]/(2*np.pi)*N;e=int(x)%N;t=x-int(x);w={on:1-u};w['%s%d'%(tag,e)]=u*(1-t);z_='%s%d'%(tag,(e+1)%N);w[z_]=w.get(z_,0)+u*t;WW.append({b:x_ for b,x_ in w.items() if x_>.01})
    F=[];id_=lambda i,q:i*(m+1)+q
    for i in range(n-1):
        for q in range(m):F+=[(id_(i,q),id_(i+1,q),id_(i+1,q+1)),(id_(i,q),id_(i+1,q+1),id_(i,q+1))]
    F=np.array(F);P=G.reshape(-1,3);f0=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);F=F if (f0*NN.reshape(-1,3)[F[:,0]]).sum()>0 else F[:,::-1];q=np.abs((np.arange(m+1)*rep*2/m)%2-1);UV=np.stack([np.repeat(np.linspace(.01,.99,n)[:,None],m+1,1),np.repeat((q*.96+.02)[None],n,0)],2).reshape(-1,2);t=a.tex(cv2.resize(np.clip(T[1],0,255).astype(np.uint8),(320,160)))
    a.add(P,NN.reshape(-1,3),F,t,UV,WW);dk=a.tex(np.clip(cv2.resize(T[1].astype(np.float32),(64,32))*.35,0,255).astype(np.uint8));a.add(P-NN.reshape(-1,3)*.006,-NN.reshape(-1,3),F[:,::-1],dk,UV,WW)
    return H
# ── 추락(dist06): 소환진 화로지기. 휘어진 양뿔에 쇠화관을 쓴 악마 사제, 뼈 얼굴, 재로 해진 제의, 쇠 화로가 달린 지팡이
def brazier(fo):
    a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(6)
    AR={'L':[(.20,204,.02),(.32,262,.05),(.36,280,.25),(.365,276,.32)],'R':[(.20,204,.02),(.32,268,.0),(.36,300,.19),(.365,306,.26)]};LG={'L':[(.10,330,.0),(.12,398,.06),(.12,460,.0),(.12,480,.16)],'R':[(.10,330,-.01),(.12,398,.02),(.12,460,-.08),(.12,480,.08)]}
    w=skel(R,G,[(330,-.02),(300,0),(250,.02),(192,.04),(176,.06),(118,.09)],AR,LG)
    RB=folds((88,42,38),2,8,.40);RD=folds((58,46,45),5,10,.36);BL=folds((56,52,58),9,7,.30);GO=fab((176,136,74),4,a=.18,s=(4,6),grain=.10);BO=fab((186,172,146),8,a=.14,s=(6,9),grain=.08);HO=fab((74,62,58),3,a=.20,s=(3,14),grain=.10);IR=fab((84,82,86),5,a=.20,s=(4,5),grain=.12);DK=fab((14,10,12),1);HT=fab((255,150,54),7,a=.25,s=(7,9));H2=fab((255,214,120),8,a=.12);AS=fab((132,126,122),6,a=.18);WD=fab((92,66,50),6,a=.18,s=(2,16));SK=fab((112,92,88),7,a=.14)
    f=shell(a,RB,[178,192,210,240,276,304,340,392,440],[.085,.17,.215,.20,.17,.175,.20,.235,.255],[.08,.12,.155,.155,.13,.135,.16,.19,.20],[.05,.04,.03,.03,.01,.0,.0,-.01,-.02],w,n=22,m=24)
    # 밑단: 겹친 두 줄의 찢긴 자락, 끝은 재빛
    H=hem(a,R,f,[rag(RB,0,150),rag(RD,1,150),rag(RB,2,150)],352,(18,56,96,138,180,-138,-96,-56,-18),.86,tag='sk',ln=.40,curl=-.16,tri=110)+hem(a,R,f,[rag(BL,1,130),rag(RD,0,130)],306,(74,116,158,-158,-116,-74),.86,tag='st',ln=.36,curl=-.18,tri=100)
    # 앞을 길게 내린 영대 둘, 타고 남은 금빛 새김(가로줄과 불꽃 점)
    ST=(np.array(BL[1])*1.05);q=np.tile(ST[:96,:64],(1,1,1)).copy();q=cv2.resize(q.astype(np.float32),(512,512));q=np.clip(q,0,255)
    for y in range(206,470,30):q[y:y+4,212:300]=(196,150,82);q[y+10:y+17,250:262]=(226,120,54)
    q[190:490,214:219]=(186,142,78);q[190:490,293:298]=(186,142,78);SS=(np.ones((512,512),bool),q.astype(np.float32));PS=[(214,196),(298,196),(298,470),(284,450),(270,484),(254,458),(238,480),(226,452),(214,466)]
    H+=hem(a,R,f,[(SS,PS,(256,198),0)],226,(-17,17),.46,on='chest',tag='ol',ln=.55,curl=-.05,tri=150,lean=.0,sp=.10)
    # 어깨 덮개: 쇠 미늘 두 겹과 금테
    for y0,y1,r0,r1,T in ((186,226,.115,.275,RD),(180,206,.085,.215,BL)):band(a,a.tex(cv2.resize(T[1].astype(np.float32),(256,96))),(0,y0,.04),(0,y1,.03),r0,r1,.72,'chest',m=26,rg=rg,rep=4,j=.05,lip=.84)
    for g in range(-150,180,30):
        t=np.radians(g);p=V(.262*np.sin(t),Y(222),.03+.262*.72*np.cos(t));pipe(a,GO,[p+V(0,.055,0),p+V(np.sin(t)*.02,-.005,np.cos(t)*.02),p+V(np.sin(t)*.012,-.055,np.cos(t)*.012)],[2.4,7,1.],'chest',n=7,m=7,fl=.5)
    loop(a,GO,V(0,Y(208),.035),V(0,1,-.06),.222,.160,4,'chest',n=28,m=6)
    x,d,z=f(300);loop(a,BL,V(0,Y(300),z),V(0,1,0),x*1.07,d*1.10,8,'body',n=24,m=7);loop(a,GO,V(0,Y(292),z),V(0,1,0),x*1.08,d*1.11,2.4,'body',n=24,m=5);loop(a,GO,V(0,Y(308),z),V(0,1,0),x*1.08,d*1.11,2.4,'body',n=24,m=5);ball(a,GO,V(0,Y(300),z+d*1.16),.045,'body',ax=(0,0,1),sq=.45);ball(a,HT,V(0,Y(300),z+d*1.16+.018),.024,'body',ax=(0,0,1),sq=.5)
    # 머리: 염소 뼈 얼굴 + 두건 + 쇠화관 + 양뿔
    rod(a,SK,[(0,190,.04),(0,172,.07)],[13,12],'neck',n=5,m=12);c=V(0,Y(146),.095);Mh=rx(8);Q=lambda x,y,z:c+Mh@V(x,y,z)
    pipe(a,RD,[Q(0,-.13,-.055),Q(0,-.07,-.06),Q(0,.02,-.045),Q(0,.09,-.03),Q(0,.125,-.03),Q(0,.128,-.03)],[20,25,27,22,8,1],'head',n=14,m=18);loop(a,RD,Q(0,-.01,.02),Mh@V(0,.18,1),.118,.142,6.,'head',n=26,m=7)
    pipe(a,BO,[Q(0,.085,.02),Q(0,.070,.050),Q(0,.02,.075),Q(0,-.045,.120),Q(0,-.105,.165),Q(0,-.128,.176),Q(0,-.130,.176)],[11,18,20,15.5,11,8,1],'head',n=20,m=18,fl=.86)
    for s in (1,-1):
        pipe(a,BO,[Q(s*.018,.060,.118),Q(s*.055,.062,.112),Q(s*.092,.030,.080)],[3.4,5,2.6],'head',n=8,m=7);ball(a,DK,Q(s*.054,.022,.108),.031,'head',ax=(s*.55,.05,1),sq=.6,n=6,m=11);ball(a,HT,Q(s*.057,.020,.128),.0125,'head',ax=(s*.4,0,1),sq=.8,n=5,m=8)
        pipe(a,BO,[Q(s*.088,.0,.075),Q(s*.066,-.045,.115),Q(s*.034,-.075,.150)],[3,4.4,2],'head',n=8,m=6);pipe(a,DK,[Q(s*.014,-.075,.190),Q(s*.020,-.105,.196)],[2.2,2.8],'head',n=4,m=5)
        horn(a,HO,[Q(s*.07,.075,-.02),Q(s*.15,.165,-.055),Q(s*.265,.185,-.075),Q(s*.335,.10,-.03),Q(s*.325,-.005,.045),Q(s*.255,-.045,.095),Q(s*.215,-.02,.115)],[15,15.5,14,11.5,9,6,1],'head',ring=9)
        ear=[Q(s*.10,.02,-.02),Q(s*.17,-.005,-.03),Q(s*.215,-.055,-.03)];pipe(a,SK,ear,[4,6.5,1],'head',n=8,m=7,fl=.45)
    for k in range(5):
        t=(k-2)*.42;p=Q(.105*np.sin(t),.092,.01+.095*np.cos(t));pipe(a,IR,[p,p+Mh@V(np.sin(t)*.02,.05,.012),p+Mh@V(np.sin(t)*.035,.115 if k%2==0 else .085,.004)],[4,4.4,.6],'head',n=7,m=6)
    loop(a,IR,Q(0,.088,.005),Mh@V(0,1,.10),.112,.112,4.6,'head',n=26,m=7)
    pipe(a,AS,[Q(0,-.118,.150),Q(.01,-.19,.150),Q(-.005,-.27,.135),Q(.005,-.335,.12)],[4.5,8,6,.8],'head',n=12,m=8,fl=.6)
    for s,n in ((1,'L'),(-1,'R')):
        P=arm(a,RB,RD,AR,(17,16,14,14,13),n,m=14);ball(a,RB,P[0]+V(s*.012,.012,0),.098,'ua'+n,ax=(s*.7,1,0),sq=.8,n=9,m=14);ax=nzv(P[2]-P[1]);u=[P[1]*.75+P[2]*.25,P[1]*.35+P[2]*.65,P[2]+ax*.02,P[2]+ax*.055];rod(a,RB,[_t(p) for p in u],[14,18,23,26],'fa'+n,n=9,m=18);e=u[-1];loop(a,GO,e,ax,.132,.132,3.,'fa'+n,n=22,m=5);oval(a,sheet(DK),.118,.118,e-ax*.004,ax,'fa'+n,T=2.,tri=90)
        limb(a,RD,LG,(14,13,11,10,9),n,m=9);shoe(a,HO,LG[n][2][0]*s,LG[n][2][2],'ft'+n,L=.19,w=11,sole=DK)
        # 소매 끝에서 늘어진 자락
        R.add('sv'+n,e-V(0,.10,0),e-V(0,.34,.02),'fa'+n);leaf(a,*rag(RD,s,130)[:2],3,'sv'+n,e+V(s*.045,-.10,-.03),(256,200),M=(.52 if s<0 else .66)*fr(V(s,0,-.25),up=(0,1,0)),R=3,tri=110,curl=-.1)
    pL=V(.365,Y(276),.32);hand(a,SK,[(3,20),(50,20),(100,20)],[18]*3,1,'L',(AR['L'][2][0],AR['L'][2][1]+6,AR['L'][2][2]+.10),r=4.6,L=.17,w=.085)
    # 지팡이: 비틀린 나무 자루, 쇠 바구니 화로와 숯불, 늘어진 사슬
    h=V(-.365,Y(306),.265);d=nzv(V(-.02,1,.05));R.add('st',h,h+d*.4,'haR');fist(a,SK,h,d,'haR',-1,r=.044,f=5.);q=lambda t,x=0.,z=0.:h+d*t+V(x,0,z)
    pipe(a,WD,[q(-.62),q(-.40,.008),q(-.15,-.006),q(.1,.006),q(.36,-.006),q(.60)],[4,5.4,6,6,6.4,7],'st',n=26,m=9);ball(a,IR,q(-.63),.030,'st',ax=d,sq=1.4,n=6,m=8)
    for t in (-.12,.12,.44):loop(a,GO,q(t),d,.036,.036,3,'st',n=12,m=5)
    B0=q(.62);pipe(a,IR,[q(.58),q(.62),q(.66),q(.67)],[8,20,31,32],'st',n=8,m=16);loop(a,IR,q(.675),d,.165,.165,5.4,'st',n=26,m=7);loop(a,IR,q(.80),d,.185,.185,4.6,'st',n=26,m=7)
    for k in range(8):t=2*np.pi*k/8;o=V(np.cos(t),0,np.sin(t));pipe(a,IR,[q(.655)+o*.135,q(.72)+o*.182,q(.81)+o*.188,q(.90)+o*.205,q(.945)+o*.185],[4,5,5,3.8,.6],'st',n=10,m=6)
    for k in range(9):t=2.4*k;o=V(np.cos(t),0,np.sin(t))*(.035+.012*k);ball(a,HT if k%3 else DK,q(.70+.012*(k%4))+o,.052,'st',ax=(rg.uniform(-1,1),1,rg.uniform(-1,1)),sq=.8,n=5,m=8)
    R.add('fl',q(.72),q(1.0),'st')
    for k,(x,z,l,r) in enumerate(((0,0,.40,26),(.07,.03,.27,17),(-.075,.02,.29,17),(.02,-.075,.25,16),(-.02,.085,.22,15))):p=q(.70,x,z);sg=(-1)**k;pipe(a,HT,[p,p+V(sg*.02,l*.30,0),p+V(-sg*.025,l*.62,.01),p+V(sg*.02,l*.86,0),p+V(sg*.005,l,0)],[r*.75,r,r*.66,r*.30,.5],'fl',n=14,m=9);pipe(a,H2,[p,p+V(sg*.02,l*.30,.012),p+V(-sg*.012,l*.52,.02),p+V(0,l*.66,.015)],[r*.5,r*.62,r*.34,.5],'fl',n=9,m=7) if k<3 else None
    for g in (0.,2.2,4.3):
        o=V(np.cos(g),0,np.sin(g))*.175;p=q(.675)+o;R.add('ch%d'%int(g),p,p-V(0,.22,0),'st')
        for i in range(7):loop(a,GO,p-V(0,.018+.030*i,0),V(1,0,0) if i%2 else V(0,0,1),.012,.019,2.,'ch%d'%int(g),n=9,m=4)
        ball(a,HT,p-V(0,.245,0),.020,'ch%d'%int(g),n=5,m=7)
    X=swing({},H,w_=6,d=20)
    for nm,T_ in (('Idle',2.8),('Walk',1.15)):
        X[nm]['fl']=wv(5 if nm=='Idle' else 9,.0,T_)
        for g in (0,2,4):X[nm]['ch%d'%g]=wv(5 if nm=='Idle' else 11,g*.12,T_)
        for n in 'LR':X[nm]['sv'+n]=wv(4 if nm=='Idle' else 9,.2,T_)
    X['Attack']['fl']=[(0,0),(.40,(10,0,0)),(.52,(-26,0,0)),(.70,(8,0,0)),(1.,0)];X['Attack']['fl.t']=[(0,0),(.40,(0,.02,0)),(.50,(0,.10,0)),(.66,(0,.0,0)),(1.,0)]
    for g in (0,2,4):X['Attack']['ch%d'%g]=[(0,0),(.40,(24,0,0)),(.55,(-46,0,0)),(.74,(18,0,0)),(1.,0)];X['Death']['ch%d'%g]=[(0,0),(.5,(20,0,0)),(.95,(-20,0,0)),(1.6,(-20,0,0))]
    X['Walk']['st']=wv(4,.3,1.15);X['Attack']['st']=[(0,0),(.12,(-4,0,0)),(.40,(-16,0,0)),(.50,(112,0,0)),(.60,(118,0,0)),(.80,(40,0,0)),(1.,0)];X['Death']['st']=[(0,0),(.4,(-10,0,0)),(.62,(20,0,14)),(.86,(66,0,30)),(1.6,(68,0,30))];X['Attack']['uaL']=[(0,0),(.40,(62,0,0)),(.50,(8,0,0)),(1.,0)]
    return a,R,G,dict(X=X,step=.12,WT=1.15,toe=8,lift=.05,aw=6,sway=1.4,back=.10,lunge=.12,twist=16,windarm=(26,-34,0),hitarm=(-58,4,0),off=(-14,-26),GAIN=1.62,CR=.05,CON=1.05,SAT=1.08,fall=74,drop=.56,drop2=.32)
# ── 무너진 성(dist03): 재에 묻힌 사슬을 끄는 성지기. 금 간 종을 뒤집어쓰고 무너진 성벽 조각을 진 굽은 몸, 사슬에 매단 종추
def stoneT(seed=0,c=(118,114,110),h=128,w=192,row=32,col=48):
    q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,8,seed,.12)+noise(h,w,1.2,seed+1,.10))[...,None];r=np.random.default_rng(seed)
    for j in range(h//row):
        q[j*row:j*row+3]*=.45;o=(j%2)*col//2
        for i in range(w//col+1):
            x=i*col+o
            if x<w:q[j*row:(j+1)*row,x:x+3]*=.45;q[j*row+3:(j+1)*row,x+3:min(w,x+col)]*=r.uniform(.82,1.14)
    return None,np.clip(q,0,255)
def sexton(fo):
    a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(16)
    AR={'L':[(.27,242,.10),(.40,304,.10),(.37,356,.28),(.365,378,.32)],'R':[(.27,242,.10),(.41,306,.04),(.39,352,.20),(.385,374,.24)]};LG={'L':[(.14,356,-.03),(.18,414,.10),(.17,462,-.01),(.18,480,.18)],'R':[(.14,356,-.03),(.19,414,.03),(.18,462,-.13),(.19,480,.05)]}
    w=skel(R,G,[(354,-.05),(324,-.02),(288,.04),(236,.13),(224,.17),(160,.24)],AR,LG)
    CL=folds((86,82,82),2,8,.36);TB=folds((104,58,48),5,6,.30);LE=fab((74,58,48),4,a=.18);BZ=fab((128,108,72),9,a=.22,s=(10,6),grain=.10);BD=fab((86,74,54),3,a=.2);IR=fab((96,94,94),5,a=.24,s=(4,5),grain=.14);RU=fab((112,76,54),7,a=.25,s=(5,5),grain=.14);DK=fab((12,11,13),1);EM=fab((255,132,50),7,a=.2);SK=fab((116,106,98),6,a=.14);AS=fab((150,146,142),8,a=.12);SN=stoneT(3);S2=fab((126,122,116),11,a=.20,s=(7,8),grain=.14)
    f=shell(a,CL,[222,236,262,296,326,356,392],[.12,.24,.30,.285,.245,.245,.235],[.10,.17,.225,.225,.19,.185,.17],[.14,.12,.08,.04,.0,-.02,-.03],w,n=20,m=22)
    H=hem(a,R,f,[rag(CL,0,120),rag(LE,1,120),rag(CL,2,120)],364,(58,96,138,180,-138,-96,-58),.88,tag='sk',ln=.36,curl=-.16,tri=100)+hem(a,R,f,[rag(TB,1,110)],336,(0,),1.02,tag='tb',ln=.45,curl=-.30,tri=150,sp=.12)
    # 가슴의 낡은 휘장(벽돌빛 천), 가로지른 사슬
    PT=(sheet((None,np.transpose(TB[1],(1,0,2)))),[(218,180),(294,180),(300,250),(298,336),(214,336),(212,250)],(256,184));put(a,f,PT,0,240,'chest',.98,out=.05,curl=-.42,tri=150,sp=.05,lean=.12,w=w)
    x,d,z=f(330);loop(a,LE,V(0,Y(330),z),V(0,1,0),x*1.07,d*1.09,9,'hips',n=26,m=7);ball(a,IR,V(0,Y(330),z+d*1.13),.055,'hips',ax=(0,0,1),sq=.4)
    def links(P,b,r=.020,th=3.4,T=IR):
        c,_=curve([np.asarray(p,float) for p in P],60);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];n=max(2,int(L[-1]/(r*2.1)))
        for i in range(n):
            t=(i+.5)/n*L[-1];k=int(np.clip(np.searchsorted(L,t),1,len(c)-2));dr=nzv(c[k+1]-c[k-1]);u=nzv(np.cross(dr,(0,0,1) if abs(dr[2])<.8 else (1,0,0)));v=np.cross(dr,u);nn=u if i%2 else v;m_=np.cross(nn,dr);p=c[k];pipe(a,T,[p+dr*r*1.5*np.cos(q)+m_*r*np.sin(q) for q in np.linspace(0,2*np.pi,9)],th,b(t/L[-1]) if callable(b) else b,n=9,m=4)
    fr_=lambda g,y,o=.03:(lambda x,d,z:V(np.sin(g)*(x+o),Y(y),z+np.cos(g)*(d+o)))(*f(y))
    links([fr_(1.1,246),fr_(.6,268),fr_(.0,292),fr_(-.6,312),fr_(-1.2,322)],'chest',.026,4.2);links([fr_(-1.1,250),fr_(-.55,280),fr_(.05,306),fr_(.7,318),fr_(1.2,318)],'chest',.026,4.2,RU)
    # 등에 진 성벽 조각: 돌벽 위에 이 빠진 총안
    Mb=rx(-24);bc=V(0,Y(262),-.235);box(a,SN,bc,(.285,.215,.105),'chest',M=Mb,j=.05,seed=3)
    for i,(x_,h_) in enumerate(((-.215,.088),(-.02,.060),(.205,.10))):box(a,S2,bc+Mb@V(x_,.215+h_*.8,0),(.082,h_,.098),'chest',M=Mb@rz((-3,5,2)[i]),j=.14,seed=5+i)
    for x_,y_,h_ in ((-.31,-.10,.05),(.315,.06,.055),(.25,-.235,.05),(-.17,-.24,.045)):box(a,S2,bc+Mb@V(x_,y_,.01),(h_,h_*.8,.075),'chest',M=Mb@rz(18*x_/.3),j=.2,seed=int(90*(x_+1)))
    for s in (1,-1):pipe(a,LE,[bc+Mb@V(s*.17,.19,.105),V(s*.19,Y(218),.10),V(s*.205,Y(240),.265),V(s*.20,Y(286),.285),V(s*.17,Y(322),.12),bc+Mb@V(s*.17,-.20,.10)],[7]*6,'chest',n=26,m=7,fl=.5)
    # 종: 입이 아래로, 금 간 틈으로 불빛
    c=V(0,Y(196),.215);Mh=rx(16);Q=lambda x,y,z:c+Mh@V(x,y,z);rod(a,SK,[(0,240,.13),(0,214,.19)],[17,15],'neck',n=5,m=12)
    pr=((-.150,.212),(-.140,.218),(-.118,.196),(-.07,.172),(.02,.152),(.10,.138),(.150,.118),(.182,.080),(.196,.030),(.198,.004));pipe(a,BZ,[Q(0,y,0) for y,_ in pr],[r*KG for _,r in pr],'head',n=30,m=26)
    pipe(a,DK,[Q(0,-.149,0),Q(0,-.146,0),Q(0,-.10,0)],[2,40,33],'head',n=5,m=22)
    for y,r,t in ((-.140,.219,4.6),(-.098,.189,3.),(-.082,.182,2.2),(.092,.143,3.),(.108,.139,2.2)):loop(a,BD,Q(0,y,0),Mh@V(0,1,0),r,r,t,'head',n=30,m=6)
    loop(a,BD,Q(0,.235,0),Mh@V(0,0,1),.040,.044,7,'head',n=14,m=7);pipe(a,BD,[Q(0,.18,0),Q(0,.205,0)],[14,11],'head',n=4,m=10)
    zc=lambda x,y:np.sqrt(max(1e-4,np.interp(y,[p[0] for p in pr],[p[1] for p in pr])**2-x*x))
    for s in (1,-1):   # 얇게 뚫린 눈구멍과 그 안의 불씨
        E_=[Q(s*x,y,zc(x,y)-.024) for x,y in ((.022,.004),(.052,.014),(.084,.022))];pipe(a,DK,E_,[4,8.5,3.5],'head',n=9,m=7,fl=.8);pipe(a,EM,[Q(s*x,y,zc(x,y)+.010) for x,y in ((.032,.008),(.054,.014),(.074,.019))],[1.,3.6,1.],'head',n=6,m=6)
    CR=[(-.012,-.145),(.010,-.10),(-.016,-.058),(.006,-.022),(-.006,.0)];pipe(a,DK,[Q(x,y,zc(x,y)-.012) for x,y in CR],[7,5,4.4,2.6,.6],'head',n=16,m=6);pipe(a,EM,[Q(x,y,zc(x,y)+.010) for x,y in CR[:4]],[2.4,2.,1.6,.5],'head',n=12,m=5)
    for g in (-2.2,-1.1,1.2,2.4):ys=(-.13,.02,.12);pipe(a,BD,[Q(np.sin(g)*np.interp(y,[p[0] for p in pr],[p[1] for p in pr]),y,np.cos(g)*np.interp(y,[p[0] for p in pr],[p[1] for p in pr])) for y in (-.13,-.06,.02,.09)],[2,2.4,2.2,1],'head',n=9,m=5)
    # 어깨 위로 쌓인 재
    for x_,z_,r in ((.20,.06,.10),(-.21,.05,.095),(.10,-.02,.08),(-.09,-.03,.085)):ball(a,AS,V(x_,Y(236),z_),r,'chest',sq=.45,n=6,m=11)
    for s,n in ((1,'L'),(-1,'R')):
        P=arm(a,CL,SK,AR,(21,20,15,17,12),n,m=13);ball(a,IR,P[0]+V(s*.03,.01,0),.115,'ua'+n,ax=(s*.8,1,0),sq=.75,n=9,m=14);loop(a,RU,P[0]*.72+P[1]*.28,P[1]-P[0],.115,.115,6,'ua'+n,n=16,m=6)
        for t in (.40,.60,.80):loop(a,IR if t!=.6 else RU,P[1]*(1-t)+P[2]*t,P[2]-P[1],.092-.03*(t-.4),.092-.03*(t-.4),7,'fa'+n,n=15,m=6)
        L=limb(a,LE,LG,(21,20,15,16,12),n);ball(a,IR,L[1]+V(0,.0,.04),.082,'si'+n,ax=(0,.2,1),sq=.6,n=7,m=12)
        for t in (.35,.6,.85):loop(a,CL,L[1]*(1-t)+L[2]*t,L[2]-L[1],.085-.02*t,.085-.02*t,5,'si'+n,n=13,m=5)
        shoe(a,LE,LG[n][2][0]*s,LG[n][2][2],'ft'+n,L=.25,w=14,sole=DK)
    links([V(.365,Y(352),.27),V(.375,Y(384),.29),V(.35,Y(420),.27),V(.36,Y(452),.27)],'faL',.024,4.);hand(a,SK,[(3,20),(50,20),(100,20)],[18]*3,1,'L',(AR['L'][2][0],AR['L'][2][1]+4,AR['L'][2][2]),r=6.4,L=.18,w=.115)
    # 오른손의 사슬과 종추
    h=V(-.385,Y(376),.235);fist(a,SK,h,V(.2,.95,.1),'haR',-1,r=.052,f=6.2);C_=[h+V(0,.10,0),h,h+V(0,-.10,.03),h+V(-.01,-.20,.05),h+V(-.01,-.27,.06)];pr_='haR'
    for i in range(3):R.add('cn%d'%i,C_[i+1],C_[i+2],pr_);pr_='cn%d'%i
    links([h+V(0,.09,.0),h+V(0,.0,.0)],'haR',.026,4.4);links(C_[1:],lambda t:'cn%d'%min(2,int(t*3)),.026,4.4);b0=C_[-1];pipe(a,RU,[b0+V(0,.03,0),b0+V(0,-.02,0),b0+V(0,-.06,0),b0+V(0,-.135,0),b0+V(0,-.205,0),b0+V(0,-.235,0),b0+V(0,-.24,0)],[5,7,10,21,24,14,1],'cn2',n=16,m=16);loop(a,IR,b0+V(0,-.10,0),V(0,1,0),.088,.088,4,'cn2',n=16,m=5)
    X=swing({},H,w_=6,d=18)
    for i in range(3):X['Idle']['cn%d'%i]=wv(3+i,i*.10,2.8);X['Walk']['cn%d'%i]=wv(8+3*i,.1+i*.1,1.3);X['Attack']['cn%d'%i]=[(0,0),(.40,(26+8*i,0,0)),(.485,(-6-3*i,0,0)),(.55,(-34-9*i,0,0)),(.80,(14,0,0)),(1.,0)];X['Death']['cn%d'%i]=[(0,0),(.4,(16,0,0)),(.88,(-24,0,8)),(1.6,(-24,0,8))];X['Attack']['uaL']=[(0,0),(.40,(48,0,0)),(.50,(8,0,0)),(1.,0)]
    return a,R,G,dict(X=X,step=.15,WT=1.3,toe=10,lift=.08,aw=12,sway=1.6,back=.16,lunge=.26,windarm=(56,-60,-14),hitarm=(-82,-4,0),GAIN=1.34,CR=.05,CON=1.05,SAT=1.05,fall=72,drop=.60,drop2=.36)
# ── 교만의 교단(cult04): 이식 칩 신도. 얼굴 자리에 칩을 꽂은 매끈한 사기 가면, 뒤통수에서 등줄기로 이어진 전선 다발, 오른팔은 칩을 박는 긴 바늘 기계
def circ(seed=0,c=(206,206,212),ln=(70,150,160),h=128,w=192):
    """회로가 수놓인 천"""
    q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,(3,14),seed,.08)+noise(h,w,1.,seed+1,.04))[...,None];r=np.random.default_rng(seed)
    for _ in range(26):
        x,y=int(r.integers(4,w-30)),int(r.integers(4,h-20));P=[(x,y)]
        for k in range(3):
            if k%2:y+=int(r.integers(-16,17))
            else:x+=int(r.integers(8,24))
            P.append((x,y))
        cv2.polylines(q,[np.array(P,np.int32)],False,ln,1);cv2.circle(q,P[-1],2,ln,-1)
    return None,np.clip(q,0,255)
def implant(fo):
    a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(26)
    AR={'L':[(.185,208,.03),(.27,266,.03),(.19,300,.20),(.165,296,.27)],'R':[(.185,208,.03),(.29,264,-.02),(.30,300,.18),(.30,304,.25)]};LG={'L':[(.080,332,-.02),(.090,400,-.005),(.095,461,-.02),(.10,480,.12)],'R':[(.080,332,-.02),(.090,400,-.005),(.095,461,-.05),(.10,480,.09)]}
    w=skel(R,G,[(330,-.03),(300,-.01),(254,.03),(200,.06),(186,.09),(128,.13)],AR,LG)
    RB=folds((150,146,150),2,8,.34);RD=folds((92,90,102),5,9,.32);CT=circ(3);PO=fab((226,220,212),8,a=.05,s=(9,9),grain=.03);IR=fab((108,112,120),5,a=.18,s=(4,5),grain=.10);GO=fab((172,142,88),4,a=.16);DK=fab((14,15,20),1);TE=fab((84,232,224),7,a=.15);PK=fab((214,70,110),7,a=.15);SK=fab((128,116,118),7,a=.10);WR=[fab(c,i,a=.12) for i,c in enumerate(((36,38,48),(126,46,62),(52,96,108),(70,66,78)))];CP=fab((38,70,60),9,a=.14)
    f=shell(a,RB,[184,198,218,246,284,312,352,404,446],[.075,.155,.190,.180,.145,.155,.190,.230,.258],[.07,.11,.135,.135,.115,.125,.155,.195,.220],[.09,.07,.05,.04,.01,.0,-.01,-.01,-.02],w,n=22,m=24)
    C3=lambda T,l:(sheet((None,np.transpose(T[1],(1,0,2)))),[(212,196),(300,196),(310,280),(318,196+l),(196,196+l),(204,280)],(256,200),0)
    H=gown(a,R,RB,[300,330,370,420,474],[.158,.185,.215,.245,.285],[.128,.158,.200,.232,.262],[.0,.0,.012,.012,.0],'sk',jag=.02)+gown(a,R,RD,[298,318,350,396],[.166,.198,.236,.262],[.136,.175,.222,.250],[.0,.0,.012,.012],'pl',pl=9,am=.07,jag=.09,ln=.3,seed=4)
    # 앞자락: 회로 수가 놓인 긴 영대, 끝에 매단 금속 추
    P0=(sheet((None,np.transpose(CT[1],(1,0,2)))),[(222,196),(290,196),(292,440),(256,464),(220,440)],(256,198),0);H+=hem(a,R,f,[P0],226,(0,),.62,on='chest',tag='ol',ln=.55,curl=-.22,tri=160,sp=.06,lean=.0)
    # 깃 세운 짧은 어깨 망토
    for y0,y1,r0,r1,T in ((192,236,.110,.250,RD),(188,212,.10,.185,CT)):rod(a,T,[(0,y0,.075),(0,y0*.6+y1*.4,.062),(0,y1-3,.045),(0,y1,.044)],[r0*KG,(r0*.45+r1*.55)*KG,r1*KG,r1*KG*.93],'chest',n=9,m=26,fl=.74)
    loop(a,GO,V(0,Y(235),.044),V(0,1,0),.250,.186,3.4,'chest',n=30,m=6)
    x,d,z=f(300);loop(a,RD,V(0,Y(298),z),V(0,1,0),x*1.07,d*1.10,9,'body',n=24,m=7)
    for g in range(-150,180,30):t=np.radians(g);p=V(np.sin(t)*x*1.18,Y(298),z+np.cos(t)*d*1.2);box(a,CP if g%60 else IR,p,(.024,.030,.010),'body',M=fr(V(np.sin(t),0,np.cos(t))));ball(a,TE,p+V(np.sin(t),0,np.cos(t))*.012,.009,'body',n=4,m=6)
    # 두건과 가면
    rod(a,WR[0],[(0,198,.07),(0,178,.10)],[10,9],'neck',n=5,m=12)
    for k in range(5):t=(k-2)*.8;pipe(a,WR[k%4],[V(.045*np.sin(t),Y(202),.075+.04*np.cos(t)),V(.055*np.sin(t),Y(190),.09+.05*np.cos(t)),V(.045*np.sin(t),Y(176),.11+.045*np.cos(t))],[3,3.4,3],'neck',n=7,m=6)
    c=V(0,Y(152),.130);Mh=rx(7);Q=lambda x,y,z:c+Mh@V(x,y,z);O=Q(0,.0,.055);HF=1.30
    HD=RB;rod(a,HD,[_t(p) for p in (Q(0,-.155,-.075),Q(0,-.09,-.10),Q(0,-.005,-.085),Q(0,.012,-.03),O-Mh@V(0,0,.04),O,O+Mh@V(0,0,.006),O+Mh@V(0,0,.007))],[13,21,27.5,29.5,29,28,26,2],'head',n=26,m=22,fl=1/HF,side=(1,0,0))
    pipe(a,RD,[O+Mh@V(np.cos(t)*.140/1.0*.98,np.sin(t)*.140*HF*.98,.004) for t in np.linspace(-np.pi/2,1.5*np.pi,29)],[3.6]*29,'head',n=36,m=6)
    # 가면: 이마에서 턱까지 갸름한 사기 판. 눈 자리에 세로로 꽂힌 칩, 금 간 볼
    fz=lambda x,y:.088*np.sqrt(max(0,1-(x/.108)**2-((y+.0)/.158)**2));ball_=[Q(0,y,.045) for y in np.linspace(-.150,.150,13)];rod(a,PO,[_t(p) for p in ball_],[max(.6,np.sqrt(max(0,1-(y/.156)**2))*(.104 if y>0 else .104*(1-.28*(-y/.15)**1.5))*KG) for y in np.linspace(-.150,.150,13)],'head',n=18,m=22,fl=.80)
    Z=lambda x,y:.045+.80*np.sqrt(max(1e-5,(1-(y/.156)**2)*((.104 if y>0 else .104*(1-.28*(-y/.15)**1.5))**2)-x*x))
    for x_ in (-.050,0,.050):
        y_=.022 if x_ else .058;p=Q(x_,y_,Z(x_,y_));n_=Mh@nzv(V(x_*7,.1,1));Mf=fr(n_);box(a,DK,p,(.0165,.040,.012),'head',M=Mf);box(a,CP,p+n_*.012,(.0115,.030,.010),'head',M=Mf);box(a,TE if x_ else PK,p+n_*.021+Mf@V(0,.014,0),(.0060,.0085,.004),'head',M=Mf)
        for k in range(4):
            for s in (1,-1):box(a,GO,p+n_*.010+Mf@V(s*.0145,-.020+.014*k,0),(.0035,.003,.006),'head',M=Mf)
    pipe(a,DK,[Q(x,-.080-.006*np.cos(x*50),Z(x,-.080)+.001) for x in np.linspace(-.028,.028,5)],[.5,1.4,1.6,1.4,.5],'head',n=7,m=4)
    for P_ in ([(.050,-.020),(.044,-.045),(.056,-.062),(.050,-.085)],[(-.030,.105),(-.042,.088),(-.036,.070)]):pipe(a,DK,[Q(x,y,Z(x,y)+.0005) for x,y in P_],[1.1]*len(P_),'head',n=8,m=4)
    # 정수리에서 뒤로 넘어가 등줄기에 꽂힌 전선 다발
    for k in range(6):
        t=(k-2.5)*.42;p0=Q(.075*np.sin(t),.150-.02*abs(k-2.5),-.04);q0=V(.10*np.sin(t),Y(232+7*(k%3)),-.095);m0=(p0+q0)/2+V(.055*np.sin(t),.05,-.17-.02*(k%2));b='wr%d'%k;R.add(b,p0,m0,'head');n0=len(a.P);pipe(a,WR[k%4],[p0+Mh@V(0,-.03,.02),p0,p0*.6+m0*.4+V(0,.05,-.02),m0,m0*.4+q0*.6+V(0,-.01,-.02),q0],[3.6,4,4.2,4.2,4.2,4],b,n=24,m=7);y1,y0=p0[1],q0[1]
        a.W[-len(a.P[-1]):]=[(lambda u:{'chest':1-u,'head':u} if .02<u<.98 else ({'chest':1.} if u<.5 else {'head':1.}))(float(np.clip((v[1]-y0)/(y1-y0),0,1))) for v in a.P[-1]];ball(a,GO,p0,.024,'head',ax=(0,1,-.4),n=5,m=8);ball(a,GO,q0,.024,'chest',ax=(0,0,1),n=5,m=8);R.order.remove(b) if 0 else None
    for i in range(6):   # 등뼈를 따라 박힌 칩
        y=228+14*i;x,d,z=f(y);p=V(0,Y(y),z-d-.012);box(a,IR,p,(.040,.026,.016),'chest' if y<262 else 'body');box(a,TE,p+V(0,0,-.016),(.020,.0065,.004),'chest' if y<262 else 'body')
    for s,n in ((1,'L'),(-1,'R')):
        r=(14,13,12,12,11);P=arm(a,RB,RB,AR,r,n,m=13);ball(a,RD,P[0],.085,'ua'+n,ax=(s*.6,1,0),sq=.85,n=8,m=13);ax=nzv(P[2]-P[1])
        if n=='L':
            u=[P[1]*.7+P[2]*.3,P[1]*.3+P[2]*.7,P[2]+ax*.01,P[2]+ax*.03];rod(a,RB,[_t(p) for p in u],[12.5,16,20,21],'faL',n=8,m=16);loop(a,CT,u[-1],ax,.106,.106,3.4,'faL',n=20,m=5);oval(a,sheet(DK),.094,.094,u[-1]+ax*.0,ax,'faL',T=2.,tri=80)
            R.add('sv',u[-1]-V(0,.08,0),u[-1]-V(0,.32,0),'faL');leaf(a,*C3(RB,120)[:2],3,'sv',u[-1]+V(.05,-.06,-.03),(256,200),M=.60*fr(V(1,0,.2),up=(0,1,0)),R=3,tri=90,curl=-.1);hand(a,SK,[(3,20),(50,20),(100,20)],[18]*3,s,n,(AR['L'][2][0],AR['L'][2][1]+6,AR['L'][2][2]+.06),r=4.2,L=.17,w=.075)
        else:   # 기계 팔: 관과 고리, 칩 탄창, 긴 바늘
            for t in (.18,.38,.58,.78):loop(a,IR,P[1]*(1-t)+P[2]*t,ax,.074,.074,5,'faR',n=14,m=6)
            h0=P[2];pipe(a,IR,[h0-ax*.04,h0,h0+ax*.05,h0+ax*.15,h0+ax*.19],[12,15,16,14,8],'haR',n=12,m=14)
            for k in range(6):t=2*np.pi*k/6;u=nzv(np.cross(ax,V(0,1,0)));v=np.cross(u,ax);o=(u*np.cos(t)+v*np.sin(t));box(a,CP,h0+ax*.07+o*.095,(.022,.045,.010),'haR',M=np.stack([np.cross(ax,o),ax,o],1));box(a,TE if k%2 else PK,h0+ax*.09+o*.106,(.008,.010,.004),'haR',M=np.stack([np.cross(ax,o),ax,o],1))
            pipe(a,GO,[h0+ax*.18,h0+ax*.23],[8,6.5],'haR',n=4,m=10);R.add('nd',h0+ax*.20,h0+ax*.55,'haR');pipe(a,IR,[h0+ax*.10,h0+ax*.21,h0+ax*.36,h0+ax*.50,h0+ax*.60],[4.4,4.4,3.4,2.4,.4],'nd',n=11,m=8);ball(a,TE,h0+ax*.225,.021,'nd',ax=ax,n=5,m=8)
            for k in range(2):pipe(a,WR[1+k],[P[0]+V(-.02,.07,-.05),P[1]+V(-.10,.04,-.07-.03*k),h0+V(-.06,-.02,-.05),h0+ax*.05+V(-.03,.05,0)],[3.6]*4,'faR',n=16,m=6) if 0 else pipe(a,WR[1+k],[P[1]+V(-.075,.05,-.03-.03*k),P[1]*.5+P[2]*.5+V(-.085,.0,-.02-.03*k),h0+V(-.07,-.02,-.05+.02*k),h0+ax*.05+V(-.04,.05,0)],[3.4]*4,'faR',n=14,m=6)
        limb(a,RD,LG,(9,8,7,7,6),n,m=8);shoe(a,DK,LG[n][2][0]*s,LG[n][2][2],'ft'+n,L=.19,w=10)
    X=swing({},H,w_=6,d=18);X['Idle']['sv']=wv(4,.2,2.8);X['Walk']['sv']=wv(9,.2,1.15);d=nzv(R.J['nd']-R.J['haR']);X['Idle']['nd.t']=[(t,tuple(d*.012*np.sin(2*np.pi*t/1.4))) for t in np.linspace(0,2.8,13)];X['Attack']['nd.t']=[(0,0),(.40,tuple(-d*.13)),(.49,tuple(d*.10)),(.62,tuple(d*.10)),(.80,0),(1.,0)];X['Attack']['haR']=[(0,0),(.40,(10,0,0)),(.50,(48,0,0)),(.62,(48,0,0)),(1.,0)];X['Attack']['uaL']=[(0,0),(.40,(58,0,0)),(.50,(8,0,0)),(1.,0)]
    return a,R,G,dict(X=X,step=.11,WT=1.15,toe=8,lift=.05,aw=7,sway=1.4,back=.13,lunge=.24,windarm=(34,-56,0),hitarm=(-74,18,0),off=(-6,-10),GAIN=1.55,CR=.06,CON=1.06,SAT=1.10,fall=74,drop=.58,drop2=.32)
D={'brazier':brazier,'sexton':sexton,'implant':implant}
if __name__=='__main__':go(D)
