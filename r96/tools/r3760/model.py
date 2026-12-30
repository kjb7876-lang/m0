"""R3760 시험판: 검은 태양의 학교 순찰자. 덩어리를 거리장(SDF)으로 빚어 하나로 이어진 겉면을 만들고 낮은 면으로 줄인 뒤,
색·때·굴곡 그늘·먹선을 겉면 자리마다 계산해 그림 한 장으로 굽는다. 앞 +Z, 몹의 오른쪽 -X, 단위 m. 외부 모델의 파일은 쓰지 않는다."""
import numpy as np,sys,json
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt as edt
from skimage.measure import marching_cubes
import bpy
V=lambda *a:np.array(a,float)
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
rg=np.random.default_rng(7)
# ── 뼈대
J={'root':(None,V(0,0,0)),'hips':('root',V(0,.90,0)),'spine':('hips',V(0,1.02,0)),'chest':('spine',V(0,1.16,-.01)),'neck':('chest',V(0,1.375,.0)),'head':('neck',V(0,1.45,.03))}
for s,n in ((1,'L'),(-1,'R')):
    J.update({'ua'+n:('chest',V(s*.175,1.325,-.015)),'fa'+n:('ua'+n,V(s*.355,1.105,-.03)),'ha'+n:('fa'+n,V(s*.515,.900,.015)),
              'th'+n:('hips',V(s*.095,.875,0)),'si'+n:('th'+n,V(s*.115,.480,.030)),'ft'+n:('si'+n,V(s*.125,.095,-.02))})
HAND={n:J['ha'+n][1]+nz(J['ha'+n][1]-J['fa'+n][1])*.075 for n in 'LR'}
TOE={n:J['ft'+n][1]+V(0,-.07,.17) for n in 'LR'}
J['wp']=('haR',HAND['R'])
CH=[]   # 뒤따라 흔들리는 사슬
def chain(name,par,pts):
    p=par
    for i in range(len(pts)-1):J[f'{name}{i}']=(p,V(*pts[i]));p=f'{name}{i}'
    CH.append((name,len(pts)-1,V(*pts[-1])))
NS=8
for i in range(NS):
    a=2*np.pi*(i+.5)/NS;o=V(np.sin(a),0,np.cos(a));b=V(o[0]*.155,.90,o[2]*.125);chain(f'sk{i}_','hips',[b,b+o*.045+V(0,-.17,0),b+o*.085+V(0,-.36,0)])
chain('cA','chest',[(-.07,1.27,-.13),(-.17,1.42,-.24),(-.25,1.50,-.38),(-.24,1.40,-.50)])
chain('cB','chest',[(.07,1.25,-.13),(.17,1.37,-.27),(.22,1.55,-.36),(.16,1.68,-.42)])
chain('cC','hips',[(.03,1.0,-.12),(.07,.88,-.25),(.03,.70,-.31),(.09,.52,-.33)])
HC=V(0,1.555,.095)
for k,a in (('pU',0),('pL',np.pi/2),('pD',np.pi),('pR',-np.pi/2)):J[k]=('head',HC+V(np.sin(a),np.cos(a),0)*.13)
NAMES=list(J);IX={n:i for i,n in enumerate(NAMES)}
# ── 거리장
class Grid:
    def __init__(s,lo,hi,h):
        s.lo,s.h=V(*lo),h;s.n=np.ceil((V(*hi)-s.lo)/h).astype(int)+1;s.ax=[(s.lo[i]+h*np.arange(s.n[i])).astype(np.float32) for i in range(3)];s.F={}
    def box(s,lo,hi):
        a=np.clip(np.floor((np.asarray(lo)-s.lo)/s.h).astype(int),0,s.n-1);b=np.clip(np.ceil((np.asarray(hi)-s.lo)/s.h).astype(int)+1,1,s.n);return tuple(slice(x,y) for x,y in zip(a,b))
    def P(s,b):return np.meshgrid(*[s.ax[i][b[i]] for i in range(3)],indexing='ij',sparse=True)
    def add(s,k,lo,hi,f,sm=.02,cut=False):
        if k not in s.F:s.F[k]=np.full(s.n,.12,np.float32)
        b=s.box(np.asarray(lo)-.12,np.asarray(hi)+.12);d=np.broadcast_to(f(*s.P(b)),s.F[k][b].shape).astype(np.float32);o=s.F[k][b]
        if cut:d=-d;h=np.clip(.5-.5*(o-d)/sm,0,1);s.F[k][b]=o*(1-h)+d*h+sm*h*(1-h)
        else:h=np.clip(.5+.5*(o-d)/sm,0,1);s.F[k][b]=o*(1-h)+d*h-sm*h*(1-h)
    def cone(s,k,a,b,ra,rb,sm=.02,sq=(1,1,1),fold=None,cut=False):
        a,b=np.asarray(a,float),np.asarray(b,float);u=b-a;L2=u@u;r=max(ra,rb);q=1/np.array(sq)
        def f(x,y,z):
            t=np.clip(((x-a[0])*u[0]+(y-a[1])*u[1]+(z-a[2])*u[2])/L2,0,1);dx,dy,dz=(x-a[0]-u[0]*t)*q[0],(y-a[1]-u[1]*t)*q[1],(z-a[2]-u[2]*t)*q[2];d=np.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*t)
            if fold is not None:d=d-fold(t,np.arctan2(dx+dz*.6,dz-dx*.6+dy*.3))
            return d*min(sq)
        s.add(k,np.minimum(a,b)-r*max(sq),np.maximum(a,b)+r*max(sq),f,sm,cut)
    def tube(s,k,P,R,sm=.006,tw=0):
        P=[np.asarray(p,float) for p in P];n=(len(P)-1)*7;t=np.linspace(0,len(P)-1,n+1);C=np.array([cr(P,x) for x in t]);r=np.interp(t,range(len(P)),R)
        for i in range(n):s.cone(k,C[i],C[i+1],r[i]*(1+tw*(i%2)),r[i+1]*(1+tw*((i+1)%2)),sm)
        return C
    def at(s,k,p,o=1):return map_coordinates(s.F[k],((p-s.lo)/s.h).T,order=o,mode='nearest')
