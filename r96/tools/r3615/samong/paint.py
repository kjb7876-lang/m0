# 렌더(EXR) → 손그림 마감 → 투명 PNG/WebP. 붓결(일반화 Kuwahara) + 먹선(법선·깊이·물건 경계) + 모서리 밝힘 + 색 가라앉힘 + 깨끗한 외곽.
import OpenEXR, numpy as np, cv2, json, sys, os
def read(p):
    f=OpenEXR.File(p);d={}
    for part in f.parts:
        for n,c in part.channels.items(): d[n]=np.asarray(c.pixels,dtype=np.float32)
    return d
def get(d,key,cs):
    for n in d:
        if n.endswith(key) and d[n].ndim==3: return d[n]
    out=[]
    for c in cs:
        k=[n for n in d if n.endswith(key+'.'+c)]
        if not k: return None
        out.append(d[k[0]])
    return np.stack(out,-1)
def srgb(x): x=np.clip(x,0,1);return np.where(x<=.0031308,x*12.92,1.055*np.power(x,1/2.4)-.055)
def kuwahara(img,r,n=8,q=8.0):
    """둥근 부채꼴 8개로 나눈 일반화 Kuwahara — 결이 붓질처럼 뭉치고 모서리는 산다. img: HxWx4(미리 곱한 알파)"""
    s=2*r+1;y,x=np.mgrid[-r:r+1,-r:r+1].astype(np.float32);rad=np.hypot(x,y);ang=np.arctan2(y,x);g=np.exp(-(rad**2)/(2*(r*.5)**2))*(rad<=r+.3)
    lum=img[...,:3].mean(-1);num=np.zeros_like(img);den=np.zeros(img.shape[:2],np.float32)
    for i in range(n):
        d=np.angle(np.exp(1j*(ang-2*np.pi*i/n)));w=np.clip(1-np.abs(d)/(np.pi/n*1.5),0,1).astype(np.float32);w[r,r]=1;k=(g*w).astype(np.float32);k/=k.sum()
        m=cv2.filter2D(img,-1,k,borderType=cv2.BORDER_CONSTANT);l=cv2.filter2D(lum,-1,k,borderType=cv2.BORDER_CONSTANT);l2=cv2.filter2D(lum*lum,-1,k,borderType=cv2.BORDER_CONSTANT);v=np.maximum(l2-l*l,0)
        ww=1/(1+(255*np.sqrt(v)/4)**q);num+=m*ww[...,None];den+=ww
    return num/np.maximum(den[...,None],1e-12)
def edges(nor,pos,obj,al,col,view=(.612372,-.612372,.5)):
    H,W=al.shape;v=np.array(view,np.float32);dep=(pos*v).sum(-1);solid=al>.5
    def diff(a,dx,dy): return np.abs(a-np.roll(np.roll(a,dy,0),dx,1))
    nz=np.clip((nor*v).sum(-1),.12,1);e_n=np.zeros((H,W),np.float32);e_d=np.zeros_like(e_n);e_o=np.zeros_like(e_n);e_c=np.zeros_like(e_n)
    lc=srgb(col).mean(-1) if col is not None else None
    for dx,dy in((1,0),(0,1),(-1,0),(0,-1)):
        sh=np.roll(np.roll(solid,dy,0),dx,1)&solid
        dot=(nor*np.roll(np.roll(nor,dy,0),dx,1)).sum(-1);e_n=np.maximum(e_n,np.where(sh,np.clip((1-dot-.18)/.45,0,1),0))
        dd=np.roll(np.roll(dep,dy,0),dx,1)-dep  # 이웃이 더 가까우면 +
        e_d=np.maximum(e_d,np.where(sh,np.clip((dd*nz-.035)/.06,0,1),0))
        e_o=np.maximum(e_o,np.where(sh&(np.roll(np.roll(obj,dy,0),dx,1)!=obj)&(dd>.004),.55,0))
    return e_n,e_d,e_o
