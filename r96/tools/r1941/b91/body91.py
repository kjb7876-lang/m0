"""R1956 페르소나(S-07 '내 얼굴을 쓴 자', 환도판): 환도 영웅의 몸(R1583, 우리 모델)을 상아빛으로 맑게 바꾸고 웃는 성자 가면을 씌운다. 뼈대는 보스 틀로 다시 묶는다."""
import sys,os,math;sys.path[:0]=['/tmp/s91','/tmp/s98','/tmp/h3','/tmp/kn4']
from load91 import *
from uvmap import bake,noise3,fbm
import cv2
V3=lambda *a:np.array(a,float);cv=np.load('/tmp/s91/comp.npz')['cv'];fc=cv[F[:,0]];K=cv.max()+1
# ---------- 조각: 등짐과 멜빵은 뺀다 ----------
cen=np.array([V[cv==c].mean(0) if (cv==c).any() else V3(0,0,0) for c in range(K)]);cnt=np.bincount(fc,minlength=K);drop=set(int(c) for c in range(K) if cen[c][2]<-.15 and 1.0<cen[c][1]<1.27 and cnt[c]<2600)|{40,59,95}
keep=~np.isin(fc,list(drop));F=F[keep];fc=fc[keep]
HOOD,LINE,FACE,CAPE,SKIRT,PANEL=51,49,50,4,5,(70,44);SK={SKIRT,*PANEL,80,6}
ax=lambda a,t:np.array([[1,0,0],[0,math.cos(t),-math.sin(t)],[0,math.sin(t),math.cos(t)]])
def pull(P,mx):   # 두건 앞을 뒤로 젖혀 가면이 드러나게: 귀 뒤를 지나는 가로축을 돌린다
    c=V3(0,1.50,-.045);k=smooth((P[:,2]+.02)/.15)*smooth((P[:,1]-1.43)/.05);r=P-c;t=-mx*k;y=r[:,1]*np.cos(t)-r[:,2]*np.sin(t);z=r[:,1]*np.sin(t)+r[:,2]*np.cos(t);return np.stack([P[:,0]*(1+.05*k),y+c[1],z+c[2]],1)
h=np.isin(cv,[HOOD,LINE]);V[h]=pull(V[h],math.radians(27));V[h&(V[:,1]>1.70)]-=0
def trim(P):   # 두건 앞자락을 걷어 옆에서도 가면의 뺨과 콧날이 보이게: 볼 옆 천은 가면 가장자리까지만 나오고, 이마 위 챙만 앞으로 남는다
    zl=.058+.068*smooth((P[:,1]-1.625)/.07);z=P[:,2];o=np.maximum(z-zl,0);return np.stack([P[:,0]*(1+.10*smooth(o/.05)*(1-smooth((P[:,1]-1.66)/.05))),P[:,1],np.where(z>zl,zl+.014*(1-np.exp(-o/.03)),z)],1)
V[h]=trim(V[h])
g=cv==FACE;_c=V3(0,1.56,-.01);_k=(smooth((V[g][:,1]-1.545)/.04)*.13)[:,None];V[g]=V[g]*(1-_k)+_c*_k   # 가면과 두건 속에 가려진 머리는 줄여서 두건 밖으로 비어져 나오지 않게
# ---------- 뼈대 ----------
R=kit.Rig();ad=R.add;ad('root',(0,0,0),(0,.1,0));ad('hips',(0,.90,0),(0,1.0,0),'root');ad('spine',(0,1.01,0),(0,1.13,0),'hips');ad('chest',(0,1.14,0),(0,1.42,0),'spine');ad('neck',(0,1.42,-.015),(0,1.47,-.01),'chest');ad('head',(0,1.475,-.005),(0,1.68,0),'neck')
AR={}
for k,s in (('R',-1),('L',1)):
    a,f,w=NP['Arm_'+k],NP['Forearm_'+k],NP['Weapon_SocketHand_'+k];d=nz(w-f);ad('arm'+k,a,f,'chest');ad('lif'+k,a,f,'chest');ad('fore'+k,f,w,'arm'+k);ad('elb'+k,f,w,'arm'+k);ad('cuf'+k,NP['Cuff_'+k],NP['Cuff_'+k]+V3(0,-.16,0),'fore'+k);ad('hand'+k,w,w+d*.09,'fore'+k)
    t,q=NP['Thigh_'+k],NP['Shin_'+k];ad('th'+k,t,q,'hips');ad('hph'+k,t,q,'hips');ad('si'+k,q,V3(q[0],.1,-.012),'th'+k);ad('kne'+k,q,V3(q[0],.1,-.012),'th'+k);ad('ft'+k,(s*.112,.10,-.012),(s*.120,0,.095),'si'+k)
NS=8;NJ=4;YS=[.965,.82,.66,.49,.30];ang=[math.radians(22.5+45*i) for i in range(NS)]   # 0 = 앞, 시계 반대로 왼쪽(+x)
def trail(y,c):   # 뒷자락은 아래로 갈수록 뒤로 길게 끌린다(걷지 않을 때도 2D 처럼). c = 앞(1)~뒤(-1)
    return -.41*np.clip((.97-y)/.66,0,1.15)**1.7*np.clip(.25-c,0,1.25)/1.25
SP=lambda i,j:V3(math.sin(ang[i])*(.165+.034*j),YS[j],math.cos(ang[i])*(.140+.032*j)-.004*j+trail(YS[j],math.cos(ang[i])))
for i in range(NS):
    for j in range(NJ):ad(f'sk{i}{j}',SP(i,j),SP(i,j+1),'hips' if j==0 else f'sk{i}{j-1}')
