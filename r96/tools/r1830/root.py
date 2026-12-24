"""대수문장 01 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 당김, 3 SA 찌름, 4 F, 5 FA, 6 B, 7 BA, 8 낙엽 더미, 9 옆 머리(콘셉트), 10 앞 머리, 11 뒤 머리, 12 옆 창, 13 뒤 창, 14 앞 창(짧게 보이는 제 창), 15 앞 창(온 길이)"""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
from scipy.ndimage import distance_transform_edt as edt
import pcs as PCS,props as PR,pickle,os,io,time,json
from joints import V as JV,SEG
SEG['c3']=3
for j_ in JV.values():j_['c3']=j_['c2']
SEG.pop('c2')      # 잎 끝에 매달린 짧은 구슬은 잎 마디에 붙여 함께 흔든다(사슬 끝에 사슬을 달면 겹으로 꺾인다)
C2=dict(S='k32',SR='k22',SA='k31',F='k22',FA='k32')
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
def bridge(n,far,w):
    """원화에서 끊긴 잔가지·사슬을 가장 가까운 두 끝 사이로 이어 준다. 너무 먼 부스러기는 지운다"""
    from scipy import ndimage as ni
    p=D[n];im=p['im']=p['im'].copy()
    for _ in range(6):
        L,k=ni.label(im[...,3]>120,np.ones((3,3)))
        if k<2:return
        z=np.bincount(L.ravel())[1:];o=np.argsort(-z);d,ix=ni.distance_transform_edt(L!=o[0]+1,return_indices=True);B=[(d[L==i+1].min(),i+1) for i in o[1:] if z[i]>=12]
        if not B:return
        g,i=min(B);yy,xx=np.where(L==i);j=d[yy,xx].argmin();y1,x1=yy[j],xx[j];y0,x0=ix[:,y1,x1]
        if g>far:im[L==i,3]=0;continue
        up=1 if y1>y0 else -1;m=int(max(abs(y1-y0),abs(x1-x0)))
        for t in range(m+1):
            f=t/max(m,1);cy,cx=y0+(y1-y0)*f,x0+(x1-x0)*f
            for dy in range(-w,w+1):
                for dx in range(-w,w+1):
                    r=math.hypot(dx,dy);Y,X=int(round(cy+dy)),int(round(cx+dx))
                    if r>w/2+.3 or not(0<=Y<im.shape[0] and 0<=X<im.shape[1]) or im[Y,X,3]>200:continue
                    s=int(np.clip(y0-up*t%8,0,im.shape[0]-1));row=np.where(im[s,:,3]>200)[0];row=row[np.abs(row-x0)<=w+4] if len(row) else row
                    c=im[s,int(np.clip(round(row.mean()+dx),0,im.shape[1]-1)),:3] if len(row) else (1-f)*im[y0,x0,:3]+f*im[y1,x1,:3]
                    im[Y,X,:3]=c;im[Y,X,3]=255
        print('이음',n,'틈',round(float(g),1),'넓이',int(z[i-1]))
for n_ in list(D):
    if n_[:3] in('c0_','c1_','c2_'):bridge(n_,30,5)
    elif n_[:3] in('aL_','aR_'):bridge(n_,14,4)
def shade(n,v,b):
    """겉옷에 덮인 팔 윗머리를 그늘지게: 맞아서 겉옷이 들려도 잘린 자리로 보이지 않는다"""
    p=D[n];im=p['im']=p['im'].copy();a,c=np.array(JV[v][b],float);h,w=im.shape[:2];y,x=np.mgrid[0:h,0:w];d=c-a;s=((x+p['x0']-a[0])*d[0]+(y+p['y0']-a[1])*d[1])/(d@d);u=np.clip((s+.12)/.46,0,1);u=u*u*(3-2*u);im[...,:3]=(im[...,:3]*(.34+.66*u)[...,None]).astype(im.dtype)
for v_ in('F','FA','B','BA'):
    for b_ in('armL','armR'):
        if f'{b_}_{v_}' in D:shade(f'{b_}_{v_}',v_,b_)
class Thin(Card):
    KZ=.34      # 볼록함은 빛에만 다 쓰고 두께는 눌러 층의 앞뒤가 분명하게
    def plate(s,n,v,slot,z,W,**k):
        i=len(s.M.P);q=s.D[n];super().plate(n,v,slot,z,W,**k)
        if len(s.M.P)==i:return
        P3=s.M.P[-1];w=s.M.W[-len(P3):];h=P3[:,2]-z;d=h*(1-s.KZ);m={b:s.mat(v,b) for b in {x for y in w for x in y}};L=np.array([0.,math.tan(EL)])
        for i,x in enumerate(w):
            A=np.zeros((2,2))
            for b,k_ in x.items():A+=k_*R2(m[b][0])
            P3[i,:2]-=np.linalg.solve(A,L*d[i])
        P3[:,2]-=d
