# R3616 사몽·사몽역행 소품: 옛 묶음 그림과 같은 자리에 새로 구운 소품을 얹은 새 묶음을 만든다(놓는 자료는 그대로).
#  python mksam.py 묶음…   (새 그림이 다 있어야 하는 것은 아니다: 없는 것은 옛 그림이 그대로 남는다)
import sys,json,os,re,cv2,numpy as np
T=os.environ.get('SAMTOOLS','/home/user/m0/r96/tools/r1620');sys.path[:0]=['/tmp/ws/bl',T+'/sets'];from PIL import Image
import pack,importlib.util
O='/tmp/ws/out1';R='/home/user/m0/r96';AD=f'{R}/runtime-text/assets/r3616';os.makedirs(AD,exist_ok=True);OLD='/tmp/sm/bl/fin';pack.FIN=O
src=open(T+'/sets/build.py').read().split("if __name__=='__main__'")[0];src=src.replace('from setkit import *;','');B={};exec(compile(src,'build','exec'),B);B['FIN']='/tmp/ws/finmeta'
P=json.load(open('/tmp/ws/packs.json'));lum=lambda b:b[...,:3].astype(np.float32)@np.float32([.11,.59,.3])
def full(k):
    """긴 물건의 조각: 통째로 구운 그림에서 옛 조각 자리를 오려 낸다"""
    b=re.sub(r'_\d+$','',k);j=f'{OLD}/{k}.json'
    if b==k or not os.path.exists(f'{O}/{b}.png') or not os.path.exists(j):return None
    m=json.load(open(j));im,ox,oy,_=pack.load(b,2);s=2/m['k'];gx,gy=m['at'];return im,ox+(gx-gy)*68-m['ox']*s,oy+(gx+gy)*34-m['oy']*s
def lay(im,x0,y0,h,w):
    """새 그림의 (x0,y0) 가 옛 칸의 왼쪽 위에 오게 옮겨 칸 크기로"""
    M=np.float32([[1,0,-x0],[0,1,-y0]]);p=im.astype(np.float32);a=p[...,3:]/255;p=np.dstack([p[...,:3]*a,p[...,3:]]);q=np.round([x0,y0]);M[:,2]=-q;r=cv2.warpAffine(p,M,(w,h),flags=cv2.INTER_NEAREST,borderValue=0);ra=r[...,3:]/255;return np.dstack([np.where(ra>1/255,r[...,:3]/np.maximum(ra,1/255),0),r[...,3:]]).clip(0,255).astype(np.uint8)
def tone(n,o):
    """밝기를 옛 그림에 맞춘다: 가운데 밝기 .94~1.14배, 어두운 10% 는 옛 것의 절반 위로"""
    a,b=[lum(i)[cv2.erode((i[...,3]>=250).astype(np.uint8),np.ones((5,5),np.uint8))>0] for i in(o,n)]   # 테를 뺀 속만
    if len(a)<60 or len(b)<60:a,b=lum(o)[o[...,3]>200],lum(n)[n[...,3]>200]
    if len(a)<30 or len(b)<30:return n,1.
    g=1.;f=lambda g:(255*(b/255)**g).mean()/max(1,a.mean())
    while g>.72 and f(g)<.92:g-=.02
    while g>.45 and f(g)<.84:g-=.02          # 그래도 옛 그림보다 많이 어두우면 더 올린다
    while g<1.5 and f(g)>1.12:g+=.02
    p=max(1,np.percentile(b,10));go=min(28,.5*np.percentile(a,10))
    while g>.72 and 255*(p/255)**g<go and f(g-.02)<1.14:g-=.02
    L=np.maximum(1,lum(n));c=np.clip(n[...,:3]*(255*(L/255)**g/L)[...,None],0,255).astype(np.float32)
    # 빛깔 진하기도 옛 그림의 1.15배까지만(수묵 톤: 어두운 나무가 붉게 뜨지 않게)
    ch=lambda i,m:(i[...,:3].astype(np.float32).max(2)-i[...,:3].astype(np.float32).min(2))[m].mean();q=float(np.clip(1.15*ch(o,o[...,3]>200)/max(1,ch(c,n[...,3]>200)),.5,1))
    Y=lum(c)[...,None];return np.dstack([np.clip(Y+(c-Y)*q,0,255).astype(np.uint8),n[...,3]]),g