def cr(P,x):
    i=min(int(x),len(P)-2);f=x-i;p=[P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]];return .5*(2*p[1]+(p[2]-p[0])*f+(2*p[0]-5*p[1]+4*p[2]-p[3])*f*f+(3*p[1]-p[0]-3*p[2]+p[3])*f**3)
def wr(am,fr,ph,c=1.,lo=0.,hi=1.,sl=1.2):   # 옷 주름: 비스듬히 감기는 골, 마디 가까이에서 깊다
    def f(t,a):
        s=np.sin(fr*.42*t+sl*1.5*np.sin(a+ph)+.5*np.sin(3*a+7*t+ph)+ph);g=np.clip(.55+.75*np.sin(a*1.+3.1*t*(1 if ph%2<1 else -1)+ph*2.3),0,1);return am*1.5*(np.exp(-((t-c)/.36)**2)+.22)*(g*(.55-1.5*np.abs(s)**.7)+.25*np.sin(2*a+5*t+ph))
    return f
G=Grid((-.72,-.02,-.60),(.72,1.75,.36),.0062)
# 저고리: 굽은 등, 처진 어깨, 허리를 끈이 조인다
G.cone('coat',(0,1.27,-.030),(0,1.10,-.005),.128,.120,.06,(1.22,1,.92),wr(.006,16,.5,.8))
G.cone('coat',(0,1.10,.0),(0,.93,.0),.108,.128,.06,(1.18,1,.94),wr(.007,20,1.7,.3))
G.cone('coat',(-.13,1.315,-.02),(.13,1.315,-.02),.066,.066,.06);G.cone('coat',(0,1.29,-.085),(0,1.18,-.075),.075,.060,.07,(1.3,1,1))
G.cone('coat',(0,1.33,-.005),(0,1.41,.012),.068,.060,.03);G.cone('coat',(0,1.385,.004),(0,1.415,.010),.071,.073,.010)   # 선 깃
for s,n in ((1,'L'),(-1,'R')):
    a,e,w=(J[k+n][1] for k in ('ua','fa','ha'));m=lambda p:np.asarray(p)
    G.cone('coat',a,e,.066,.054,.045,fold=wr(.0075,24,1.+s,1.));G.cone('coat',e,e*.12+w*.88,.055,.050,.03,fold=wr(.0075,22,2.+s,0.));c=e*.14+w*.86;d=nz(w-e);G.cone('coat',c-d*.012,c+d*.022,.056,.059,.008)
    # 붕대 감은 손: 손등과 굽은 손가락 넷, 엄지
    h=HAND[n];G.cone('wrap',w-d*.05,h-d*.02,.029,.036,.012,(1,1,1.12));x=nz(np.cross(d,V(0,0,1)))*s;ax=V(0,0,1.)-d*d[2];ax=nz(ax)
    for i in range(4):
        q=h+ax*(.034-.0225*i)+d*(.012-.004*abs(i-1.3))
        if n=='L':l=(.085,.105,.100,.078)[i];G.tube('skin',[q-x*.010-d*.03,q-x*.016+d*l*.35+ax*(1.3-i)*.004,q-x*.006+d*l*.75+ax*(1.3-i)*.009,q+x*.022+d*l*1.12+ax*(1.3-i)*.010],[.0125,.0120,.0105,.0060],.008);continue
        G.tube('skin',[q-x*.020-d*.02,q-x*.028+d*.018,q-x*.004+d*.036,q+x*.018+d*.016],[.0125,.0135,.012,.009],.006)
    G.tube('skin',[h+ax*.030-d*.03,h+ax*.050+x*.012-d*.005,h+ax*(.030 if n=='R' else .056)+x*(.034 if n=='R' else .022)+d*(.012 if n=='R' else .045)],[.013,.013,.008],.006)
    t,k,c=(J[q+n][1] for q in ('th','si','ft'))
    G.cone('pant',t+V(0,.03,0),k,.092,.066,.05,(1,1,1.05),wr(.009,18,.7+s,1.));G.cone('pant',k,k*.25+c*.75,.067,.058,.03,(1,1,1.05),wr(.009,20,2.2+s,.0));G.cone('pant',k*.33+c*.67,k*.18+c*.82,.060,.068,.012,fold=lambda t_,a_:.006*np.sin(5*a_+1))
    G.cone('wrap',k*.35+c*.65,c+V(0,.0,0),.040,.041,.02);f=TOE[n];G.cone('wrap',c+V(0,-.035,-.030),f+V(0,.012,-.045),.046,.041,.03,(1.02,1,1));G.cone('wrap',f+V(0,.012,-.06),f+V(s*.004,.0,.0),.043,.030,.03,(1.25,.85,1))
