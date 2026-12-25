"""코어 아래의 검은 뿌리 — 뿌리 다발 몸 짓기. 앞이 +z, 왼쪽이 +x, 단위 m. 뿌리 한 가닥 = 뼈 사슬 하나 + 끝으로 갈수록 가는 관. 자리와 굵기는 게임 원화(R1464 s1)를 자로 재어 옮겼다."""
import sys;sys.path[:0]=['/tmp/kn4','/tmp/s84']
import numpy as np,math,io,json,pickle,os,time,cv2
from PIL import Image
from scipy.ndimage import gaussian_filter
from kit import *
import bark as BK
t0=time.time();rs=np.random.RandomState(84)
# ================= 가닥 표: 이름, 어느 덩이에 붙나, 가운데 줄(뿌리목→끝), 굵기(뿌리목→끝), 뼈 수, 껍질 =================
# 앞가닥(F)은 혹에서 앞으로, 뒷가닥(B)은 혹에서 뒤로. 원화 px/600 = m, z=(px-850)/600, y=(1205-py)/600
S={}
def st(n,par,P,R,k,tex,tw=0.,ro=0.,seg=None):S[n]=dict(par=par,P=np.array(P,float),R=np.array(R,float),k=k,tex=tex,tw=tw,ro=ro,seg=seg)
# 2D 원화의 실루엣: 뒤쪽에 높은 혹(여러 겹 활), 앞으로는 땅을 기는 가늘고 긴 가닥. 혹 위에서는 가닥들이 비스듬히 엇갈려 넘어간다(앞에서 보아도 잘린 통나무처럼 보이지 않게)
# 가장 굵은 줄기: 혹을 넘어 앞으로 길게 뻗은 창(때리는 뿌리)
st('M','coreF',[(.05,.80,-.34),(-.03,.81,-.08),(-.08,.70,.20),(-.08,.54,.48),(-.03,.39,.77),(.03,.28,1.06),(.06,.19,1.36),(.04,.125,1.67),(-.01,.085,1.98),(-.05,.075,2.28),(-.04,.11,2.56),(.02,.17,2.80),(.10,.19,3.00)],[.170,.166,.152,.132,.112,.094,.078,.063,.050,.038,.027,.016,.006],13,0,tw=.5)
st('Mb','coreB',[(.08,.80,-.38),(.15,.82,-.62),(.22,.71,-.86),(.28,.49,-1.08),(.32,.25,-1.28),(.35,.10,-1.48),(.40,.05,-1.70)],[.168,.170,.150,.116,.082,.046,.010],6,1,tw=.4)
# 왼쪽 활 두 줄기(원화 앞쪽의 굽은 다리)
st('A1','core',[(.32,.69,-.30),(.49,.71,-.08),(.60,.57,.15),(.62,.37,.36),(.58,.24,.58),(.56,.16,.80),(.60,.11,1.02),(.68,.10,1.22),(.78,.12,1.40),(.88,.16,1.54)],[.092,.096,.092,.086,.076,.063,.049,.034,.019,.006],8,2,tw=.8)
st('A1b','core',[(.30,.68,-.28),(.38,.67,-.50),(.46,.50,-.70),(.53,.30,-.88),(.62,.12,-1.06),(.75,.04,-1.24)],[.092,.092,.082,.066,.044,.009],5,3,tw=.6)
st('A2','core',[(.50,.53,-.22),(.67,.51,-.04),(.77,.35,.12),(.81,.16,.30),(.85,.075,.50),(.90,.055,.72),(.97,.07,.92),(1.07,.10,1.08)],[.078,.082,.080,.072,.060,.045,.026,.006],7,4,tw=.5)
st('A2b','core',[(.48,.52,-.20),(.61,.48,-.38),(.73,.31,-.54),(.84,.13,-.70),(.97,.04,-.86)],[.078,.080,.068,.046,.009],4,5,tw=.6)
# 오른쪽 활(왼쪽과 똑같지 않게)
st('C1','core',[(-.30,.74,-.28),(-.49,.74,-.08),(-.64,.58,.13),(-.68,.36,.34),(-.65,.21,.57),(-.66,.13,.82),(-.73,.10,1.04),(-.83,.12,1.24),(-.95,.17,1.40)],[.096,.100,.096,.088,.076,.060,.042,.024,.007],8,3,tw=-.7)
st('C1b','core',[(-.28,.73,-.26),(-.40,.73,-.48),(-.54,.56,-.68),(-.64,.30,-.84),(-.71,.10,-1.02),(-.70,.04,-1.22)],[.096,.098,.086,.064,.042,.009],5,2,tw=-.5)
st('C2','core',[(-.48,.47,-.24),(-.69,.47,-.11),(-.84,.31,.04),(-.91,.12,.21),(-.96,.06,.41),(-1.03,.06,.61),(-1.13,.09,.76)],[.076,.080,.076,.064,.048,.028,.007],6,5,tw=-.6)
st('C2b','core',[(-.46,.47,-.22),(-.62,.42,-.40),(-.78,.24,-.52),(-.91,.08,-.65),(-1.04,.04,-.80)],[.074,.074,.060,.040,.008],4,4,tw=-.5)
# 혹 꼭대기를 엇갈려 넘는 두 줄기: U 는 오른쪽 뒤에서 왼쪽 앞으로, T 는 왼쪽 뒤에서 오른쪽 앞으로
st('U','coreF',[(.05,.99,-.38),(.15,1.02,-.12),(.25,.96,.16),(.32,.81,.45),(.37,.63,.74),(.43,.47,1.02),(.50,.35,1.30),(.57,.27,1.58),(.63,.25,1.84),(.71,.30,2.06),(.80,.35,2.24)],[.100,.104,.100,.091,.079,.066,.053,.040,.028,.017,.006],10,6,tw=.9)
st('Ub','coreB',[(-.03,.99,-.42),(-.12,.95,-.65),(-.20,.79,-.87),(-.27,.55,-1.05),(-.32,.31,-1.21),(-.40,.15,-1.37),(-.52,.08,-1.52)],[.100,.104,.093,.075,.054,.032,.007],6,2,tw=.8)
st('T','coreF',[(-.01,1.09,-.46),(-.13,1.12,-.21),(-.25,1.05,.05),(-.34,.90,.32),(-.41,.73,.59),(-.48,.58,.86),(-.56,.48,1.12),(-.64,.44,1.36),(-.73,.48,1.56),(-.83,.54,1.72)],[.088,.092,.086,.076,.063,.050,.037,.026,.016,.006],9,5,tw=-.8)
st('Tb','coreB',[(.07,1.08,-.50),(.17,1.03,-.73),(.27,.88,-.94),(.37,.67,-1.11),(.49,.49,-1.24),(.62,.41,-1.36)],[.088,.092,.079,.059,.035,.007],5,6,tw=-.6)
st('D','coreF',[(-.18,.64,-.14),(-.31,.61,.13),(-.37,.47,.41),(-.36,.32,.70),(-.34,.20,.98),(-.36,.13,1.26),(-.42,.10,1.54),(-.50,.12,1.80),(-.57,.17,2.02),(-.61,.19,2.18)],[.100,.100,.092,.080,.066,.051,.037,.025,.015,.006],10,0,tw=-.6)
st('E','coreF',[(.18,.58,-.12),(.28,.51,.14),(.31,.36,.41),(.27,.22,.66),(.25,.125,.90),(.27,.085,1.14),(.34,.08,1.38),(.43,.10,1.60),(.53,.14,1.76)],[.096,.094,.086,.074,.060,.045,.031,.018,.006],8,1,tw=.7)
st('G','coreF',[(-.06,.44,-.02),(-.10,.31,.25),(-.13,.15,.50),(-.12,.075,.75),(-.07,.06,1.00),(.00,.07,1.22),(.06,.10,1.40)],[.092,.086,.074,.056,.038,.022,.006],6,3,tw=.4)
st('H','coreB',[(.10,.54,-.42),(.13,.41,-.68),(.18,.20,-.92),(.26,.07,-1.13),(.37,.06,-1.32)],[.090,.082,.064,.038,.007],5,4,tw=.4)
st('I','coreB',[(-.12,.56,-.42),(-.20,.43,-.70),(-.28,.22,-.94),(-.34,.08,-1.16),(-.31,.06,-1.38)],[.090,.080,.060,.036,.007],5,0,tw=-.4)
CORE=dict(core=(0,.58,-.22),coreF=(0,.62,-.02),coreB=(0,.62,-.46))
# ================= 뼈대 =================
R=Rig();R.add('root',(0,0,0),(0,.2,0));R.add('core',CORE['core'],(0,.78,-.22),'root');R.add('coreF',CORE['coreF'],(0,.70,.28),'core');R.add('coreB',CORE['coreB'],(0,.70,-.74),'core')
CH={}
def dense(P,n=260):
    t=np.linspace(0,len(P)-1,n);C=cat(P,t);L_=np.linalg.norm(np.diff(C,axis=0),axis=1).sum();u=np.linspace(0,1,n);k=np.clip(u/.22,0,1)*np.clip((1-u)/.10,.25,1)
    for f_,a_ in ((2.3,.024),(4.9,.015)):q=u*L_*f_;C=C+(k*a_)[:,None]*np.stack([np.sin(q*2.2+rs.rand()*6.28)*1.15,np.sin(q*2.7+rs.rand()*6.28)*.85,np.zeros(n)],1)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];return C,s,t