def small(a):
    H,W=a.shape;q=max(1,max(W,H)//110);c=np.array(Image.fromarray(a).resize((max(1,W//q),max(1,H//q)),Image.BOX));n,_,st,_=cv2.connectedComponentsWithStats((c>90).astype(np.uint8),connectivity=8);t=st[1:,4].sum() if n>1 else 1;return sum(st[i,4]<.012*t for i in range(1,n))
KEEP=r's2_(chalkwall|guardshade)|re_smudge_n|ra_blacksun_n|rg_michaela'   # 벽에 번진 분필 얼룩·비친 그림자·유리에 문지른 자국·하늘의 검은 해는 벽·하늘 그림이고 미카엘라는 사람이다: 2D 그대로 둔다
def touch(k,n,o):
    """심사 권고로 손본 셋: 병에 붙은 기억 빛은 옛 빛깔로, 왕좌 단의 그늘진 면은 층이 갈리게, 세계지도 틀은 매끈하게"""
    on=(o[...,3]>200)&(n[...,3]>200);f=n.astype(np.float32);O_=o.astype(np.float32);ch=O_[...,:3].max(2)-O_[...,:3].min(2)
    if re.match(r's4_(memshelf|bottles|splitcase)',k):m=cv2.GaussianBlur((on&(ch>85)&(O_[...,:3].max(2)>150)).astype(np.float32),(0,0),.6)[...,None];f[...,:3]=f[...,:3]*(1-m)+(O_[...,:3]*.9+f[...,:3]*.1)*m
    elif k=='rg_emptyaltar':
        w=on.astype(np.float32);b=lambda L:cv2.GaussianBlur(L*w,(0,0),5)/np.maximum(cv2.GaussianBlur(w,(0,0),5),1e-3);r=b(lum(o))/np.maximum(b(lum(n)),1);f[...,:3]*=(np.clip(r/1.12,1,3)**.85)[...,None]
    elif k.startswith('s6_worldscreen'):m=cv2.GaussianBlur((on&(lum(o)>112)&(ch<45)).astype(np.float32),(0,0),.7)[...,None]*.62;f[...,:3]=f[...,:3]*(1-m)+O_[...,:3]*m
    else:return n
    return np.clip(f,0,255).astype(np.uint8)
def one(an):
    f,p=next((f,p) for f,p in P if an in p['atlas']);at=p['atlas'][an];S=cv2.imread(f'{R}/runtime-text/{at[0]}',-1);N=S.copy();new=[];stay=[];odd=[]
    for k,a in p['art'].items():
        if a[0]!=an:continue
        if re.match(KEEP,k):stay.append(k);continue
        x,y,w,h,ox,oy=a[1:7]
        if os.path.exists(f'{O}/{k}.png'):im,nx,ny,_=pack.load(k,2);x0,y0=(0,0) if abs(im.shape[1]-w)<3 and abs(im.shape[0]-h)<3 else (nx-ox,ny-oy)   # 크기가 같으면 그대로 겹친다(묶은 뒤 원점만 손본 물건이 있다)
        else:
            c=full(k)
            if not c:stay.append(k);continue
            im,x0,y0=c
        old=S[y:y+h,x:x+w];cell=lay(im,x0,y0,h,w);mask=cv2.dilate((old[...,3]>8).astype(np.uint8),np.ones((5,5),np.uint8))
        sl=not os.path.exists(f'{O}/{k}.png')
        if sl:cell[...,3]=np.minimum(cell[...,3],old[...,3])
        lost=(im[...,3]>60).sum()-(cell[...,3]>60).sum() if not sl else 0;iou=((cell[...,3]>60)&(old[...,3]>60)).sum()/max(1,((cell[...,3]>60)|(old[...,3]>60)).sum())
        nn,lb,st,_=cv2.connectedComponentsWithStats((cell[...,3]>40).astype(np.uint8),connectivity=8)   # 옛 그림에 없던 자리의 떨어진 조각은 걷는다
        for i in range(1,nn):
            q=lb==i
            if st[i,4]<.06*(lb>0).sum() and (mask[q]>0).mean()<.05:cell[cv2.dilate(q.astype(np.uint8),np.ones((3,3),np.uint8))>0]=0
        nn,lb,st,_=cv2.connectedComponentsWithStats((cell[...,3]>40).astype(np.uint8),connectivity=8);n0=cv2.connectedComponents((old[...,3]>40).astype(np.uint8),connectivity=8)[0]   # 옛 그림보다 조각이 많으면 작은 것부터 걷는다
        for i in sorted(range(1,nn),key=lambda i:st[i,4])[:max(0,nn-n0)]:
            if st[i,4]<.012*(lb>0).sum():cell[cv2.dilate((lb==i).astype(np.uint8),np.ones((3,3),np.uint8))>0]=0
        oa=old[...,3]
        if small(cell[...,3])>max(1,small(oa)):   # 가는 선이 화면 크기에서 끊겨 점으로 남으면 옛 윤곽의 진하기로 잇는다
            c2=pack.bleed(cell.copy());m=(oa!=cell[...,3])&(cv2.dilate((cell[...,3]>0).astype(np.uint8),np.ones((13,13),np.uint8))>0);cell[m,:3]=c2[m,:3];cell[m,3]=oa[m]
        if ((oa>12)&(oa<215)).sum()>.16*(oa>12).sum() and small(np.minimum(cell[...,3],oa))<=max(1,small(oa)):cell[...,3]=np.minimum(cell[...,3],oa)   # 가장자리가 벽으로 스며드는 얼룩은 옛 번짐 그대로
        ps=B['posts']([k]).get(k)
        if ps:cell=ps(cell)
        cell,g=tone(cell,old);
        if 'airrift' in k:m=(old[...,3]>200)&(cell[...,3]>200);cell[m,:3]=np.maximum(cell[m,:3],(old[m,:3]*.85).astype(np.uint8))   # 갈라진 틈 속은 새까맣지 않은 밤빛
        cell=touch(k,cell,old)
        N[y:y+h,x:x+w]=pack.bleed(cell);new.append(k)
        if iou<.86 or lost>.02*(im[...,3]>60).sum():odd.append([k,round(float(iou),2),int(lost)])
    Image.fromarray(cv2.cvtColor(N,cv2.COLOR_BGRA2RGBA)).save(f'{AD}/{an}.webp',quality=88,method=6,alpha_quality=100,exact=False);print(an,'새',len(new),'옛',stay,'어긋남',odd,os.path.getsize(f'{AD}/{an}.webp')//1024,'KB');return {'new':new,'stay':stay}
if __name__=='__main__':
    I=os.environ.get('DONE','/tmp/ws/done.json');D={}
    for an in sys.argv[1:]:D[an]=one(an)
    json.dump(D,open(I,'w'))