class Pack(Atlas):
    """빈틈을 줄여 담는 꾸러미: 가장 낮은 자리부터 채운다"""
    def pack(s):
        p=s.pad;sky=[(0,0,s.W)];s.im=np.zeros((s.H,s.W,4),np.uint8);s.used=0
        for n,c,a,lo in sorted(s.items,key=lambda i:(-i[1].shape[0],-i[1].shape[1])):
            h,w=a.shape;w2,h2=w+2*p,h+2*p;best=None
            for i,(x,y,l) in enumerate(sky):
                if x+w2>s.W:continue
                k=i;top=0;r=w2
                while r>0:top=max(top,sky[k][1]);r-=sky[k][2] if k>i else l;k+=1
                if best is None or (top+h2,x)<best[:2]:best=(top+h2,x,top)
            _,x,y=best;assert y+h2<=s.H,(n,y,h)
            if (a<lo).any() and (a>=lo).any():j=edt(a<lo,return_distances=False,return_indices=True);c=c[j[0],j[1]]
            t=np.pad(np.dstack([c,a]),((p,p),(p,p),(0,0)),mode='edge')
            if (a<250).any():t[-p:,:,3]=0
            s.im[y:y+h2,x:x+w2]=t;s.box[n]=(x+p,y+p,w,h);s.used=max(s.used,y+h2);new=[]
            for X,Y,l in sky:
                if X+l<=x or X>=x+w2:new.append((X,Y,l));continue
                if X<x:new.append((X,Y,x-X))
                if X+l>x+w2:new.append((x+w2,Y,X+l-x-w2))
            new.append((x,y+h2,w2));new.sort();sky=[]
            for q in new:
                if sky and sky[-1][1]==q[1]:sky[-1]=(sky[-1][0],q[1],sky[-1][2]+q[2])
                else:sky.append(q)
        return s
class Fr:
    """조각 칸 → 카드 평면(m): 기준 칸 ctr 을 자리 o 에, 각도 a, 좌우 뒤집기"""
    def __init__(s,ctr,ppm,o,a=0.,flip=1,ky=1.):s.PX=ppm;s.c=np.array(ctr,float);s.o=np.array(o,float);s.r=R2(a);s.k=np.array([flip,-ky],float)/ppm
    def __call__(s,p):return s.o+((np.asarray(p,float)-s.c)*s.k)@s.r.T
CE=math.cos(EL);VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];HK=.95;BK=1.08
VW['H']=View(300/HK,533-5/HK,322+603/HK);VW['BH']=View(300/BK,516+5/BK,290+613/BK)      # 콘셉트 머리를 옆모습 목에, BA 의 머리를 뒷모습 목에
at=Pack(2048,2560,3);C=Thin(VW,at);B=C.bone;R=C.R;C.pt['H']=C.pt['S'];C.pt['BH']=C.pt['B']
SLOT=dict(S=1,SR=2,SA=3,F=4,FA=5,B=6,BA=7);LEAF=['b0','b1','k0','k1','k2','k3','k4','k5'];NR=10
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',eye='head',core='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',wpn='chest')
def body(j):
    o=dict(hips=(j['hip'],j['waist']),chest=(j['waist'],j['neck']),head=(j['neck'],j['top']))
    for n in PAR:
        if n not in o:o[n]=j[n]
    a=np.array(j['hip'],float);d=a-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(a),tuple(a+d*50*j['PX']/400));return o
for n,p in PAR.items():B(n,*body(J)[n],p)
B('sk',*body(J)['sk'],'hips')
CP=dict(m0='chest',m1='chest',b0='chest',b1='chest',w0='hips',w1='hips')
for n,s in SEG.items():C.chain(n,J[n],CP.get(n,'sk'),seg=s)
W0=R.J['wpn'][:2].copy();AX=nz(R.T['wpn'][:2]-W0);PM=PR.PPM;LT=(480-61)/PM;LD=(480-265.5)/PM;LB=(968-480)/PM;TH0=math.atan2(AX[1],AX[0])      # 손에서 창끝·시계판·밑끝까지
def onw(n,s,l=.1):
    p=W0+AX*s;R.add(n,np.r_[p,0.],np.r_[p+AX*l,0.],'wpn');C.pt['S'][n]=(p,p+AX*l)