for n,q in S.items():
    C,s,t=dense(q['P']);L=s[-1];k=q['k'];g=np.linspace(0,1,k+1);g=g**.94;sj=g*L;J=np.stack([np.interp(sj,s,C[:,i]) for i in range(3)],1);q.update(C=C,s=s,t=t,L=L,sj=sj,J=J);B=[]
    for i in range(k):B.append(R.add(f'{n}{i}',J[i],J[i+1],q['par'] if i==0 else f'{n}{i-1}'))
    CH[n]=B
# ================= 껍질 그림 =================
import bark3 as B2
T8=B2.make();at=Atlas(2048,1408,3)
for n,q in T8.items():at.put(n,q,np.ones(q.shape[:2],np.float32))
CH9=[]   # 떨어지는 껍질 조각 셋: 결을 따라 길게 쪼개진 나무 부스러기
for i9,(x9,y9,w9,h9,pl) in enumerate(((120,60,170,64,[(0,.52),(.10,.22),(.42,.06),(.80,.18),(1,.40),(.78,.66),(.52,.94),(.20,.82)]),(430,150,150,84,[(.04,.30),(.30,.02),(.62,.16),(.98,.10),(.90,.52),(1,.80),(.60,.98),(.34,.80),(.06,.92),(.16,.58)]),(700,250,190,44,[(0,.70),(.24,.30),(.56,.05),(1,.12),(.80,.50),(.46,.72),(.18,.98)]))):
    c9=T8['big'][y9:y9+h9,x9:x9+w9].astype(np.float32);m9=np.zeros((h9*4,w9*4),np.uint8);cv2.fillPoly(m9,[np.int32([(int(a*(w9*4-9)+4),int(b*(h9*4-9)+4)) for a,b in pl])],255);m9=cv2.GaussianBlur(cv2.resize(m9,(w9,h9),interpolation=cv2.INTER_AREA),(0,0),.6).astype(np.float32)/255
    yy=np.linspace(1.35,.72,h9)[:,None,None];at.put(f'chip{i9}',c9*yy*.92,m9);CH9.append((f'chip{i9}',w9,h9))