G.cone('pant',(0,.93,0),(0,.86,0),.120,.105,.06,(1.2,1,.95))
# 몸을 감은 붉은 끈: 세 가닥이 꼬인 밧줄
def surf(y,a):
    r=np.linspace(.05,.30,120);p=np.stack([np.sin(a)*r,np.full(120,y),np.cos(a)*r],1);d=np.minimum(G.at('coat',p),G.at('pant',p));i=np.argmax(d>0);return r[i] if d.max()>0 else .2
def rope(C,r,n=3,pitch=.055,k='cord'):
    C=np.asarray(C);ROPES.append((C,r));T=nz(np.gradient(C,axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];u=nz(np.cross(T,V(.31,.9,.2)));v=np.cross(T,u);r=np.broadcast_to(r,len(C))
    for j in range(n):
        ph=2*np.pi*(L/pitch+j/n);Q=C+(u*np.cos(ph)[:,None]+v*np.sin(ph)[:,None])*(r*.50)[:,None]
        for i in range(len(Q)-1):G.cone(k,Q[i],Q[i+1],r[i]*.62,r[i+1]*.62,.002)
RL=[];ROPES=[]
for y,tl,r,ph in ((.925,.016,.0145,.3),(.962,.022,.0155,1.5),(1.004,.014,.0150,2.8),(1.052,.030,.0145,.9),(1.105,.040,.0150,2.3),(1.180,.085,.0145,.6),(1.215,.075,.0140,3.5)):
    A=np.linspace(0,2*np.pi,90);Yy=y+tl*np.sin(A+ph)+.005*np.sin(3*A+ph);C=np.array([[np.sin(a)*(surf(q,a)+r*.45),q,np.cos(a)*(surf(q,a)+r*.45)] for a,q in zip(A,Yy)]);C=np.array([gaussian_filter(C[:,i],1.6,mode='wrap') for i in range(3)]).T;C[-1]=C[0];rope(C,r)
for q in ((0,.985,.128),):G.cone('cord',V(*q)+V(-.018,.012,.006),V(*q)+V(.018,-.012,.006),.026,.026,.01)   # 앞매듭
for x0,x1,y1 in ((-.012,-.050,.80),(.014,.030,.74)):C=np.array([cr([V(x0,.98,.150),V((x0+x1)/2,.92,.175),V(x1,.86,.172),V(x1*1.1,y1,.178)],t) for t in np.linspace(0,3,30)]);rope(C,np.interp(np.arange(30),[0,24,29],[.0125,.012,.016]))
for nm,k,e in CH:
    if nm[0]!='c':continue
    P=[J[f'{nm}{i}'][1] for i in range(k)]+[e];C=np.array([cr(P,t) for t in np.linspace(0,k,60)]);rope(C,np.interp(np.arange(60),[0,46,59],[.0175,.0145,.008]),pitch=.062)
# 저고리 앞섶과 단추
G.F['ln']=np.full(G.n,.12,np.float32)
for y in (1.335,1.265,1.15,1.075):
    r=surf(y,0);G.cone('btn',(0.022,y,r-.004),(0.022,y,r+.006),.0125,.010,.003)
# ── 머리: 해바라기 판. 씨앗이 나선으로 박혔고, 씨앗 사이로 눌린 얼굴 자국이 비친다
H=Grid((-.20,1.36,-.12),(.20,1.76,.24),.0036);R0=.158
nrm=nz(V(0,-.10,1));Hy=nz(V(0,1,0)-nrm*nrm[1]);Hx=V(1,0,0)
def disc(x,y,z):
    a=x-HC[0];b=(y-HC[1])*Hy[1]+(z-HC[2])*Hy[2];c=(y-HC[1])*nrm[1]+(z-HC[2])*nrm[2];r=np.sqrt(a*a+b*b);top=.060*np.clip(1-(r/R0)**2.2,-1,1)+.004
    face=.030*np.exp(-(((np.abs(a)-.052)/.026)**2+((b-.030)/.022)**2))+.036*np.exp(-((a/.026)**2+((b+.066)/.036)**2))-.016*np.exp(-((a/.016)**2+((b+.006)/.030)**2))-.010*np.exp(-((a/.09)**2+((b-.062)/.018)**2))
    return np.maximum(np.maximum(c-top+face,-c-.052*np.sqrt(np.clip(1-(r/R0)**2,0,1))-.004),r-R0)*.8
H.add('disc',HC-.2,HC+.2,disc,.01)
FZ=lambda a,b:.060*np.clip(1-(np.hypot(a,b)/R0)**2.2,0,1)+.004-(.030*np.exp(-(((np.abs(a)-.052)/.026)**2+((b-.030)/.022)**2))+.036*np.exp(-((a/.026)**2+((b+.066)/.036)**2))-.016*np.exp(-((a/.016)**2+((b+.006)/.030)**2))-.010*np.exp(-((a/.09)**2+((b-.062)/.018)**2)))
SEED=[]
for i in range(430):
    r=R0*.985*np.sqrt((i+.5)/430);a=i*2.39996;u,v=r*np.cos(a),r*np.sin(a);p=HC+Hx*u+Hy*v+nrm*(FZ(u,v)-.001);SEED.append(p);H.cone('disc',p-nrm*.004,p+nrm*(.0035+.003*(r/R0)),.0062,.0040,.003)
H.cone('calyx',HC-nrm*.060,V(0,1.41,.012),.050,.036,.03);H.cone('calyx',HC-nrm*.040,HC-nrm*.044,.118,.10,.04,(1,1,.42))
# ── 시든 검은 해바라기 몽둥이. 길이 방향 -Y 로 짓고 뼈 wp 에 단다
W0=V(0,0,0);K=Grid((-.22,-1.10,-.22),(.22,.34,.22),.0050)
K.tube('stem',[(0,.27,0),(.012,.12,.006),(0,0,0),(-.010,-.20,.008),(.014,-.42,-.006),(0,-.62,0),(0,-.72,0)],[.017,.0205,.0195,.022,.026,.033,.045],.012)
for i in range(16):
    y=.22-.055*i;a=i*2.4;K.cone('stem',(np.cos(a)*.012,y,np.sin(a)*.012),(np.cos(a)*.036,y-.030,np.sin(a)*.036),.011,.003,.012)   # 마른 가시와 잎자국
WC=V(0,-.80,0)
def wd(x,y,z):
    b=y-WC[1];r=np.sqrt(z*z+b*b);t=.072*np.sqrt(np.clip(1-(r/.150)**2,0,1))+.010;return np.maximum(np.abs(x)-t,r-.150)*.8
K.add('core',WC-.18,WC+.18,wd,.02)
for sd in (1,-1):
    for i in range(150):
        r=.142*np.sqrt((i+.5)/150);a=i*2.39996;x=sd*(.072*np.sqrt(1-(r/.150)**2)+.009);p=V(x,WC[1]+r*np.cos(a),r*np.sin(a));K.cone('core',p-V(sd*.004,0,0),p+V(sd*.006,0,0),.0095,.005,.003)
# ── 겉면 뽑기와 면 줄이기
def surfm(g,keys,tris):
    F=np.min([g.F[k] for k in keys],0);P,T,_,_=marching_cubes(F,0.,spacing=(g.h,)*3);P=P+g.lo;T=T[:,::-1]
    if np.einsum('ij,ij',np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),P[T].mean(1)-0)<0:T=T[:,::-1]
    me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],T.tolist());o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;md=o.modifiers.new('d','DECIMATE');md.ratio=tris/len(T);d=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P2=np.array([v.co[:] for v in d.vertices]);T2=np.array([p.vertices[:] for p in d.polygons]);print('겉면',keys,len(T),'→',len(T2));bpy.data.objects.remove(o);return P2,T2,F
