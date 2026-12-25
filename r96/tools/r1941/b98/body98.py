"""R1957 미카엘라(M-1): 세계의 문을 붙든 사람. 영웅 미카엘라의 몸(R1603, 우리 모델)을 바탕으로 상아빛 누더기 외투·가죽 띠·손목의 검은 매듭과 끈을 더해 보스 틀로 다시 짓는다."""
import sys,os,io,json,math,numpy as np;sys.path[:0]=['/tmp/s98','/tmp/h3','/tmp/kn4']
import kit;from kit import nz,smooth
from PIL import Image
from paint98 import *
V3=lambda *a:np.array(a,float);X_,Y_,Z_=V3(1,0,0),V3(0,1,0),V3(0,0,1);pi=math.pi
z=np.load('/tmp/mk9/rig/michaela-clean.npz',allow_pickle=True);V=z['V'].copy();F=z['F'];L=z['L'];lab=z['lab'];UV=np.load('/tmp/mk9/tex/michaela-uv-final.npy');nm=[str(a) for a in z['names']];par=z['par'];pos=z['pos'].copy();tail=z['tail'].copy();wi=z['o'];ww=z['w']
# ---------- 외투를 길고 넓게: 밑단이 뒤로 흐르게 ----------
Y1=.74
def coat(p):
    k=np.clip((Y1-p[...,1])/(Y1-.375),0,1.2)[...,None];q=p.copy();r=p*np.array([1,0,1])-np.array([0,0,-.02]);q=q+r*k*.16+np.array([0,0,-1.])*k**1.5*.050*(p[...,2:3]<.02);q[...,1]-=(k[...,0]**1.25)*.150;return q
c0=lab==0;V[c0]=coat(V[c0])
for i,n in enumerate(nm):
    if n.startswith('Skirt'):pos[i]=coat(pos[i]);tail[i]=coat(tail[i])
Y0=float(V[c0,1].min())-.004
# ---------- 뼈 이름 ----------
MAP={'Root':'root','Pelvis':'hips','Spine_Low':'spine','Spine_Chest':'chest','Neck':'neck','Head':'head','Hair_F':'hrF','Hair_L':'hrL','Hair_R':'hrR','Vial_L':'viL','Vial_R':'viR'}
for k in 'LR':
    for a,b in (('Clavicle','cla'),('Arm','arm'),('Forearm','fore'),('Weapon_Socket','hand'),('Pauldron','pa'),('Thigh','th'),('Shin','si'),('Foot','ft'),('Toe','toe'),('Elbow','elb'),('Knee','kne')):MAP[f'{a}_{k}']=b+k
    for a,b in (('Index','ix'),('Middle','md'),('Ring','rg'),('Pinky','pk'),('Thumb','tb')):
        for j in '12':MAP[f'{a}{j}_{k}']=b+j+k
    for a in range(4):
        for j in range(4):MAP[f'Skirt_{k}{a}_{j}']=f'sk{k}{a}{j}'
for j in range(6):MAP[f'Tail_{j}']=f'tl{j}'
bn=[MAP[n] for n in nm];J={b:pos[i] for i,b in enumerate(bn)}
R=kit.Rig()
for i,b in enumerate(bn):R.add(b,pos[i],tail[i],bn[par[i]] if par[i]>=0 else None)
R.T['ftL'],R.T['ftR']=V3(.143,.0,.085),V3(-.143,.0,.085)
for k,s in (('R',-1),('L',1)):
    H=J['hand'+k];D=nz(H-J['fore'+k])
    for c in range(2):
        a=H-D*.012;d=nz(V3(s*(.10+.16*c),.22-.26*c,-1.))
        for j in range(5):R.add(f'cd{k}{c}{j}',a+d*.225*j,a+d*.225*(j+1),('hand'+k) if j==0 else f'cd{k}{c}{j-1}')