at.pack();LUT9=np.clip(255*(np.arange(256)/255.)**.93*.58,0,255).astype(np.uint8);at.im=np.concatenate([LUT9[at.im[...,:3]],at.im[...,3:]],2) if at.im.shape[2]>3 else LUT9[at.im];H9=int(math.ceil((at.used+2)/64)*64);at.im=at.im[:H9];at.H=H9;print('그림판',at.W,at.H)
LIFT={'M','U','T','D','A1','C1'}   # 치켜들어 배를 보이는 가닥: 배 쪽도 결이 읽히게 덜 어둡게
def top_light(ph,ty,up=0.):
    """둥근 명암: ph 꼭대기에서 잰 각(0~π), 원화처럼 등은 밝고 배는 어둡다"""
    a=np.interp(ph/np.pi,[0,.16,.40,.66,.86,1],[1.10,1.15,.98,.70,.47,.40]);b=np.interp(ph/np.pi,[0,.16,.40,.62,.80,1],[1.16,1.22,1.0,.84,.92,1.04]);return a*(1-up)+b*up
# ================= 관 =================
M=Mesh();noise=lambda s,ph:.5*math.sin(s*7.3+ph)+.3*math.sin(s*16.1+ph*2.1)+.2*math.sin(s*31.7+ph*.7)
def frames(C,s=None):
    if s is not None and (np.diff(s)==0).any():
        k=np.r_[True,np.diff(s)>0];T_,U_=frames(C[k]);ix=np.cumsum(k)-1;return T_[ix],U_[ix]
    T=nz(np.gradient(C,axis=0));up=np.array([0,1.,0]);u=nz(up-T[0]*(up@T[0]));U=[u]
    for i in range(1,len(C)):
        v=T[i];p=nz(U[-1]-v*(U[-1]@v));w=up-v*(up@v);l=np.linalg.norm(w)   # 밝은 등이 늘 하늘을 보게 천천히 되돌린다
        if l>.05:w=w/l;p=nz(p*(1-.22*l)+w*.22*l)
        U.append(p)
    return T,np.array(U)