PARTS=[]
def seg(p,a,b):u=b-a;t=np.clip(((p-a)@u)/(u@u),0,1);return np.linalg.norm(p-a-t[:,None]*u,axis=1)
END={'root':None};BS={'hips':(V(0,.96,0),V(0,.84,0),.10),'spine':(V(0,.98,0),V(0,1.12,0),.10),'chest':(V(0,1.16,-.01),V(0,1.33,-.01),.12),'neck':(J['neck'][1]+V(0,.0,0),J['head'][1],.05)}
for n in 'LR':BS.update({'ua'+n:(J['ua'+n][1],J['fa'+n][1],.055),'fa'+n:(J['fa'+n][1],J['ha'+n][1],.05),'ha'+n:(J['ha'+n][1],HAND[n]+nz(HAND[n]-J['ha'+n][1])*.03,.035),'th'+n:(J['th'+n][1],J['si'+n][1],.075),'si'+n:(J['si'+n][1],J['ft'+n][1],.055),'ft'+n:(J['ft'+n][1]+V(0,-.03,0),TOE[n],.04)})
def wbody(P,tau=.016,keys=None):
    W=np.zeros((len(P),len(NAMES)));K_=list(BS);D=np.stack([seg(P,a,b)-r for a,b,r in BS.values()],1)
    for n,s in (('L',1),('R',-1)):
        for j,k in enumerate(K_):
            if k[-1]==n and k[:2] in('th','si','ft'):D[:,j]+=np.maximum(0,-s*P[:,0])*3
    E=np.exp(-(D-D.min(1,keepdims=True))/tau)
    for j,k in enumerate(K_):W[:,IX[k]]=E[:,j]
    return top4(W)