def finish(name,src='/tmp/ws/bl/out',dst='/tmp/ws/bl/fin',brush=None,ink=.72,line=.62,sat=.90,gamma=1.0,gain=1.0,con=1.16,tint=(1,1,1),edge=.16,split=None,outline=1.0,scale=None,save=True):
    d=read(f'{src}/{name}.exr');M=json.load(open(f'{src}/{name}.json'));k,ss=M['k'],M['ss']
    keys=list(d);rgba=get(d,'Combined','RGBA');nor=get(d,'Normal','XYZ');pos=get(d,'Position','XYZ');col=get(d,'Diffuse Color','RGB')
    if col is None: col=get(d,'DiffCol','RGB')
    obj=next((d[n] for n in keys if 'Object Index' in n or 'IndexOB' in n),None)
    if obj is None: obj=np.zeros(rgba.shape[:2],np.float32)
    if obj.ndim==3: obj=obj[...,0]
    al=np.clip(rgba[...,3],0,1);rgb=srgb(rgba[...,:3]/np.maximum(al[...,None],1e-4))*al[...,None]
    # R3615 입체 마감: 붓 뭉갬은 한 번만 옅게(결·요철을 살린다), 먹선은 절반, 큰 명암과 잔 결을 함께 세운다
    im=np.dstack([rgb,al]).astype(np.float32);r=brush or 2
    p=kuwahara(im,r);a2=np.maximum(p[...,3:4],1e-4);c1=p[...,:3]/a2;c0=rgb/np.maximum(al[...,None],1e-4);c=c1*.55+c0*.45
    def soft(x,sg):
        w_=cv2.GaussianBlur(al,(0,0),sg)[...,None];return cv2.GaussianBlur(x*al[...,None],(0,0),sg)/np.maximum(w_,1e-3)
    c=np.clip(c+(c-soft(c,1.3*ss))*.55+(c-soft(c,7*ss))*.28,0,1)
    # 모서리 밝힘: 볼록한 모서리(위를 보는 쪽)
    e_n,e_d,e_o=edges(nor,pos,obj,al,col)
    w=ss*k/3*line
    def fat(e,rad):
        rad=max(.5,rad);n=int(math_ceil(rad))*2+1;y,x=np.mgrid[-(n//2):n//2+1,-(n//2):n//2+1];ker=np.clip(rad+.5-np.hypot(x,y),0,1).astype(np.float32);return np.clip(cv2.dilate(e,(ker>.5).astype(np.uint8)),0,1)
    up=np.clip(nor[...,2],0,1);hl=cv2.GaussianBlur(e_n*(up>.6),(0,0),.8*w);c=np.clip(c+hl[...,None]*edge*np.array([.62,.58,.50]),0,1)
    inner=np.maximum(e_n*.62*(up<=.6),np.maximum(e_d,e_o));inner=cv2.GaussianBlur(fat(inner,.55*w),(0,0),.45*w)
    solid=(al>.5).astype(np.uint8);dist=cv2.distanceTransform(solid,cv2.DIST_L2,5);sil=np.clip((1.9*w*outline-dist)/(.9*w),0,1)*(al>.02)
    lk=np.clip(np.maximum(inner*.50,sil)*ink,0,1)[...,None]
    # 색: 대비 → 채도 → 색조
    L=(c*np.array([.30,.59,.11])).sum(-1,keepdims=True);c=np.clip(L+(c-L)*sat,0,1);c=np.clip((c*gain),0,1)**gamma;c=np.clip((c-.42)*con+.42,0,1)*np.array(tint)
    inkc=np.clip(c*.16+np.array([.045,.036,.034]),0,1);c=c*(1-lk)+inkc*lk
    # 외곽: 반투명 찌꺼기 없이 깨끗하게(알파 곡선) + 먹 테두리
    A=np.clip((al-.18)/.64,0,1);out=np.dstack([np.clip(c,0,1)*A[...,None],A]).astype(np.float32)
    h,wd=A.shape;sw,sh=wd//ss,h//ss;o=cv2.resize(out,(sw,sh),interpolation=cv2.INTER_AREA);oa=o[...,3:4];oc=np.where(oa>1e-3,o[...,:3]/np.maximum(oa,1e-3),0)
    # 떠 있는 조각 지우기
    n,lab,st,_=cv2.connectedComponentsWithStats((oa[...,0]>.1).astype(np.uint8),connectivity=8)
    if n>2:
        big=st[1:,cv2.CC_STAT_AREA].max()
        for i in range(1,n):
            if st[i,cv2.CC_STAT_AREA]<max(12,big*.0006): oa[lab==i]=0
    img=np.dstack([oc[...,::-1],oa]);img=(np.clip(img,0,1)*255+.5).astype(np.uint8);ox,oy=M['ox']/ss,M['oy']/ss
    ys,xs=np.where(img[...,3]>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;img=img[y0:y1,x0:x1];ox-=x0;oy-=y0
    P=cv2.resize(pos,(sw,sh),interpolation=cv2.INTER_NEAREST)[y0:y1,x0:x1]
    meta={'name':name,'k':k,'w':int(x1-x0),'h':int(y1-y0),'ox':round(float(ox),2),'oy':round(float(oy),2),'lo':[round(v,3) for v in M['lo']],'hi':[round(v,3) for v in M['hi']]}
    if save: cv2.imwrite(f'{dst}/{name}.png',img);json.dump(meta,open(f'{dst}/{name}.json','w'))
    # 속이 꽉 찬 자리(위치 값이 배경과 안 섞인 곳)
    full=cv2.erode((al>.995).astype(np.uint8),np.ones((3,3),np.uint8));meta['solid']=cv2.resize(full,(sw,sh),interpolation=cv2.INTER_NEAREST)[y0:y1,x0:x1]
    return img,meta,P
import math
def math_ceil(x): return math.ceil(x)
if __name__=='__main__':
    for n in sys.argv[1:]:
        img,m,_=finish(n);print(n,m['w'],m['h'])