# 한 줄기 = 뒷가닥 끝 → 혹 → 앞가닥 끝까지 이어진 관 하나(이음매가 없다). 혹을 지나는 토막은 덩이 뼈가 잡는다
STRAND=[('Mb','M','big'),('A1b','A1',0),('A2b','A2',1),('C1b','C1',2),('C2b','C2',3),('Ub','U',4),('Tb','T',5),('I','D',1),('H','E',0),(None,'G',3)]
def spine(b,f):
    """이어진 가운데 줄·굵기·뼈 토막"""
    F_=S[f];n=int(F_['L']/.012);sf=np.linspace(0,F_['L'],n);Cf=np.stack([np.interp(sf,F_['s'],F_['C'][:,i]) for i in range(3)],1);Rf=cat(F_['R'],np.interp(sf,F_['s'],F_['t']));seg=[(CH[f][i],F_['sj'][i],F_['sj'][i+1]) for i in range(len(CH[f]))]
    if b is None:return Cf,Rf,seg,0.
    B_=S[b];n=int(B_['L']/.012);sb=np.linspace(0,B_['L'],n);Cb=np.stack([np.interp(sb,B_['s'],B_['C'][:,i]) for i in range(3)],1)[::-1];Rb=cat(B_['R'],np.interp(sb,B_['s'],B_['t']))[::-1]
    g=np.linalg.norm(Cf[0]-Cb[-1]);k=max(2,int(g/.012));u=np.linspace(0,1,k+2)[1:-1,None];mid=Cb[-1]*(1-u)+Cf[0]*u;rm=Rb[-1]*(1-u[:,0])+Rf[0]*u[:,0];C=np.vstack([Cb,mid,Cf]);r=np.r_[Rb,rm,Rf];lb=B_['L']
    i0,i1=len(Cb),len(Cb)+k;w=np.zeros(len(C));w[max(0,i0-22):i1+22]=1;w=gaussian_filter(w,8)[:,None]   # 혹에서 두 가닥이 만나는 자리는 매끈하게
    C=C*(1-w)+np.stack([gaussian_filter(C[:,i],9,mode='nearest') for i in range(3)],1)*w
    sg=[(CH[b][i],lb-B_['sj'][i+1],lb-B_['sj'][i]) for i in range(len(CH[b]))][::-1]+[('*',lb,lb+g)]+[(q,x+lb+g,y+lb+g) for q,x,y in seg];return C,r,sg,lb