def top4(W):
    s=np.argsort(-W,1)[:,4:];np.put_along_axis(W,s,0,1);W[W<.02]=0;return W/W.sum(1,keepdims=True)
def one(P,b):W=np.zeros((len(P),len(NAMES)));W[:,IX[b]]=1;return W
P,T,F=surfm(G,['coat','pant','wrap','skin','btn'],5600);G.F['all']=np.minimum(F,G.F['cord']);PARTS.append(dict(P=P,T=T,W=wbody(P),g=G,kind='body',den=1.))
P,T,LU=[],[],[];NR=5
for C,rr in ROPES:
    C=np.asarray(C);rr=np.broadcast_to(rr,len(C));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];closed=np.linalg.norm(C[0]-C[-1])<1e-6;m=max(4,int(l[-1]/.040));t=np.linspace(0,l[-1],m+1);D=np.array([np.interp(t,l,C[:,i]) for i in range(3)]).T;q=np.interp(t,l,rr)*1.03;tg=np.gradient(D,axis=0)
    if closed:tg[0]=tg[-1]=D[1]-D[-2]
    tg=nz(tg);u=nz(np.cross(tg[0],V(.3,.9,.2)));o=sum(map(len,P));Q=[]
    for i in range(m+1):
        u=nz(u-tg[i]*(u@tg[i]));v=np.cross(tg[i],u);a=np.linspace(0,2*np.pi,NR+1);k=q[i]*(.35 if (not closed and i==m) else 1);Q+=[D[i]+(u*np.cos(x)+v*np.sin(x))*k for x in a];LU+=[(x/2/np.pi*q[i]*6.28,t[i]) for x in a]
    if closed:Q[-NR-1:]=[Q[int(np.argmin([np.linalg.norm(w-z) for z in Q[:NR]]))] for w in Q[-NR-1:]]
    P.append(np.array(Q));T+=[f for i in range(m) for j in range(NR) for f in ((o+i*(NR+1)+j,o+i*(NR+1)+j+1,o+i*(NR+1)+j+NR+2),(o+i*(NR+1)+j,o+i*(NR+1)+j+NR+2,o+i*(NR+1)+j+NR+1))]
