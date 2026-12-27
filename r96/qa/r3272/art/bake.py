# 제미나이 시트 → 게임 시트: 바탕 지우기, 물든 색 되돌리기, 별표 지우기, 기준점 맞추기, 사이 칸 채우기
import numpy as np, cv2, sys
from pathlib import Path
from PIL import Image
from key import key,BG
SRC,OUT=map(Path,(sys.argv.pop(1),sys.argv.pop(1)));OUT.mkdir(exist_ok=True) # 받은 원본 폴더, 내보낼 폴더
S16=[0,1,2,3,4,5,6,8,9,11,13,14];S24=[0,1,3,5,7,9,11,13,15,17,19,21];S20=[0,1,2,3,4,6,8,11,13,15,16,18];S18=[0,1,2,3,4,5,7,9,11,13,14,16]
#번호:(이름,칸너비,높이,가로칸,칸수,자리,참고칸너비,참고칸높이,ax,ay,확대)
T={'01':('rose-pillar',256,256,4,16,S16,256,256,.5,.83),'02':('lauren-q',320,224,6,24,S24,320,240,.5,.6),'03':('seoha-r',448,256,4,20,S20,448,256,.5,.58),
'04':('neon-w',320,208,6,24,S24,320,240,.5,.66),'05':('hunter-r',288,224,6,16,S16,299,224,.5,.64),'06':('gunner-r',320,288,6,18,S18,324,288,.5,.74),
'07':('nuke',384,448,4,24,S24,420,448,.5,.84),'08':('wave',320,256,6,16,S16,341,256,.5,.8),'09':('tornado',256,384,6,12,list(range(12)),288,384,.5,.88),'10':('vertigo',256,320,6,16,S16,256,341,.5,.78)}
K={'01':1.5,'02':1.25,'03':1.25,'04':1.25,'05':1.25,'06':1.5,'07':1,'08':1.25,'09':1.25,'10':1.25}
STAR={'01':(1897,1397,2000),'02':(1911,1037,2000),'03':(1921,778,1999),'04':(1911,1037,2000),'05':(1911,1037,2000),'06':(1904,1237,2000),'07':(1893,1494,1999),'08':(1911,1037,2000),'09':(1818,1818,1932),'10':(1818,1818,1932)}
def tint(o,n):
    b,g,r,a=[o[...,i].astype(np.float32) for i in range(4)]
    if n=='02':g=np.minimum(g,np.maximum(r,b*.42))
    elif n=='06':g=np.minimum(g,(r+b)*.5+4)
    elif n=='03':r=np.minimum(r,g*.72+np.maximum(0,np.minimum(g,b)-170)*.95);b=np.minimum(b,g*1.5+30)
    elif n=='04':r=np.minimum(r,g*.6+np.maximum(0,g-150));b=np.clip(b,g*.88,g*1.06)
    elif n=='08':r=np.minimum(r,g*.8+np.maximum(0,g-150)*1.1);b=np.clip(b,g*.8,g*1.14)
    elif n in('05','07'):b=np.minimum(b,np.minimum(r,g)*.97)
    elif n=='09':r=np.clip(r,g*1.03,g*1.24);b=np.minimum(b,g*.95)
    elif n=='10':r=np.minimum(r,g*1.24);b=np.minimum(b,g*1.12)
    return np.dstack([b,g,r,a]).clip(0,255).astype(np.uint8)
def clean(c,small):
    # 떠 있는 티끌: 옅거나 아주 작은 덩어리는 버린다
    n,l,s,_=cv2.connectedComponentsWithStats((c[...,3]>26).astype(np.uint8),connectivity=8)
    kill=np.isin(l,[i for i in range(1,n) if s[i,4]<small]);c[...,3][kill]=0;c[...,3][c[...,3]<=10]=0;return c
# 반투명하게 땅에 깔리면 색이 죽는다: 어두운 먹에는 고유색을 조금 싣고 밝은 곳은 더 밝게 (밝기 배율, 진하기 배율, 먹에 더할 BGR)
POP={'02':(1.22,1.25,(46,12,34)),'04':(1.42,1.3,(30,26,0)),'01':(1.16,1.22,(0,0,0)),'06':(1.18,1.12,(26,10,4))}
def pop(o,n):
    if n not in POP:return o
    v,s,ink=POP[n];f=o[...,:3].astype(np.float32);m=f.mean(2,keepdims=True);d=np.clip(1-m/90,0,1);f=(m+(f-m)*s)*v+np.array(ink,np.float32)*d;o[...,:3]=f.clip(0,255).astype(np.uint8);return o