def tube(b,f,tex):
    C,Rr0,seg,lb=spine(b,f);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];L=s[-1];seg=[(q,x*L/seg[-1][2],y*L/seg[-1][2]) for q,x,y in seg];pf=S[f]['par'];pb=S[b]['par'] if b else pf;mid={'core':1.} if pf=='core' else {pf:.5,pb:.5};fr=lambda q:mid if q=='*' else {q:1.}
    ph=rs.rand()*6.28;w0=Rr0.max();ds=.036;nr=int(L/ds);sr=np.linspace(0,1,nr)*L;big=tex=='big';fs=np.linspace(0,L,800);rf=np.maximum(np.interp(fs,s,Rr0),.004);cu=np.r_[0,np.cumsum(np.clip((.150 if big else .082)/rf,.92,2.3)[:-1]*np.diff(fs))]/2.05+rs.rand()   # 껍질 무늬 자리(한 바퀴 = 2.05 m)
    cut=np.interp(np.arange(math.ceil(cu[0]),math.floor(cu[-1])+1),cu,fs) if cu[-1]>math.ceil(cu[0]) else np.zeros(0);sr=np.sort(np.r_[sr[[all(abs(v-c)>.012 for c in cut) for v in sr]],cut,cut]);nr=len(sr);DUP={r for r in range(nr-1) if sr[r+1]==sr[r]};tu=np.interp(sr,fs,cu);tu=np.array([v-math.floor(v+1e-9) for v in tu]);tu[list(DUP)]=1.
    P0=np.stack([np.interp(sr,s,C[:,i]) for i in range(3)],1);Rr=np.maximum(np.interp(sr,s,Rr0),.004);T,U=frames(P0,sr);X=np.cross(U,T);tw=S[f]['tw']
    nu=16 if w0>.14 else 13 if w0>.085 else 11;th=np.linspace(0,2*np.pi,nu+1);kn=[(rs.rand()*.80*L+.10*L,rs.rand()*6.28,.10+.13*rs.rand()) for _ in range(int(L/.30))]
    P=[];UV=[];W=[];SH=[];tx=tex if isinstance(tex,str) else f't{tex}';ks_=np.array([y for _,_,y in seg])
    for r in range(nr):
        a=th;rad=Rr[r]*(1+.05*noise(sr[r],ph)+.080*np.cos(3*(a-tw*sr[r]*4)+ph)+.036*np.cos(5*(a+tw*sr[r]*2.4)+ph*2))
        for ks,ka,kh in kn:rad=rad*(1+kh*np.exp(-((sr[r]-ks)/(.55*w0+.03))**2)*np.clip(np.cos(a-ka),0,1)**2)
        rad[-1]=rad[0];P.append(P0[r]+np.outer(np.cos(a)*rad,U[r])+np.outer(np.sin(a)*rad,X[r]));SH.append(top_light(np.minimum(th,2*np.pi-th),T[r][1],(np.clip((sr[r]-lb-.05)/.30,0,1) if f in LIFT else 0.))*(1+.5*(rad/Rr[r]-1)*3))
        for c in range(nu+1):UV.append(at.uv(tx,min(.9985,max(.0015,tu[r])),min(.998,max(.002,th[c]/(2*np.pi)))))
        j=min(int(np.searchsorted(ks_,sr[r],side='right')),len(seg)-1);q,x0,x1=seg[j];l=x1-x0;w={k:v for k,v in fr(q).items()}
        def mix(o,k):   # 이웃 뼈와 경계에서 반반이 되게
            for kk in list(w):w[kk]*=1-k
            for kk,v in fr(o).items():w[kk]=w.get(kk,0)+v*k
        if j and sr[r]-x0<min(l,seg[j-1][2]-seg[j-1][1])*.5:h=min(l,seg[j-1][2]-seg[j-1][1])*.5;mix(seg[j-1][0],.5*(1-(sr[r]-x0)/h))
        elif j+1<len(seg) and x1-sr[r]<min(l,seg[j+1][2]-seg[j+1][1])*.5:h=min(l,seg[j+1][2]-seg[j+1][1])*.5;mix(seg[j+1][0],.5*(1-(x1-sr[r])/h))
        W+=[w]*(nu+1)
    P=np.vstack(P);UV=np.array(UV);F=quads(nr,nu+1);F=F[[int(f.min())//(nu+1) not in DUP for f in F]];N=normals(P,F)
    for r in DUP:i,j=r*(nu+1),(r+1)*(nu+1);m=nz(N[i:i+nu+1]+N[j:j+nu+1]);N[i:i+nu+1]=N[j:j+nu+1]=m
    for r in range(nr):i,j=r*(nu+1),r*(nu+1)+nu;m=nz(N[i]+N[j]);N[i]=N[j]=m
    if (N*(P-np.repeat(P0,nu+1,0))).sum()<0:F=F[:,[0,2,1]];N=-N
    SH=np.concatenate(SH);OPEN.append((M.n,len(P),np.repeat(np.clip((sr-lb-.05)/.30,0,1) if f in LIFT else np.zeros(nr),nu+1)));M.add(P,F,UV,W,N,tint=np.repeat(SH[:,None],3,1),tag=f);TUBE.append((P0,Rr,sr));RING[f]=dict(P=P0,T=T,U=U,X=X,R=Rr,s=sr,lb=lb*1.0,L=L,W=[W[r*(nu+1)] for r in range(nr)],tx=tx)
    for e,d,tp in ((0,-T[0],P0[0]-T[0]*Rr[0]*1.6),((nr-1)*(nu+1),T[-1],P0[-1]+T[-1]*Rr[-1]*1.6)):
        if e==0 and b is None:continue
        Q=np.vstack([P[e:e+nu+1],tp]);f_=np.array([(nu+1,c,c+1) for c in range(nu)]);nn=normals(Q,f_)
        if nn[-1]@d<0:f_=f_[:,[0,2,1]];nn=-nn
        M.add(Q,f_,np.vstack([UV[e:e+nu+1],UV[e:e+1]]),W[e:e+nu+1]+[W[e]],nz(nn+d*.4),tint=np.repeat(np.r_[SH[e:e+nu+1],SH[e:e+nu+1].mean()][:,None],3,1),tag=f+'cap')
TUBE=[];OPEN=[];RING={};TWR=[]
for b,f,tx in STRAND:tube(b,f,tx)
def twig(f,u,az,out,L,curl=0.,r0=.62,back=False):
    """가닥 f 의 자리 u(앞가닥 0~1, back 이면 뒷가닥 0~1)에서 갈라져 나온 잔뿌리. az: 가닥 둘레 각(0 위, 90 왼쪽), out: 벌어진 각, curl: 끝이 제 가닥 쪽(+)이나 바깥(-)으로 굽는 각"""
    q=RING[f];s0=q['lb']*(1-u) if back else q['lb']+(q['L']-q['lb'])*u;i=int(np.argmin(abs(q['s']-s0)));T=q['T'][i]*(-1 if back else 1);a=math.radians(az);n=nz(q['U'][i]*math.cos(a)+q['X'][i]*math.sin(a));r=q['R'][i];k=9;C=[q['P'][i]+T*0.];th=math.radians(out)
    for j in range(k-1):v=(j+1)/(k-1);g=th*(1-.35*v)-math.radians(curl)*v;C.append(C[-1]+(T*math.cos(g)+n*math.sin(g)+np.array([0,-.10*v,0]))*L/(k-1))
    C=np.array(C);w=np.array([0,1,1,1,1,1,1,1,1.])[:,None];C=C+w*rs.normal(0,L*.018,C.shape);R_=r*r0*np.array([1.,.96,.86,.74,.62,.49,.35,.20,.06]);t=np.linspace(0,k-1,16);C=cat(C,t);R_=np.maximum(cat(R_,t),.0035);T_,U_=frames(C);X_=np.cross(U_,T_);nu=7;th_=np.linspace(0,2*np.pi,nu+1);P=[];UV=[];SH=[];v0=rs.rand()*.55
    for j in range(16):
        rad=R_[j]*(1+.10*np.cos(2*th_+j*.5));P.append(C[j]+np.outer(np.cos(th_)*rad,U_[j])+np.outer(np.sin(th_)*rad,X_[j]));SH.append(top_light(np.minimum(th_,2*np.pi-th_),0,.35))
        for c in range(nu+1):UV.append(at.uv(q['tx'] if q['tx']!='big' else 't1',min(.995,v0+.40*j/15),.03+.45*th_[c]/(2*np.pi)))
    P=np.vstack(P);F=quads(16,nu+1);N=normals(P,F)
    for j in range(16):x=j*(nu+1);m=nz(N[x]+N[x+nu]);N[x]=N[x+nu]=m
    if (N*(P-np.repeat(C,nu+1,0))).sum()<0:F=F[:,[0,2,1]];N=-N
    TWR.append((f,u,az,back,M.n,M.n+len(P)));M.add(P,F,np.array(UV),[q['W'][i]]*len(P),N,tint=np.repeat(np.concatenate(SH)[:,None],3,1),tag='tw');TUBE.append((C,R_,None))
# 원화처럼 끝으로 갈수록 갈라진다: 굵은 줄기는 넷, 나머지는 하나나 둘
for a9 in (('M',.40,70,34,.52,-14),('M',.58,-80,36,.50,10),('M',.72,20,34,.46,-20),('M',.80,-60,30,.36,-6),('M',.88,95,34,.26,-14),('U',.50,75,36,.44,-10),('U',.70,-40,34,.34,8),('U',.84,60,34,.22,-10),('T',.52,-75,36,.40,-12),('T',.74,30,36,.28,-10),('D',.50,-85,36,.42,-10),('D',.70,60,34,.34,6),('D',.84,-40,34,.22,-12),('A1',.62,85,38,.34,-10),('A1',.80,-60,36,.22,-8),('C1',.55,-85,38,.36,-10),('C1',.76,50,36,.26,-8),('E',.60,70,36,.26,-8),('G',.62,-80,36,.22,-8),('A2',.62,80,38,.24,-8),('C2',.62,-80,38,.24,-8)):twig(*a9)
for f9,u9,az9,o9,l9 in (('M',.62,80,36,.34),('M',.78,-70,34,.24),('U',.60,70,36,.28),('T',.58,-60,36,.26),('A1',.62,80,38,.24),('C1',.62,-80,38,.24)):twig(f9,u9,az9,o9,l9,-8,.6,True)
# 혹 속: 가닥 사이로 건너편이 비치지 않게 어두운 속나무
def blob(c,r,par,tag,nu=14,nv=9):
    c=np.array(c);P=[];UV=[]
    for i in range(nv):
        v=i/(nv-1)*np.pi
        for j in range(nu+1):
            u=j/nu*2*np.pi;k=1+.07*math.sin(3*u+4*v+c[2]*9);P.append(c+np.array([r[0]*math.sin(v)*math.cos(u)*k,r[1]*math.cos(v)*k,r[2]*math.sin(v)*math.sin(u)*k]));UV.append(at.uv('t0',(.1+.8*j/nu),.05+.9*i/(nv-1)))
    P=np.array(P);F=quads(nv,nu+1);N=nz((P-c)/np.array(r)**2)
    a,b,d=P[F[:,0]],P[F[:,1]],P[F[:,2]];
    if (np.cross(b-a,d-a)*N[F[:,0]]).sum()<0:F=F[:,[0,2,1]]
    M.add(P,F,np.array(UV),[par]*len(P),N,tint=(.30,.28,.29),tag=tag)
blob((0,.58,-.12),(.33,.30,.40),{'core':.6,'coreF':.4},'in1');blob((0,.58,-.50),(.29,.30,.34),{'core':.5,'coreB':.5},'in2')
# ================= 그늘: 부피 격자에 몸을 채우고 겉에서 바깥으로 얼마나 트였나 =================
def ao(P,N,F,h=.022):
    lo=P.min(0)-.5;dim=np.ceil((P.max(0)+.5-lo)/h).astype(int);V=np.zeros(dim,np.float32)
    A=P[F];k=6;b=np.array([(i,j,k-i-j) for i in range(k+1) for j in range(k+1-i)])/k;pts=np.einsum('kb,fbc->fkc',b,A).reshape(-1,3)
    for c,rr,_ in TUBE:   # 속을 채운 관
        g=rs.normal(size=(len(c),40,3));g=nz(g)*(rs.rand(len(c),40,1)**.34);pts=np.vstack([pts,(c[:,None]+g*rr[:,None,None]*.95).reshape(-1,3)])
    ix=((pts-lo)/h).astype(int);V[tuple(ix.T)]=1.
    from scipy.ndimage import map_coordinates as mc
    out=np.zeros(len(P))
    for sg,d,w in ((1.3,.055,.30),(2.6,.11,.34),(5.2,.21,.24),(9.,.36,.12)):
        G=gaussian_filter(V,sg);x=((P+N*d+np.array([0,.30*d,0])-lo)/h).T;v=mc(G,x,order=1,mode='constant');ref=.5*math.erf(1);out+=w*np.clip(v/ .34,0,1.2)
    return np.clip(1-out,0,1)
P9,N9,UV9,TI9,W9,F9=M.arrays();q=ao(P9,N9,F9);gr=np.clip(.62+P9[:,1]/.42*.38,.62,1.);k=np.clip(.30+.86*q**.85,0,1.06)*gr;
for o9,n9,w9 in OPEN:k[o9:o9+n9]=np.maximum(k[o9:o9+n9],w9*.92)   # 치켜드는 가닥은 눌린 그늘을 덜 굽는다
print('그늘',np.percentile(q,[5,25,50,75,95]).round(2))
o=0
for ti in M.TI:n=len(ti);ti[:,:3]=np.clip(ti[:,:3]*.72*k[o:o+n,None]*np.array([1.03,1.,.95]),0,1);o+=n
print('꼭짓점',M.n,'면',len(F9),'뼈',len(R.order),round(time.time()-t0,1),'초')
if __name__=='__main__':
    import root_mo as MO
    clips,meta,X=MO.build(R,S,CH);r4=lambda a:[round(float(x),4) for x in a];X['paint']=dict(rim=.14,spec=.12);X['feathers']=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(w/h,3),round(k_,3)] for (n,w,h),k_ in zip(CH9,(.20,.26,.15))];X['shed']=dict(atk1=[[.865,4,['M6','M8','U6'],1,.9]],atk2=[[.87,3,['M7','U6','D6'],1,.8]],cast=[[.985,7,['M9','U7','T6','D7','A17','C17'],0,1.4]],death=[[.97,6,['M5','A15','C15','coreB'],0,1.0]]);b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save('/tmp/s84/atlas.png',compress_level=1);json.dump(M.tag,open('/tmp/s84/tags.json','w'))
    print(glb('/tmp/s84/out/root.glb',R,M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