P=np.concatenate(P);T=np.array(T);CLU=np.array(LU);F=G.F['cord'];W=wbody(P,.05);print('밧줄',len(T))
for k in ('uaL','uaR','faL','faR','thL','thR'):W[:,IX[k]]=0
W/=W.sum(1,keepdims=True)
for nm,k,e in CH:
    if nm[0]!='c':continue
    Q=[J[f'{nm}{i}'][1] for i in range(k)]+[e];C=np.array([cr(Q,t) for t in np.linspace(0,k,80)]);D=np.linalg.norm(P[:,None]-C[None],axis=2);i=D.argmin(1);m=(D.min(1)<.034);t=np.linspace(0,k,80)[i]
    for v in np.where(m)[0]:
        w=np.zeros(len(NAMES));x=t[v]-.5+.5;j=int(min(x,k-1e-6));f=x-j;s_=np.clip((f-.72)/.56,0,.5) if j<k-1 else 0;s0=np.clip((.28-f)/.56,0,.5) if j>0 else 0;w[IX[f'{nm}{j}']]=1-s_-s0
        if s_:w[IX[f'{nm}{j+1}']]=s_
        if s0:w[IX[f'{nm}{j-1}']]=s0
        if j==0:q=np.clip(f/.35,0,1);w=w*q+W[v]*(1-q)
        W[v]=w