def smoke(c,al):
    # 구름 가운데 뚫린 구멍으로 땅이 보이면 화환처럼 읽힌다: 안쪽을 짙은 먹 연기로 메운다
    h,w=c.shape[:2];m=(c[...,3]>90).astype(np.uint8);z=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));z=cv2.copyMakeBorder(z,1,1,1,1,cv2.BORDER_CONSTANT)
    cv2.floodFill(z,None,(0,0),2);z=z[1:-1,1:-1];q=((z==0)|((z==1)&(m==0))).astype(np.uint8);q[int(h*.7):]=0;e=cv2.erode((z!=2).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(33,33)));q=cv2.dilate(q&e,np.ones((9,9)));b=cv2.GaussianBlur(q.astype(np.float32),(0,0),5)*al;a=c[...,3:].astype(np.float32)/255;y,x=np.mgrid[0:h,0:w];tex=np.clip(cv2.GaussianBlur(cv2.resize(np.random.default_rng(3).random((h//14,w//14)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC),(0,0),3)*1.6-.3,0,1)[...,None]
    bg=np.array([58,34,26],np.float32)*(1-tex)+np.array([104,72,58],np.float32)*tex;B=b[...,None];oa=a+B*(1-a);c[...,:3]=np.where(oa>.01,(c[...,:3]*a+bg*B*(1-a))/np.maximum(oa,.01),0).clip(0,255).astype(np.uint8);c[...,3]=(oa[...,0]*255).astype(np.uint8);return c
def pre(c):f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;return f
def unpre(f):f=f.copy();a=f[...,3:];f[...,:3]=np.where(a>.5,f[...,:3]*255/np.maximum(a,.5),0);return f.clip(0,255).astype(np.uint8)
def gray(p):return (p[...,:3].mean(2)*.6+p[...,3]*.4).clip(0,255).astype(np.uint8)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def mid(A,B,t):
    fl=dis.calc(gray(A),gray(B),None);fl=cv2.GaussianBlur(fl,(0,0),4);h,w=fl.shape[:2];X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    return cv2.remap(A,X-fl[...,0]*t,Y-fl[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def bake(n):
    name,w,h,cols,N,at,rw,rh,ax,ay=T[n];im=cv2.imread(str(SRC/[p.name for p in SRC.glob(n+'_*')][0]));H,W=im.shape[:2]
    sx,sy,sw=STAR[n];q=W/sw;x,y,r=int(sx*q),int(sy*q),int(30*q)
    o=pop(tint(key(im,BG[n]),n),n)
    if n not in('08','09'):o[y-r:y+r,x-r:x+r,3]=0
    else:
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[x,y-r],[x+r//3,y-r//3],[x+r,y],[x+r//3,y+r//3],[x,y+r],[x-r//3,y+r//3],[x-r,y],[x-r//3,y-r//3]])],255);m=cv2.dilate(m,np.ones((5,5)))
        o[...,:3]=cv2.inpaint(o[...,:3],m,5,cv2.INPAINT_TELEA);o[...,3]=cv2.inpaint(o[...,3],m,5,cv2.INPAINT_TELEA)
    k=K[n];cw,ch=round(w*k),round(h*k);gw,gh=W/4,H/3;s=gw/rw # 원본 점/논리 점
    px,py=gw/2,gh-(h-h*ay)*s
    if n=='01':py=gh*.868
    cells=[];box=[1e9,1e9,-1e9,-1e9]
    for i in range(12):
        x0,y0=round(i%4*gw),round(i//4*gh);c=clean(o[y0:round(y0+gh),x0:round(x0+gw)].copy(),int((s*1.3)**2*3));
        if n=='06' and i in(4,5,6):c=smoke(c,(.92,.9,.8)[i-4])
        cells.append(c)
        yy,xx=np.where(c[...,3]>60)
        if len(xx):box=[min(box[0],xx.min()-px),min(box[1],yy.min()-py),max(box[2],xx.max()-px),max(box[3],yy.max()-py)]
    m=3 # 칸 가장자리 여백(논리 점)
    room=[(ax*w-m)*s,(ay*h-(0 if n in('06','01') else m))*s,(w-ax*w-m)*s,(h-ay*h-m)*s];fit=min(1,room[0]/-box[0],room[1]/-box[1],room[2]/box[2],room[3]/max(1,box[3]))
    z=k/s*fit;print(n,name,'맞춤',round(fit,3),[round(v/s,1) for v in box],'한 점',round(1/z,2))
    M=np.float32([[z,0,ax*cw-px*z],[0,z,ay*ch-py*z]]);big=[]
    for c in cells:
        p=pre(c);sg=max(0,(1/z-1)*.42);p=cv2.GaussianBlur(p,(0,0),sg) if sg>.25 else p;big.append(cv2.warpAffine(p,M,(cw,ch),flags=cv2.INTER_LINEAR))
    fr=[None]*N
    for i,j in enumerate(at):fr[j]=big[i]
    for j in range(N):
        if fr[j] is None:
            a=max(v for v in at if v<j);nx=[v for v in at if v>j]
            if nx:b=min(nx);t=(j-a)/(b-a);fr[j]=mid(big[at.index(a)],big[at.index(b)],t*.9)
            else:fr[j]=big[-1]*(.55 if j-a==1 else .22)
    if n=='04': # 마지막 원본 칸은 빈 그림: 시든 가지가 네 칸에 걸쳐 스러진다
        for j,al in ((20,.86),(21,.6),(22,.34),(23,.13)):fr[j]=big[10]*al
    e=np.ones((ch,cw),np.float32);r=5
    for i in range(r):
        v=(i+.0)/r;e[ch-1-i]=np.minimum(e[ch-1-i],v);e[:,i]=np.minimum(e[:,i],v);e[:,cw-1-i]=np.minimum(e[:,cw-1-i],v)
        if n not in('06','01'):e[i]=np.minimum(e[i],v)
    # 그림이 뚝 잘린 자리(원본 칸 경계)는 부드럽게 사라지게
    X=(np.arange(cw)-ax*cw)/k/fit;Y=(np.arange(ch)-ay*ch)/k/fit;sm=lambda v:np.clip(v,0,1)**1.5
    if n=='05':e*=sm((122.5-X)/12)[None].astype(np.float32)
    if n=='06':e*=sm((Y+213)/46)[:,None].astype(np.float32)
    if n=='07':e*=sm((39.6-Y)/10)[:,None].astype(np.float32)
    if n=='09':e*=sm((18.3-Y)/8)[:,None].astype(np.float32)
    if n=='02': # 터진 고리 대신 소용돌이가 검은 점으로 말려 들어가 꺼진다
        A=big[9]
        for j,(z2,an,al) in enumerate(((.84,-14,1),(.6,-34,1),(.36,-60,.95),(.16,-92,.8))):
            t=np.deg2rad(an);c1,s1=np.cos(t),np.sin(t);q=.52;R=np.float32([[c1*z2,-s1/q*z2,0],[s1*q*z2,c1*z2,0]]);ox,oy=ax*cw,ay*ch
            R[:,2]=[ox-R[0,0]*ox-R[0,1]*oy,oy-R[1,0]*ox-R[1,1]*oy];fr[18+j]=cv2.warpAffine(A,R,(cw,ch),flags=cv2.INTER_AREA)*al
        fr[22]=big[11]*1.;fr[23]=big[11]*.5
    if n in('03','05'):
        for j in range(N):
            if j>=max(at)-(2 if n=='05' else 0):f=fr[j];f*=np.clip((f[...,3:]-60)/90,0,1) # 옅은 원판은 지우고 금·조각만
    S=np.zeros((ch*-(-N//cols),cw*cols,4),np.uint8)
    # 끝이 뚝 사라지지 않게: 마지막 큰 그림이 서너 칸에 걸쳐 옅어지며 남은 조각 위로 스러진다 (칸, 원본 칸, 진하기)
    for j,i,al in {'01':((13,9,.5),(14,9,.22),(15,9,.08)),'03':((18,10,.5),(19,10,.18)),'05':((13,9,.5),(14,9,.24),(15,9,.08)),'07':((20,10,.84),(21,10,.55),(22,10,.28),(23,10,.1)),'10':((13,10,.9),(14,10,.5),(15,10,.2))}.get(n,()):
        o1=big[i]*al;f=fr[j]*(1 if n!='10' or j>13 else 0);fr[j]=f+o1*(1-f[...,3:]/255)
    if n in('01','08'):
        for f in fr:
            q,l,st,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype(np.uint8),connectivity=8);f[np.isin(l,[i for i in range(1,q) if st[i,4]<70*k*k])]=0
    for j,f in enumerate(fr):S[j//cols*ch:j//cols*ch+ch,j%cols*cw:j%cols*cw+cw]=unpre(f*e[...,None])
    Image.fromarray(S[...,[2,1,0,3]]).save(OUT/(name+'.webp'),quality=78 if n=='04' else 86,method=6,alpha_quality=88);S[...,3][S[...,3]<4]=0
    import os;print('   ',S.shape[1],S.shape[0],os.path.getsize(OUT/(name+'.webp'))//1024,'KB')
    bg=np.array([58,64,56],np.float32);a=S[...,3:]/255.;v=(S[...,:3]*a+bg*(1-a)).astype(np.uint8);cv2.imwrite(f'{OUT}/v_{n}.jpg',v,[1,88])
if __name__=='__main__':
    for n in (sys.argv[1:] or T):bake(n)
