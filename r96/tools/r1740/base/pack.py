# 마감된 그림(fin/*.png) → 한 장 묶음(webp) + 자료(JS). pack(name, [keys], k, out_dir) → {'atlas':[path,W,H,k],'art':{key:[atlas,sx,sy,sw,sh,px,py,foot]}}
import cv2,json,numpy as np,os,sys,hashlib
from PIL import Image
FIN='/tmp/w/bl/fin'
def bleed(im,n=3):
    """투명 자리 색을 가까운 색으로 채워 줄일 때 테가 안 생기게"""
    a=im[...,3]>0;c=im[...,:3].copy()
    for _ in range(n):
        m=~a
        if not m.any():break
        k=np.ones((3,3),np.float32);w=cv2.filter2D(a.astype(np.float32),-1,k);s=cv2.filter2D(c.astype(np.float32)*a[...,None],-1,k);g=m&(w>0);c[g]=(s[g]/w[g][:,None]).astype(np.uint8);a=a|g
    return np.dstack([c,im[...,3]])
def tidy(im,part=.012):
    """떠 있는 찌꺼기(전체의 1.2% 보다 작은 떨어진 조각)를 지운다"""
    n,lab,st,_=cv2.connectedComponentsWithStats((im[...,3]>24).astype(np.uint8),8)
    if n<=2:return im
    ar=st[:,4].copy();ar[0]=0;keep=ar>=ar.sum()*part;keep[0]=True;im=im.copy();im[~keep[lab]]=0;return im
def crumbs(im,part=.012):
    """검사와 같은 눈(긴 변 110칸으로 줄여 진한 자리만)으로 봐서 떨어져 보이는 작은 조각이 셋 이상이면 지운다: 실처럼 가는 가지 끝에 매달린 잎이 허공에 뜬 점으로 보이던 것"""
    H,W=im.shape[:2];k=max(1,max(W,H)//110);w,h=max(1,W//k),max(1,H//k)
    for _ in range(5):
        m=(np.asarray(Image.fromarray(im[...,3]).resize((w,h),Image.BOX))>90).astype(np.uint8);n,lab,st,_c=cv2.connectedComponentsWithStats(m,8);ar=st[:,4].copy();ar[0]=0;bad=(ar>0)&(ar<ar.sum()*part)
        if bad.sum()<=1 or (_==0 and bad.sum()<=2):break
        g=cv2.dilate(bad[lab].astype(np.uint8),np.ones((3,3),np.uint8));g[(m>0)&~bad[lab]]=0;g=cv2.resize(g,(W,H),interpolation=cv2.INTER_NEAREST);im=im.copy();im[g>0]=0;im=tidy(im)
    return im
def load(key,k,flip=False):
    m=json.load(open(f'{FIN}/{key}.json'));im=cv2.imread(f'{FIN}/{key}.png',cv2.IMREAD_UNCHANGED);s=k/m['k'];h,w=im.shape[:2];W,H=max(1,round(w*s)),max(1,round(h*s))
    a=im.astype(np.float32);al=a[...,3:]/255;p=np.dstack([a[...,:3]*al,a[...,3:]]);r=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA) if s!=1 else p
    ra=r[...,3:]/255;c=np.where(ra>1/255,r[...,:3]/np.maximum(ra,1/255),0);o=np.dstack([np.clip(c,0,255),r[...,3:]]).astype(np.uint8);o[o[...,3]<10]=0
    if not (m.get('x') or {}).get('bits'):o=crumbs(tidy(o))
    return bleed(o),m['ox']*W/w,m['oy']*H/h,m
def cordfade(part=.55,lo=.0):
    """천장 줄: 위쪽 끝이 어둠 속으로 사라지게(위에서부터 part 비율)"""
    def f(im):
        h=im.shape[0];n=int(h*part);r=np.clip(np.arange(h)/max(1,n),0,1);r=r*r*(3-2*r);o=im.copy();o[...,3]=(o[...,3]*np.maximum(r,lo)[:,None]).astype(np.uint8);return o
    return f
def pack(name,keys,k,out,url,maxw=2048,pad=3,q=90,foot=None,post=None):
    it=[]
    for key in keys:
        im,ox,oy,m=load(key,k)
        if post and key in post:im=post[key](im)
        it.append([key,im,ox,oy,m])
    it.sort(key=lambda t:-t[1].shape[0]);area=sum((t[1].shape[0]+pad)*(t[1].shape[1]+pad) for t in it);W=min(maxw,max(256,int(np.ceil(np.sqrt(area*1.08)/64)*64),max(t[1].shape[1] for t in it)+2*pad))
    # 윤곽선(skyline) 채우기
    sky=[(0,0,W)];pos={}
    for t in it:
        h,w=t[1].shape[0]+pad,t[1].shape[1]+pad;best=None
        for i,(x,y,_) in enumerate(sky):
            if x+w>W:continue
            yy=0;j=i;rem=w
            while rem>0 and j<len(sky): yy=max(yy,sky[j][1]);rem-=sky[j][2];j+=1
            if rem>0:continue
            if best is None or yy+h<best[0]:best=(yy+h,x,yy)
        b,x,y=best;pos[t[0]]=(x,y);ns=[]
        for sx,sy,sw in sky:
            if sx+sw<=x or sx>=x+w:ns.append((sx,sy,sw));continue
            if sx<x:ns.append((sx,sy,x-sx))
            if sx+sw>x+w:ns.append((x+w,sy,sx+sw-x-w))
        ns.append((x,b,w));ns.sort();sky=[]
        for s in ns:
            if sky and sky[-1][1]==s[1] and sky[-1][0]+sky[-1][2]==s[0]:sky[-1]=(sky[-1][0],s[1],sky[-1][2]+s[2])
            else:sky.append(s)
    H=max(y+h for (x,y),h in ((pos[t[0]],t[1].shape[0]) for t in it))+pad;H=int(np.ceil(H/4)*4);sheet=np.zeros((H,W,4),np.uint8);art={}
    for key,im,ox,oy,m in it:
        x,y=pos[key];h,w=im.shape[:2];sheet[y:y+h,x:x+w]=im;f=(foot or {}).get(key)
        if f is None: f=[[round(m['lo'][0],2),round(m['lo'][1],2),round(m['hi'][0],2),round(m['hi'][1],2)]]
        art[key]=[name,x,y,w,h,round(ox,1),round(oy,1),f]
    os.makedirs(out,exist_ok=True);p=f'{out}/{name}.webp';Image.fromarray(cv2.cvtColor(sheet,cv2.COLOR_BGRA2RGBA)).save(p,quality=q,method=6,alpha_quality=100,exact=False)
    fill=sum(t[1].shape[0]*t[1].shape[1] for t in it)/(W*H);print(name,W,H,'fill %.2f'%fill,os.path.getsize(p)//1024,'KB')
    return {'atlas':{name:[f'{url}/{name}.webp',W,H,k]},'art':art}