onw('tip',LT);onw('butt',-LB)
DE=lambda g:np.array([0.,(dict(S=.170,B=-.070,F=.166)[g]+.012)*math.tan(EL)])      # 시계판 뼈는 앞으로 나온 만큼 올려 둔 판의 한가운데에: 그래야 제자리에서 돈다
_p=W0+AX*LD+DE('S');R.add('dial',np.r_[_p,0.],np.r_[_p+AX*.1,0.],'wpn');C.pt['S']['dial']=(_p,_p+AX*.1)
R.add('pile',np.zeros(3),np.array([0,.2,0.]),'root');C.pt['S']['pile']=(np.zeros(2),np.array([0,.2]));R.add('pileT',np.array([0,.6,0.]),np.array([0,.7,0.]),'pile');C.pt['S']['pileT']=(np.array([0,.6]),np.array([0,.7]))
def snap(N,P,far=30.):
    """고리를 가장 가까운 가지 속(가장자리에서 2칸 안)에 매단다: 금실이 허공에서 끝나지 않게"""
    A=[]
    for n in N:p=D[n];m=edt(np.pad(p['im'][...,3]>190,1))[1:-1,1:-1]>=2.;y,x=np.where(m);A.append(np.c_[x+p['x0'],y+p['y0']])
    A=np.vstack(A).astype(float);o=[]
    for x,y in P:
        c=np.hypot((A[:,0]-x)*1.15,A[:,1]-y)+.5*np.maximum(0,A[:,1]-y)
        for q in o:c+=60*np.maximum(0,1-np.hypot(A[:,0]-q[0],A[:,1]-q[1])/far)
        o.append(tuple(A[c.argmin()]))
    return o
RZ=dict(S=.108,F=.108,B=.092);DER=lambda g:np.array([0.,(RZ[g]+.004)*math.tan(EL)]);DEB=lambda g:np.array([0.,dict(S=.158,B=-.082,F=.154)[g]*math.tan(EL)])      # 고리·술의 뼈도 앞으로 나온 만큼 올려 판의 매단 자리에 둔다: 흔들려도 매단 데서 떨어지지 않는다
RL=(150)/PM;SIDE=np.array([-AX[1],AX[0]]);RB0=W0+AX*((480-292)/PM)+SIDE*(36/PM)+DEB('S');pr='wpn';C.pc['rib']=[]      # 붉은 술: 날 반대쪽 테에 매달린다
for i in range(3):a,b=RB0-np.array([0,RL*i/3]),RB0-np.array([0,RL*(i+1)/3]);R.add(f'rib{i}',np.r_[a,0.],np.r_[b,0.],pr);C.pt['S'][f'rib{i}']=(a,b);pr=f'rib{i}';C.pc['rib'].append(pr)
HKS={'S':[(x,y-22) for x,y in PR.SG.RG[:NR]],'F':[(x,y-17) for x,y in [(552,148),(449,198),(420,256),(454,298),(411,321),(651,169),(707,206),(747,252),(679,301),(729,326)]],'B':[(x,y-17) for x,y in [(503,175),(423,210),(377,265),(417,289),(541,195),(600,215),(645,255),(600,287)]]};HK0=HKS;HKS=dict(S=snap(['aL_H','aR_H'],HKS['S']),F=snap(['aL_F','aR_F'],HKS['F']),B=snap(['hd_BH'],HKS['B']));print('고리 매단 자리',{g:max(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(HK0[g],HKS[g])) for g in HKS});RS_=dict(S=1.10,F=.88,B=.92);RV=dict(S='H',F='F',B='BH')
for i in range(NR):h=VW['H'](HKS['S'][i])+DER('S');q=h-np.array([0,.16]);R.add(f'r{i}',np.r_[h,0.],np.r_[q,0.],'head');C.pt['S'][f'r{i}']=(h,q);C.pc[f'r{i}']=[f'r{i}']
def rigid(v,n,par):
    """원화 v 에서도 부모에 그대로 붙어 있는 뼈"""
    a,o=C.mat(v,par);f=lambda p:o+R2(a)@(p-R.J[par][:2]);C.pt[v][n]=(f(R.J[n][:2]),f(R.T[n][:2]))