NC=8;CY=[1.385,1.285,1.140,.960];CP=lambda i,j:V3(math.sin(ang[i])*(.225+.024*j),CY[j],math.cos(ang[i])*(.130+.018*j)-.022-(.030*j if math.cos(ang[i])<0 else 0))
for i in range(NC):
    for j in range(3):ad(f'cp{i}{j}',CP(i,j),CP(i,j+1),'chest' if j==0 else f'cp{i}{j-1}')
for k,s in (('R',-1),('L',1)):   # 팔 아래로 늘어진 찢긴 소매: 팔꿈치 쪽 줄과 손목 쪽 줄
    a,b=R.J['fore'+k],R.J['hand'+k]
    for c,q in enumerate((.02,.80)):
        p=a+(b-a)*q
        for j,ln in enumerate((.11,.12,.12)):e=p+V3(s*.012,-ln,-.018);ad(f'sv{k}{c}{j}',p,e,'fore'+k if j==0 else f'sv{k}{c}{j-1}');p=e
ad('scb',(.215,.93,.0),(.215,.70,-.38),'hips')
# 칼: 오른손 주먹 한가운데에 세워 둔 채로 단다(동작에서 손이 칼을 따라 돈다)
hr=cv==0;FC=(V[hr].min(0)+V[hr].max(0))/2;FC=V[hr&(V[:,1]<.90)].mean(0);G=np.array(me['nodes']['Grip_R']['m']).reshape(4,4).T[:3,:3];Ry90=np.array([[0,0,1.],[0,1,0],[-1,0,0]]);XG=G@Ry90;GP=.062;ad('sp',FC+XG@V3(0,GP,0),FC+XG@V3(0,GP,0)+V3(0,1.1,0),'handR')   # 날은 손마디 쪽(팔에서 먼 쪽)
MC=V3(0,1.580,.106);ad('msk',MC,MC+V3(0,.1,0),'head')
FL=V[(cv==121)&(V[:,1]<.86)&(wi[:,0]==JN.index('Weapon_SocketHand_L'))].mean(0)
# ---------- 무게 ----------
MAP=dict(Root='hips',Head_Hood='head',Sole_L='ftL',Sole_R='ftR',Weapon_Socket='handR')
for k in 'RL':
    MAP.update({f'Arm_{k}':'arm'+k,f'Lift_Arm_{k}':'lif'+k,f'Forearm_{k}':'fore'+k,f'Half_Forearm_{k}':'elb'+k,f'Cuff_{k}':'cuf'+k,f'Weapon_SocketHand_{k}':'hand'+k,f'Thigh_{k}':'th'+k,f'Half_Hip_{k}':'hph'+k,f'Shin_{k}':'si'+k,f'Half_Crus_{k}':'kne'+k,**{f'Turn{i}_Arm_{k}':'arm'+k for i in range(3)}})
ix={n:i for i,n in enumerate(R.order)};WM=np.zeros((len(V),len(R.order)),np.float32);r=np.arange(len(V));y=V[:,1]
a=smooth((y-.93)/.13);b=smooth((y-1.09)/.13);tor=np.stack([1-a,a*(1-b),a*b],1)
for i in range(4):
    for j,n in enumerate(JN):
        s=(wi[:,i]==j)&(ww[:,i]>0)
        if not s.any():continue
        w=ww[s,i]
        if n in ('Pelvis','Spine_Chest') or n.startswith('Cloak'):
            for q,bn in enumerate(('hips','spine','chest')):WM[np.nonzero(s)[0],ix[bn]]+=w*tor[s,q]
        else:WM[np.nonzero(s)[0],ix[MAP[n]]]+=w
nk=np.isin(cv,[LINE,FACE,CAPE]);h=WM[:,ix['head']]*nk;t=smooth((1.50-y)/.07)*.65;WM[:,ix['neck']]+=h*t;WM[:,ix['head']]-=h*t
def chain(sel,pre,n,nj,ys,top,center):
    """둘레 각과 높이로 기둥 뼈에 나눠 싣는다. top 위에서는 원래 무게"""
    p=V[sel];th=np.arctan2((p[:,0]-center[0]),(p[:,2]-center[1])/ (center[2]));u=((th-ang[0])/(2*math.pi/n))%n;i0=np.floor(u).astype(int)%n;fu=smooth(u-np.floor(u));t=np.interp(-p[:,1],[-v for v in ys],np.arange(len(ys)));t=np.clip(t-.5,-.5,nj-1);j0=np.clip(np.floor(t).astype(int),0,nj-1);fj=np.where(t>j0,smooth(t-j0),0);j1=np.minimum(j0+1,nj-1);kk=smooth((top[0]-p[:,1])/(top[0]-top[1]));S=np.nonzero(sel)[0];WM[S]*=(1-kk)[:,None]
    for ii,wu in ((i0,1-fu),((i0+1)%n,fu)):
        for jj,wj in ((j0,1-fj),(j1,fj)):np.add.at(WM,(S,np.array([ix[f'{pre}{a}{b}'] for a,b in zip(ii,jj)])),kk*wu*wj)
chain(np.isin(cv,list(SK)),'sk',NS,NJ,YS,(.965,.90),(0,0,1.))
cp=(cv==CAPE);chain(cp,'cp',NC,3,CY,(1.375,1.31),(0,-.02,.6))
S=np.nonzero(cv==122)[0];WM[S]=0;WM[S,ix['scb']]=1
for c in (10,8):
    S=np.nonzero(cv==c)[0];kk=smooth((.93-V[S,1])/.08)*.7;WM[S]*=(1-kk)[:,None];th=np.arctan2(V[S,0],V[S,2]);q=np.round((th-ang[0])/(math.pi/4)).astype(int)%8;WM[S,np.array([ix[f'sk{a}0'] for a in q])]+=kk
WM/=WM.sum(1,keepdims=True)