PARTS.append(dict(P=P,T=T,W=top4(W),g=G,kind='cord',den=1.,uvw=CLU))
P,T,F=surfm(H,['disc','calyx'],1900);H.F['all']=F;PARTS.append(dict(P=P,T=T,W=one(P,'head'),g=H,kind='head',den=1.5))
P,T,F=surfm(K,['stem','core'],1500);K.F['all']=F;PARTS.append(dict(P=P,T=T,W=one(P,'wp'),g=K,kind='club',den=1.1,off=HAND['R']))
# 얇은 잎·자락: 가운데가 접힌 두 겹 판
def leaf(C,Wd,N,bones,kind,sd,fold=.25,th=.004,nu=1,jag=0.,den=1.2):
    """C 가운데 줄, Wd 반폭, N 겉쪽, bones(t)->{뼈:무게}"""
    C=np.asarray(C,float);n=len(C);T_=nz(np.gradient(C,axis=0));N=nz(np.broadcast_to(N,C.shape)-T_*np.einsum('ij,ij->i',np.broadcast_to(N,C.shape),T_)[:,None]);S=np.cross(T_,N);r_=np.random.default_rng(sd);U=np.linspace(-1,1,2*nu+1);A=[];uv=[];W=[]
    for side in (1,-1):
        for i in range(n):
            for u in U:
                q=C[i]+S[i]*u*Wd[i]*(1+(r_.uniform(-jag,jag) if abs(u)==1 and side==1 else 0))+N[i]*(-abs(u)*Wd[i]*fold+side*th*(1-abs(u)**4)*min(1,Wd[i]/.01));A.append(q);uv.append((u,i/(n-1)));w=np.zeros(len(NAMES))
                for b,x in bones(i/(n-1)).items():w[IX[b]]=x
                W.append(w)
    A=np.array(A);m=len(U);A[n*m:][[i*m+j for i in range(n) for j in(0,m-1)]]=A[[i*m+j for i in range(n) for j in(0,m-1)]];F=[]
    for s_ in (0,1):
        o=s_*n*m
        for i in range(n-1):
            for j in range(m-1):
                a,b,c,d=o+i*m+j,o+i*m+j+1,o+(i+1)*m+j+1,o+(i+1)*m+j;q=[(a,b,c),(a,c,d)];F+=q if s_ else [x[::-1] for x in q]
    F=np.array(F);nn=np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]]);
    if (nn[:len(F)//2]@N.mean(0)).sum()<0:F=F[:,::-1]
    PARTS.append(dict(P=A,T=F,W=np.array(W),kind=kind,lu=np.array(uv),uvw=np.array([(u*Wd[int(round(t*(n-1)))],t*np.linalg.norm(np.diff(C,axis=0),axis=1).sum()) for u,t in uv]),seed=sd,den=den,half=len(F)//2))
def pet(ring,n,r0,L,w,lift,ph):
    for i in range(n):
        a=2*np.pi*(i+ph)/n+rg.uniform(-.05,.05);o=Hx*np.sin(a)+Hy*np.cos(a);l=L*rg.uniform(.86,1.12);dr=rg.uniform(-.03,.04)-(.035 if np.cos(a)>.5 else 0)*rg.uniform(0,1);t=np.linspace(0,1,7);side=np.cross(nrm,o);cu=rg.uniform(-.03,.03);b0=HC+nrm*(.004-.012*ring)
        C=np.array([b0+o*(r0+l*x)+nrm*(lift*np.sin(x*2.4)*l*1.6-dr*x*x-(.05*x**3))+side*cu*x*x for x in t]);Wd=w*np.array([.50,.86,1.,.96,.74,.40,.03])*rg.uniform(.9,1.1)
        c=np.array([np.cos(a),np.sin(a),-np.cos(a),-np.sin(a)]);c=np.maximum(c,0)**2;q=dict(zip(('pU','pL','pD','pR'),c))
        leaf(C,Wd,nrm+o*.15,lambda t,q=q:{'head':1-min(1,t*1.6)*.9,**{k:x*min(1,t*1.6)*.9 for k,x in q.items() if x>.02}},'petal',100*ring+i,fold=.42)
pet(0,17,.125,.150,.034,.16,0.);pet(1,18,.120,.165,.036,-.02,.5)
# 해진 저고리 자락 두 겹
for ly,(n,L0,r) in enumerate(((13,.40,.010),(11,.29,.026))):
    for i in range(n):
        a=2*np.pi*(i+.35*ly)/n;o=V(np.sin(a),0,np.cos(a));y0=.945-.012*ly;rs=surf(y0,a)+r-.012;L=L0*(.72+.55*rg.random());b=V(o[0]*rs,y0,o[2]*rs);side=V(np.cos(a),0,-np.sin(a));tw=rg.uniform(-.03,.03);t=np.linspace(0,1,8);C=np.array([b+o*(.030*x+.085*x*x)*(L/.36)+V(0,-L*x,0)+side*(tw*x*x+.006*np.sin(x*9+i)) for x in t]);Wd=.050*np.array([.95,1.05,1.08,1.05,.95,.78,.50,.06])*rg.uniform(.85,1.15)
        f=(a/(2*np.pi)*NS-.5)%NS;j=int(f)%NS;g=f-int(f)
        def bw(t,j=j,g=g):
            d=t*L/.36*1.;h=max(0.,1-t*4);k=np.clip((d-.35)/.3,0,1);w={}
            for jj,gg in ((j,1-g),((j+1)%NS,g)):w[f'sk{jj}_0']=w.get(f'sk{jj}_0',0)+gg*(1-h)*(1-k);w[f'sk{jj}_1']=w.get(f'sk{jj}_1',0)+gg*(1-h)*k
            w['hips']=h;return w
        leaf(C,Wd,o+V(0,.1,0),bw,'rag',300+20*ly+i,fold=-.10,jag=.22,th=.0035,den=1.)
# 몽둥이의 말린 꽃잎
for i in range(17):
    a=2*np.pi*i/17
    if np.cos(a)>.90:continue
    o=V(0,np.cos(a),np.sin(a));x=.030*(-1)**i;l=.13*rg.uniform(.7,1.25);sd=V((-1)**i,0,0);tn=V(0,-np.sin(a),np.cos(a))*rg.choice((-1,1));t=np.linspace(0,1,7);C=np.array([HAND['R']+WC+o*(.135+l*.8*np.sin(q*1.7))+sd*(.02+.05*np.sin(q*2.6))+tn*l*.55*q**2.2 for q in t]);leaf(C,.026*np.array([.7,1,1,.85,.7,.45,.04]),sd+o*.3,lambda t:{'wp':1.},'curl',500+i,fold=.6)