def hang(v,N,par,at_=None):
    """부모에 매달려 늘 아래로 드리운 사슬"""
    a,o=C.mat(v,par);p=(o+R2(a)@(R.J[N[0]][:2]-R.J[par][:2])) if at_ is None else np.array(at_,float)
    for n in N:q=p-np.array([0,np.linalg.norm(R.T[n]-R.J[n])]);C.pt[v][n]=(p,q);p=q
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));C.pt[v]['pile']=C.pt['S']['pile'];C.pt[v]['pileT']=C.pt['S']['pileT'];o=body(j)
    for n in SEG:o[n]=j[n]
    C.paint(v,**o)
    for n in('dial','tip','butt'):rigid(v,n,'wpn')
    e_=DE(v[0])-R2(C.mat(v,'wpn')[0])@DE('S');C.pt[v]['dial']=tuple(q+e_ for q in C.pt[v]['dial'])
    g=v[0]
    if g=='S':hang(v,C.pc['rib'],'wpn')
    else:      # 앞에서는 날이 왼쪽이라 술은 오른쪽
        a0,o0=C.mat(g,'wpn');q=o0+R2(a0)@(AX*((480-292)/PM)+(1 if g=='B' else -1)*SIDE*(36/PM))+DEB(g)
        if v!=g:a1,o1=C.mat(v,'wpn');q=o1+R2(a1-a0)@(q-o0)
        hang(v,C.pc['rib'],'wpn',q)
    for i in range(NR):
        n=[f'r{i}']
        if g=='S':hang(v,n,'head')
        elif i<len(HKS[g]):
            q=VW[RV[g]](HKS[g][i])+DER(g)
            if v in('FA','BA'):a0,o0=C.mat(g,'head');a1,o1=C.mat(v,'head');q=o1+R2(a1-a0)@(q-o0)
            hang(v,n,'head',q)
        else:hang(v,n,'head')
q=VW['FA']((266,882));C.pt['FA']['tip']=(q,q+np.array([-.01,-.1]));C.pt['S']['eye']=(VW['H']((552,290)),VW['H']((552,268)));R.J['eye'][:2],R.T['eye'][:2]=C.pt['S']['eye']
# ================= 그림 =================
SC=dict(S=.84,SR=.70,SA=.70,F=.80,FA=.64,B=.76,BA=.62,H=.90,W=.90,K=.70,BH=.86)
def scale(n):
    p,v=n.rsplit('_',1);return SC[v]*(.62 if p=='skB' else 1.12 if p in('hd','eye','core') else 1.)