HR=J['handR'];fd=nz(J['md1R']-HR);R.add('ndl',HR+fd*.085,HR+fd*.10,'handR');R.add('ndt',HR+fd*.70,HR+fd*.71,'ndl')
# ---------- 조각: 등짐은 뺀다(원화에 없음). 등짐에 가려 있던 외투의 구멍은 둘레 곡면을 이어 메운다 ----------
keep=L!=10;F=F[keep];UV=UV[keep];L=L[keep]
def mirror_back(y0=1.02,y1=1.335,z1=.012,grow=.016,sink=.0022):
    """왼쪽 등(등짐이 달려 있던 자리)을 오른쪽 등의 거울로 갈아 끼운다. 가장자리는 조금 넓게 떠서 살짝 가라앉혀 틈이 안 보이게 한다"""
    global V,F,UV,L,wi,ww,lab
    fan=(F==22420).any(1);F=F[~fan];UV=UV[~fan];L=L[~fan];C=V[F].mean(1);xm=lambda y:np.interp(y,[1.0,1.16,1.22,1.27,1.34],[.225,.205,.165,.128,.110])
    def box(c,g):return (c[:,0]>-g*.3)&(c[:,0]<xm(c[:,1])+g)&(c[:,1]>y0-g)&(c[:,1]<y1+g)&(c[:,2]<z1+g)
    dead=box(C,0)&np.isin(L,(0,1))
    # 등짐 받침 부스러기: 한데 이어진 작은 조각이 이 칸에 거의 다 들어 있으면 함께 걷는다
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as CC
    e=np.vstack([F[:,[0,1]],F[:,[1,2]]]);n=len(V);_,cc=CC(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False);fc=cc[F[:,0]];tot=np.bincount(fc,minlength=cc.max()+1);inn=np.bincount(fc[box(C,.03)&np.isin(L,(0,1))],minlength=cc.max()+1);small=(inn>.6*np.maximum(tot,1))&(tot<900);dead|=small[fc]&np.isin(L,(0,1));print('걷은 세모',int(dead.sum()),'부스러기 묶음',int((small&(tot>0)).sum()))
    CR=C*V3(-1,1,1);src=box(CR,grow)&np.isin(L,(0,1))&(C[:,0]<.004)&~(small[fc]);fs=F[src];u,inv=np.unique(fs,return_inverse=True);inv=inv.reshape(-1,3);P=V[u]*V3(-1,1,1);Nn=kit.normals(V,F)[u]*V3(-1,1,1);c=P;edge=np.maximum.reduce([y0+.004-c[:,1],c[:,1]-(y1-.004),c[:,0]-(xm(c[:,1])-.004),c[:,2]-(z1-.004)]);P=P-Nn*(np.clip(edge/.010,0,1)*sink)[:,None]
    import re;swap={i:nm.index(re.sub(r'_([LR])(?=$|\d)',lambda m:'_R' if m.group(1)=='L' else '_L',a)) for i,a in enumerate(nm)};base=len(V);V=np.vstack([V,P]);wi=np.vstack([wi,np.vectorize(swap.get)(wi[u])]);ww=np.vstack([ww,ww[u]]);lab=np.r_[lab,lab[u]];T=(inv+base)[:,[0,2,1]];tu=UV[src][:,[0,2,1]];tl=L[src]
    F=np.vstack([F[~dead],T]);UV=np.vstack([UV[~dead],tu]);L=np.r_[L[~dead],tl];return len(T)
MIR=mirror_back()
# 몸속 막음 조각: 그림판을 가로지르는 줄무늬 대신 어두운 천 한 점
ds=(UV.max(1)-UV.min(1)).max(1);DARK=np.array([.70,.225]);UV=UV.copy();UV[ds>.15]=DARK
# ---------- 외투 주름: 아래로 갈수록 깊은 골 ----------
def fold(p):
    """큰 주름 열 줄: 등은 둥글고 골은 좁고 깊다(1 = 등, -1 = 골 바닥). 아래로 갈수록 골이 벌어진다"""
    a=np.arctan2(p[...,0],-(p[...,2]+.02));y=p[...,1];s=np.sin(5*a+.85*np.sin(2*a+.8)+.35*np.sin(6*y+1.3*a));w=.17+.20*np.clip((.95-y)/.65,0,1);g=np.exp(-(s/w)**2);return 1-2*g+.10*np.sin(23*a+y*5)*(1-g)
cv=np.unique(F[L==0]);p=V[cv];k=np.clip((.90-p[:,1])/.60,0,1)**1.1;r=nz(p*V3(1,0,1)-V3(0,0,-.02));V[cv]=p+r*((fold(p)-.25)*k*.036)[:,None]
if __name__=='__main__':
    o9=len(F)-MIR;os.path.exists('/tmp/s98/uv2.npz') and os.environ.get('NEWUV') and os.remove('/tmp/s98/uv2.npz');m=bake(V,F[:o9],UV[:o9],kit.normals(V,F),2048,'/tmp/s98/uv2.npz')
    im=np.asarray(Image.open('/tmp/mk9/tex/michaela-map.webp').convert('RGB'));rgb,al=paint(m,im,L,J,Y0,fold);png=np.dstack([rgb,al]);np.save('/tmp/s98/png.npy',png);Image.fromarray(rgb).resize((1000,1000)).save('/tmp/s98/out/map2.jpg',quality=88)