def lift(im,g=.83,top=1.32,fog=.016):   # 게임의 어두운 방에서 잎 사이 그늘이 검은 덩어리로 뭉치지 않게, 밝은 테는 거의 그대로
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.02)/.06,0,1)*np.clip((.66-L)/.30,0,1);f=fog*np.clip(1-L/.20,0,1);o=im.copy();o[...,:3]=np.clip((c*k[...,None]+f[...,None]*np.array([1.18,.96,.84],np.float32))*255+.5,0,255).astype(im.dtype);return o
def strip(n,a,b,w,L=110,prof=None):
    """원화 a(뿌리)→b(끝) 를 세로로 편 잎 한 장: 떨어지는 잎"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.clip(c[...,3]/255*1.6-.3,0,1);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,*(prof or ([0,.08,.35,.7,1.],[.12,.62,.96,.62,.03])))*(1-.10*np.abs(np.sin(v*31.)));m=m*np.clip((r-u)*W_*.5+.5,0,1);return np.clip(c[...,:3]*1.12,0,255),m
FE=dict(fe0=(*strip('w0_S',(505,470),(400,560),26),.40),fe1=(*strip('w1_S',(530,520),(575,612),24),.36),fe2=(*strip('k2_S',(500,695),(540,800),24),.33),fe3=(*strip('w0_S',(500,535),(390,632),20),.30),fe4=(*strip('k4_S',(600,575),(690,650),18),.24),fe5=(*strip('m1_S',(500,350),(420,425),18),.20),fe6=(*strip('k1_S',(430,700),(360,780),16),.17),fe7=(*strip('w1_S',(530,520),(575,612),20),.14))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
def halo(L=168):
    """시계판 무늬로 만든 빛 고리 한 장: 시전에서 창 위에 떠 도는 빛"""
    q=D['dial_W']['im'];n=q.shape[0];y,x=(np.mgrid[0:L,0:L].astype(np.float32)+.5)/L*2-1;r=np.hypot(x,y);g=cv2.resize(q[...,:3].astype(np.float32),(L,L),interpolation=cv2.INTER_CUBIC)@np.array([.3,.59,.11],np.float32)/255;th=np.arctan2(x,-y);pet=np.clip(g*1.7-.35,0,1)*(r<.70)*np.clip((r-.10)/.1,0,1)
    ring=np.exp(-((r-.80)/.030)**2)+.55*np.exp(-((r-.92)/.018)**2);tk=np.exp(-((r-.86)/.05)**2)*(np.abs(((th/(2*np.pi)*16+.5)%1)-.5)<.07);a=np.clip(pet*.9+ring+tk*.9,0,1);c=np.stack([255*np.ones_like(a),34+74*a,4+30*a**2],-1);return np.clip(c,0,255),a*np.clip((1-r)/.05,0,1)
def slash(H_=420,W_=112,seed=7):
    """도끼날이 지나간 자리: 마른 큰 붓을 한 번 휘두른 자국. 날 끝 쪽(u=1)은 가늘고 또렷하고 안쪽은 옅으며, 꼬리(v=1)로 갈수록 붓털이 갈라진다. 빛깔은 이 그림의 황토·녹빛 잎"""
    rs=np.random.RandomState(seed);ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));v,u=np.mgrid[0:H_,0:W_]/np.array([H_-1.,W_-1.])[:,None,None]
    def hair(sg,k):z=cv2.GaussianBlur(rs.randn(1,W_*3).astype(np.float32),(0,0),sigmaX=sg,sigmaY=.01)[0];z=(z-z.mean())/z.std();x=np.arange(W_)[None]+W_+k*np.sin(v*2.3+.4)+k*.5*np.sin(v*5.1+1.2);return np.interp(x.ravel(),np.arange(W_*3),z).reshape(H_,W_)
    b=.5*hair(.8,3.)+.62*hair(1.7,3.)+.45*hair(4.2,3.);b=(b-b.mean())/b.std();e=ss(u,-.05,.62)*ss(1-u,.0,.05)*(.25+.75*ss(v,.0,.085));life=.48+.44*u**1.6+.17*hair(2.2,2.);dry=1-ss(v,life-.26,life+.10);gap=ss(b,-2.7+1.9*(1-u)+2.7*v,-1.3+1.7*(1-u)+2.4*v)
    f=np.clip(e*(.16+.84*gap)*(.06+.94*dry)*(.84+.16*np.clip(b,-1,1)),0,1);f=np.maximum(f,.92*ss(u,.86,.94)*ss(1-u,.0,.05)*(1-ss(v,.66,1.))*(.35+.65*ss(v,.0,.07)));f*=1-ss(v,.90,1.);m=np.where(f>.004,.12+.50*(.5-np.sin(np.arcsin(1-2*f)/3)),0.)
    k=np.clip(.46+.24*b+.34*(u-.5),0,1)[...,None];t=np.array([150,44,26.])*(1-k)+np.array([238,138,58.])*k;w=(np.maximum(.85*ss(u,.85,.955),.35*ss(b,.9,2.)*ss(u,.45,.8))*(1-.55*v))[...,None];t=t*(1-w)+np.array([255,228,176.])*w;return np.clip(t,0,255),np.clip(m,0,1)
SPR=halo();at.put('halo',SPR[0].astype(np.uint8),SPR[1],lo=6);SL_=slash();at.put('slash',SL_[0].astype(np.uint8),SL_[1],lo=60)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,**k):
    q=f'{n}_{v}'
    if q in D:C.plate(q,v,slot or SLOT[v],z,W,**{**dict(gs=24*VW[v].PX/400+2),**k})
def fr(n,v,slot,z,W,f,name=None,**k):
    """콘셉트에서 뜬 조각을 원화 v 의 자세에 맞춰 단다"""
    C.V['_']=f;C.pt['_']=C.pt[v];C.plate(n,'_',slot,z,W,name=name or n,**k)
# 깊이 순서(보는 쪽이 +)
ZS=dict(foreL=-.050,handL=-.044,armL=-.052,b0=-.020,b1=-.012,skB=0.,k5=.008,k3=.012,k1=.016,k0=.020,k2=.026,k4=.030,w1=.040,w0=.048,torso=.056,c0=.064,c1=.062,c2=.060,core=.100,armR=.080,m1=.092,m0=.104,foreR=.196,handR=.212)
ZSA=dict(ZS,k1=.034,k0=.028,k2=.022,k3=.018,k4=.014,b1=.044,b0=.036,armR=.086,armL=.066,handL=.072)
ZF=dict(b0=-.010,skB=0.,k1=.008,k5=.012,k3=.014,k2=.018,k4=.024,k0=.028,b1=.030,w1=.036,w0=.042,torso=.052,c0=.060,c1=.060,c2=.060,core=.126,armL=.074,foreL=.080,handL=.088,armR=.074,m1=.092,m0=.096,foreR=.150,handR=.196)
ZFA=dict(ZF,b0b=-.020,b1=-.016,k5=-.006)
ZB=dict(handR=-.040,foreR=-.030,handL=-.030,foreL=-.022,armL=-.012,skB=0.,k1=.008,k3=.010,k5=.014,k0=.018,k2=.024,b1=.012,b0=.034,k4=.030,w1=.038,w0=.044,torso=.036,c0=.060,c1=.060,c2=.064,armR=.020,m0=.086,m1=.086)
ZBA=dict(ZB,k3=.012,k1=.016,w1=.016,k0=.010,b1=.026,k5=.026,b0=.036,k4=.036,k2=.030,c2=.070)
# 고리는 매달린 가지 바로 앞에: 비스듬히 보아도 금실이 가지에서 떨어지지 않는다
ZH=dict(H=dict(aL=.086,aR=.082,nk=.076,hd=.124,eye=.150,r=.108),F=dict(aL=.090,aR=.088,hd=.112,eye=.141,r=.108),B=dict(hd=.074,r=.092));ZW=dict(S=.170,B=-.070,F=.166)
ZT={}
for v_,Z_ in dict(S=ZS,SR=ZS,SA=ZSA,F=ZF,FA=ZFA,B=ZB,BA=ZBA).items():
    g=v_[0];h_=ZH['H' if g=='S' else g];ZT[v_]=dict(hips=Z_['torso'],chest=Z_['torso'],head=h_['hd'],eye=h_.get('eye',h_['hd']),wpn=ZW[g],dial=ZW[g],tip=ZW[g],butt=ZW[g],**{a+h:Z_[a+h] for h in 'RL' for a in('arm','fore','hand')})
def suit(v,Z):
    P('skB',v,Z['skB'],['hips','chest','sk']+[C.pc[n][0] for n in LEAF if n[0]!='b'],rel=6,p=2.6,eps=16,gs=30*JV[v]['PX']/400+2,tint=.62)
    PL={}
    for n in LEAF+['w0','w1']:P(n,v,Z[n],[CP.get(n,'sk')]+C.pc[n],rel=3,p=3.4,eps=9,fz=.012);PL[n]=(C.M.P[-1],C.M.W[-len(C.M.P[-1]):])
    def tipw():
        """구슬이 매달린 잎 끝 꼭짓점의 뼈 무게를 그대로 쓴다: 잎이 말려도 구슬이 잎 끝을 따라간다"""
        if 'c2_'+v not in D:return {C2[v]:1.}
        q_=D['c2_'+v];y_,x_=np.where(q_['im'][...,3]>120);t_=VW[v]((x_[y_<y_.min()+4].mean()+q_['x0'],y_.min()+q_['y0']+2));X,Wt=PL[C2[v][:2]]
        def at(i):
            s=np.zeros(2)
            for b,k_ in Wt[i].items():a,o=C.mat(v,b);s=s+k_*(o+R2(a)@(X[i,:2]-R.J[b][:2]))
            return s
        A=np.array([at(i) for i in range(len(X))]);d=np.hypot(*(A-t_).T);i=int(d.argmin());print('구슬',v,'잎 끝까지',round(float(d[i]),3),{a:round(float(b),2) for a,b in Wt[i].items()});return dict(Wt[i])
    P('b0b',v,Z.get('b0b',0),['sk']+C.pc['b0'],rel=3,p=3.4,eps=9,fz=.012);P('torso',v,Z['torso'],['hips','chest'],rel=5,p=3,fz=.02)
    for n in('m0','m1'):P(n,v,Z[n],['chest']+C.pc[n],rel=4,p=3,eps=10,fz=.012)
    for n in('c0','c1','c2'):P(n,v,Z[n],tipw() if n=='c2' and v[0]!='B' else C.pc['c3' if n=='c2' else n],**({} if n=='c2' and v[0]!='B' else dict(rel=1,p=5,eps=4)),gs=11)
    for s in 'RL':
        for n in('arm','fore','hand'):
            if v=='S' and s=='L':continue      # 옆모습의 빈 팔은 창에 가려 반쪽이라 당김 원화의 것을 빌린다
            P(n+s,v,Z[n+s],{'foreL':1.} if v+n+s=='SRarmL' else ['armL','foreL'] if v+n+s=='SAarmL' else {n+s:1.},gs=13,fz=.01)
    if v=='FA':P('core',v,Z['core'],{'core':1.},gs=12)
    if v=='F':P('core',v,Z['core'],{'core':1.},gs=12)
for v,Z in dict(S=ZS,SR=ZS,SA=ZSA,F=ZF,FA=ZFA,B=ZB,BA=ZBA).items():suit(v,Z)
# 옆모습의 빈 팔은 당김 원화(SR)의 온전한 팔을 빌린다
sr=lambda n:(lambda a0,a1:Fr(JV['SR'][n][0],315.,C.pt['S'][n][0],a1-a0,ky=1/CE))(*(math.atan2(*(lambda d:(d[1],d[0]))(C.pt[v][n][1]-C.pt[v][n][0])) for v in('SR','S')))
fr('handL_SR','S',1,ZS['handL'],{'handL':1.},sr('handL'),name='handL_S2',gs=12)
# 빈 팔의 윗마디는 원화에 없다(몸통에 가림): 창 쥔 팔의 윗마디를 어둡게 빌려 몸통 뒤에 단다. 팔을 들면 어깨까지 이어져 보인다
an_=lambda v,n:math.atan2(*(lambda d:(d[1],d[0]))(C.pt[v][n][1]-C.pt[v][n][0]))
ln_=lambda v,n:float(np.linalg.norm(np.subtract(*C.pt[v][n])))
fr('foreR_S','S',1,ZS['foreL'],{'foreL':1.},Fr(JV['S']['foreR'][0],300.*ln_('S','foreR')/(ln_('S','foreL')*1.06),C.pt['S']['foreL'][0],an_('S','foreL')-an_('S','foreR'),ky=1/CE),name='foreL_S2',gs=12,tint=.74)      # 아랫마디도 팔꿈치에서 손목까지 온전히 이어 준다
for v in('S','SR'):fr('armR_S',v,SLOT[v],-.056,{'armL':1.},Fr(JV['S']['armR'][0],300.,C.pt[v]['armL'][0],an_(v,'armL')-an_('S','armR'),ky=1/CE),name=f'armL_{v}2',gs=12,tint=.72)
for v,k,c,a in(('S',.84,(576,338),0.),('SR',.80,(597,367),0.)):fr('core_H',v,SLOT[v],ZS['core'],{'core':1.},Fr((567,391),316/k,VW[v](c),a,ky=1/CE),name='core_'+v,gs=12)
# 머리 한 벌
P('aL','H',ZH['H']['aL'],{'head':1.},slot=9,gs=15);P('aR','H',ZH['H']['aR'],{'head':1.},slot=9,gs=15);P('nk','H',ZH['H']['nk'],['chest','head'],slot=9,gs=14);P('hd','H',ZH['H']['hd'],{'head':1.},slot=9,gs=15);P('eye','H',ZH['H']['eye'],{'eye':1.},slot=9,gs=10)
for n in('aL','aR','hd'):P(n,'F',ZH['F'][n],{'head':1.},slot=10,gs=16)
P('eye','F',ZH['F']['eye'],{'eye':1.},slot=10,gs=12);P('hd','BH',ZH['B']['hd'],{'head':1.},slot=11,gs=15)
for g,sl in(('S',9),('F',10),('B',11)):
    for i in range(len(HKS[g])):
        k='ABC'[i%3];fr(f'rg{k}_H',g,sl,ZH['H' if g=='S' else g]['r']+.002*(i%4),{f'r{i}':1.},Fr(D[f'rg{k}_H']['ctr'],PM/RS_[g],C.pt[g][f'r{i}'][0]-DER(g),0.,flip=1 if i%2 else -1,ky=1/CE),name=f'ring{i}_{g}',gs=13)
# 창: 옆·뒤는 날이 앞(오른쪽), 앞모습은 날이 왼쪽
def halberd(v,slot,z,flip):
    a,o=C.mat(v,'wpn');A=a+TH0-math.pi/2;f=Fr(PR.GRIP,PM,C.pt[v]['wpn'][0],A,flip)
    fr('rib_W',v,slot,z-.012,C.pc['rib'],Fr((292,290),PM,C.pt[v]['rib0'][0]-DEB(v),0.,flip),name=f'rib_{v}',gs=14,rel=1,p=4,eps=6)
    fr('wp_W',v,slot,z,{'wpn':1.},f,name=f'wp_{v}',gs=17);fr('dial_W',v,slot,z+.012,{'dial':1.},f,name=f'dial_{v}',gs=12)
halberd('S',12,ZW['S'],-1);halberd('B',13,ZW['B'],-1);halberd('F',15,ZW['F'],1);P('wpn','F',ZW['F'],{'wpn':1.},slot=14,gs=16);P('wpn','FA',ZW['F'],{'wpn':1.},gs=16)
fr('pile_K','S',8,.02,{'pile':1.},Fr(D['pile_K']['ctr'],300.,(0.,0.),0.,ky=1/CE),name='pile',gs=22)
_P,_W=C.M.P[-1],C.M.W      # 더미는 높이만큼 윗뼈를 따라 눌린다: 무너져 내린 잎이 높은 더미에서 납작하게 가라앉는다
for i_ in range(len(_P)):t_=float(np.clip(_P[i_,1]/.6,0,1.15));_W[len(_W)-len(_P)+i_]={'pile':1-min(t_,1.),'pileT':min(t_,1.)}
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9))
    for t,a,b in C.M.tag:
        for q,g in(('eye',1.),('core',1.),('dial',.34),('ring',.10)):
            if t.startswith(q):GW[a:b]=g
    C.M.GLOW=GW;json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    ta=dict(w=6.6,c=6.0,g=0,wind=.34,gm=.25,max=42,up=.50,taper=.92,fl=.015);bk=dict(w=6.0,c=5.4,g=0,wind=.42,gm=.28,max=22,up=.30,taper=.93,fl=.015);mn=dict(w=9.4,c=7.4,g=0,wind=.26,gm=.18,max=16,up=.25,taper=.95,floor=False);wt=dict(w=8.0,c=6.6,g=0,wind=.28,gm=.2,max=22,up=.35,taper=.94,floor=False)
    cn=dict(w=7.6,c=3.2,g=0,wind=.30,gm=.5,max=60,up=.9,taper=.97,fl=.015);rg=dict(w=6.8,c=2.6,g=0,wind=.42,gm=.6,max=85,up=1.,taper=1.,fl=.03);rb=dict(w=5.6,c=4.4,g=0,wind=.6,gm=.4,max=80,up=1.,taper=.94,floor=False)
    Q_=[*[(n,ta) for n in('k0','k1','k2','k3','k4','k5')],('b0',bk),('b1',bk),('m0',mn),('m1',mn),('w0',wt),('w1',wt),*[(n,cn) for n in('c0','c1','c3')],*[(f'r{i}',{**rg,'w':6.8*(1+.05*((i*3)%5-2))}) for i in range(NR)],('rib',rb)]
    CH=[dict(b=C.pc[n],**q) for n,q in Q_];NCH=[n for n,_ in Q_];RS={v:C.rests(v,CH) for v in MO.VIEWS}
    for v in('SR','SA','FA','BA'):   # 원화가 바뀌는 순간 잎은 그 원화의 모양에서 새로 흐른다(이음은 bend 가 맡는다)
        for i,q in RS[v].items():
            if NCH[i][0] in 'kbmwc':q['n']=1
    K=MO.HalKin(C,JV,ZT,dict(LT=LT,LD=LD,LB=LB));clips,meta=MO.all_clips(K,RS,NCH);print('동작',len(clips),round(time.time()-t0,1),'초')
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.35,max=1.35,min=.45,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.20,13,.32),('head',-.40,14,.22))},
        card=dict(rest=RS,keep='^hips',aim=.28,wind=dict(idle=.75,walk=1.5,death=.15,burst=2.4),grow=MO.GROW),paint=dict(puppet=1,card=1),hover=dict(r=.42,a=.36,y=1.25),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    u9=lambda t:[*r4(AX*t),.155];uv=r4([*at.uv('slash',0.,0.),*at.uv('slash',1.,1.)]);uw=r4([*at.uv('slash',.30,.10),*at.uv('slash',.74,1.)])
    X['blade']=dict(b='wpn',p=u9(.36),q=u9(LT*.985),window=.066,cap=.56,only=1,soft=dict(cast=.001,walk=.001,idle=.001,hit=.001,death=.001),head=[1.18,1.10,.98],tail=[1.0,.56,.38],strands=[dict(uv=uv,v=[.30,1.0],w=[.92,1.0],tp=.72,len=1.,a=1.),dict(uv=uw,v=[.0,.36],w=[.78,.92],tp=.62,len=.74,a=.42)])
    MO.DP[:]=r4(np.r_[AX*LD,0.]);X['shed']=MO.SHED;X['suns']=dict(uv=r4([*at.uv('halo',0.,0.),*at.uv('halo',1.,1.)]),clips=MO.SUNS);X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['tip','handR','k13','k43' if 'k43' in R.J else 'k42']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
