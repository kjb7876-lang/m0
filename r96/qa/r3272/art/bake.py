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
    elif n=='06':g=np.minimum(g,(r+b)*.5+4);r=np.minimum(r,b)
    elif n=='03':r=np.minimum(r,g*.72+np.maximum(0,np.minimum(g,b)-170)*.95);b=np.minimum(b,g*1.5+30)
    elif n=='04':r=np.minimum(r,g*.6+np.maximum(0,g-150));b=np.clip(b,g*.88,g*1.06)
    elif n=='08':r=np.minimum(r,g*.8+np.maximum(0,g-150)*1.1);b=np.clip(b,g*.8,g*1.14)
    elif n in('05','07'):b=np.minimum(b,np.minimum(r,g)*.97)
    elif n=='09':r=np.clip(r,g*1.13,g*1.24);b=np.minimum(b,g*.95)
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
def retouch(im,n):
    # R3273 심사: 미카엘라 7칸의 엉킨 깃털 둘('7'처럼 읽힘)과 만개 칸 꽃 위 'ㄱ' 깃털을 원본에서 지운다 (원본 점 자리, 기둥 위는 한 바퀴 위 그림으로 메움)
    if n!='01':return im
    g=im[8,8].tolist();P=lambda *a:np.array([a],np.int32).reshape(-1,1,2)
    ox,oy=1168+190,584+210;q=lambda L:P(*[(ox+x/6,oy+y/6) for x,y in L]);src=im;im=im.copy()
    for x,y,L in((1752,584,[(136,153),(192,153),(192,200),(198,210),(180,218),(172,227),(146,245),(136,245)]),(0,1168,[(130,155),(190,155),(190,185),(177,200),(181,213),(166,222),(146,232),(122,241),(117,235)]),(584,1168,[(138,176),(192,176),(192,208),(176,216),(186,244),(168,246),(140,250),(115,250),(113,238)])):cv2.fillPoly(im,[P(*[(x+u,y+v) for u,v in L])],g) # R3274: 만개·흩어짐 칸 왼쪽 위, 꽃잎 둘과 깃털 둘이 엉킨 뭉치
    cv2.fillPoly(im,[q([(66,396),(110,310),(200,262),(375,258),(392,292),(318,330),(312,490),(284,496),(252,440),(222,560),(180,540),(196,400)])],g)
    m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[q([(434,330),(500,305),(610,298),(640,250),(712,118),(748,130),(735,220),(670,330),(610,385),(720,382),(806,425),(720,452),(600,480),(520,480),(505,455),(556,392),(480,392),(440,370)])],255)
    v=lambda L:P(*[(584+230+x/5,1168+160+y/5) for x,y in L]);cv2.fillPoly(im,[v([(262,90),(560,205),(560,280),(446,280),(446,425),(424,440),(421,560),(400,556),(366,552),(362,430),(346,405),(346,225)])],g)
    cv2.fillPoly(m,[v([(370,556),(402,548),(446,625),(446,695),(408,690),(384,625)])],255)
    u=m.copy();u[:1100]=0;out=cv2.inpaint(im,u,4,cv2.INPAINT_TELEA) # 꽃 위 끝자락만 둘레 색으로
    d=61;w=cv2.GaussianBlur(cv2.dilate(m-u,np.ones((3,3))).astype(np.float32),(0,0),1.1)[...,None]/255 # 기둥은 한 바퀴 위(61점)의 가시 덩굴·금을 그대로 옮긴다
    out=out*(1-w)+np.roll(im,d,0)*w
    b=np.zeros_like(m);cv2.fillPoly(b,[q([(150,268),(262,244),(330,244),(425,330),(425,440),(330,446),(272,458),(150,410)])],255);w=cv2.GaussianBlur(b.astype(np.float32),(0,0),.9)[...,None]/255 # 깃털에 가렸던 왼쪽 굽이도 위 굽이(108점)로 잇는다
    return (out*(1-w)+np.roll(src,(108,1),(0,1))*w).astype(np.uint8)
def trim(c,s):
    # R3273 서하: 금은 얼음 안에서만. 밝은 얼음을 메운 덩어리에서 벗어난 어두운 획은 지운다
    a=c[...,3];L=c[...,:3].astype(np.float32)@np.array([.114,.587,.299],np.float32);ice=((a>120)&(L>118)).astype(np.uint8);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    ice=cv2.morphologyEx(ice,cv2.MORPH_CLOSE,E(round(3.6*s)));z=cv2.copyMakeBorder(ice,1,1,1,1,cv2.BORDER_CONSTANT);cv2.floodFill(z,None,(0,0),2);ice=(z[1:-1,1:-1]!=2).astype(np.uint8);ice=cv2.dilate(ice,E(round(1.1*s)));f=cv2.GaussianBlur(ice.astype(np.float32),(0,0),.4*s);c[...,3]=(a*np.where(L<100,np.clip(f*1.6-.3,0,1),1)).astype(np.uint8);return c
def noise(h,w,q,seed):return cv2.resize(np.random.default_rng(seed).random((h//q+2,w//q+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
RING={3:([[(115,83),(119,98),(125,112)],[(112,128),(117,146),(134,163),(152,177),(181,188),(200,201)],[(457,184),(474,176),(492,159)]],[[(113,94),(137,107)],[(118,170),(137,160)],[(170,190),(190,181)],[(466,174),(482,180)]]),
4:([[(160,75),(140,86),(121,93),(124,102),(129,110)],[(119,133),(124,149),(140,159),(152,165),(157,171),(177,182),(204,191)],[(312,203),(356,202),(387,198),(412,190),(440,187),(465,179),(481,171),(496,156),(507,138)],[(500,85),(511,97),(516,112)]],[[(113,96),(140,110)],[(138,164),(153,155)],[(172,188),(196,179)],[(356,190),(356,212)],[(409,184),(413,212)],[(455,176),(484,181)]]),
5:([[(153,72),(137,78),(119,91)],[(115,132),(121,147),(134,154)],[(153,160),(159,175),(174,184),(194,190)],[(312,204),(359,204),(387,200),(418,195)],[(395,197),(418,184),(439,177)],[(473,175),(484,165),(499,148),(509,129),(509,109)]],[[(356,190),(356,214)],[(409,182),(413,214)],[(176,186),(196,179)],[(459,174),(484,181)]])}
def fix(c,n,i,s):
    # R3274 다시 그린 네 장(05b·06b·09b·10b)의 남은 흠. c: 바탕을 지운 원본 칸(BGRA), s: 원본 점/논리 점
    h,w=c.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);f=c.astype(np.float32)
    if n=='05': # 오른쪽 불길이 칸 끝에서 곧게 잘렸다: 들쭉날쭉한 먹 테를 두른 불꽃 끝으로 다듬는다
        lim=w*.902-(np.clip(noise(h,1,15,7+i)[:,:1],0,1)*26+np.clip(noise(h,1,5,40+i)[:,:1],0,1)*9);d=lim-X;edge=(d<4.5*s/1.8)&(f[...,3]>90)&(X>w*.8);f[...,:3][edge]=f[...,:3][edge]*.12;f[...,3]*=np.clip(d+1,0,1);o=f.astype(np.uint8)
        q,l,st,_=cv2.connectedComponentsWithStats((o[...,3]>12).astype(np.uint8),connectivity=8);o[...,3][np.isin(l,[k for k in range(1,q) if st[k,0]+st[k,2]>w*.865 and st[k,4]<900])]=0;return o
    if n=='06':
        cx,cy=w*.5,h*.765;b,g,rr=f[...,0],f[...,1],f[...,2]
        if i in RING:# 땅을 두른 옅은 고리 선은 도형처럼 보인다: 손으로 딴 자리만 지우고, 가로지르던 금은 다시 이어 준다
            P=lambda L:np.array([[(x,y+277) for x,y in L]],np.int32);arc,cross=RING[i];m=np.zeros((h,w),np.uint8);ink=m.copy();[cv2.polylines(m,P(L),False,255,11,cv2.LINE_AA) for L in arc];[cv2.polylines(ink,P(L),False,255,4,cv2.LINE_AA) for L in cross]
            keep=f[...,:3].max(2)<70;f[...,3]*=1-m/255.*~keep;k=(ink/255.)[...,None];f[...,:3]=f[...,:3]*(1-k)+np.float32([34,16,12])*k;f[...,3]=np.maximum(f[...,3],ink)
        if i in(5,6,7):# 연기 속의 파란 네모 조각은 연기 빛으로, 검은 네모 구멍은 둘레로 메움
            m=np.maximum(np.clip((b-np.maximum(rr,g)-46)/30,0,1),np.clip((np.minimum(b,g)-rr-14)/18,0,1)*(b>90))*(Y<cy-h*(.17 if i==5 else .12));v=(b*.3+g*.4+rr*.3)*.8;f[...,:3]=f[...,:3]*(1-m[...,None])+np.dstack([v*1.5,v*1.02,v*.96])*m[...,None]
            H={5:((175,140,15),(175,168,13),(168,240,13),(140,140,11)),6:((162,146,15),(187,158,12),(169,170,12),(148,150,10),(195,217,11),(285,96,23),(134,140,10),(107,230,14),(156,279,13),(415,157,16))}.get(i,())
            m=np.zeros((h,w),np.uint8)
            for x,y,q in H:cv2.circle(m,(x+40,y+100),q,255,-1)
            o=f.clip(0,255).astype(np.uint8)
            if H:o[...,:3]=cv2.inpaint(o[...,:3],m,6,cv2.INPAINT_TELEA);o[...,3]=cv2.inpaint(o[...,3],m,6,cv2.INPAINT_TELEA)
            return o
    if n=='09': # 바탕빛이 밴 풀빛 조각을 흙빛으로, 얼굴의 흰빛은 바람과 같은 뼛빛으로 눌러 가면이 아니라 바람에 떠오른 얼굴로
        v=f[...,:3].max(2);v=np.where(v>150,150+(v-150)*.62,v);m=f[...,:3].max(2)+1e-3;b,g,rr=[f[...,k]/m*v for k in range(3)];g=np.minimum(g,rr*.88);f[...,1]=g;f[...,2]=np.maximum(rr,g*1.12);f[...,0]=np.minimum(b,g*.86)
    if n=='10': # 풀빛으로 물든 머릿결을 누런 뼛빛으로, 칸 위 끝에서 곧게 잘린 머리카락은 길이를 들쭉날쭉하게 옅어지게, 한가운데 뚫린 점은 메움
        v=f[...,:3].max(2);f[...,2]=v;f[...,1]=np.minimum(f[...,1],v*.86);f[...,0]=np.minimum(f[...,0],v*.62);f[...,:3]*=np.where(v>90,1.18,1)[...,None];f[...,3]=255*(f[...,3]/255)**.62;t=noise(1,w,9,60+i)[:1]*46+6;f[...,3]*=np.clip((Y-t)/34,0,1)**1.2
        if i<2:m=np.clip(1.3-np.hypot((X-w*.5)/(w*.045),(Y-h*.8)/(h*.018)),0,1);f[...,:3]*=1-m[...,None];f[...,3]=np.maximum(f[...,3],m*250)
    return f.clip(0,255).astype(np.uint8)
# R3274 회오리 원본의 길게 늘어진 비명 얼굴은 널리 알려진 영화 가면과 닮아 쓰지 않는다. 얼굴 자리(cx,cy,rx,ry, 구운 칸 점)를 같은 회오리의 바람결로 모두 메운다.
FACE=[[(133,253,30,42),(174,288,19,31)],[(205,185,34,49),(123,252,19,27),(160,295,21,31)],[(192,195,39,57),(147,290,20,31)],[(175,200,40,57),(137,293,21,31)],[(152,198,40,57)],[(130,192,34,48),(167,315,17,27)],
[(130,193,32,44),(160,317,18,29)],[(192,222,30,46),(154,317,17,28)],[(168,230,30,44),(150,312,17,28)],[(143,228,26,39),(185,255,24,34)],[(125,222,26,38),(167,258,24,34)],[(148,258,24,36)]]
def faceless(big):
    ell=lambda sh,f,g=0:cv2.ellipse(np.zeros(sh,np.uint8),(f[0],f[1]),(f[2]+g,f[3]+g),0,0,360,255,-1);h,w=big[0].shape[:2];rgb=[unpre(p) for p in big]
    busy=[(np.maximum.reduce([ell((h,w),f,1) for f in FACE[i]]) if FACE[i] else np.zeros((h,w),np.uint8))|((rgb[i][...,3]<235)*255).astype(np.uint8) for i in range(12)];out=[]
    for b in busy:b[:142]|=1;b[355:]|=1 # 위 테와 발치는 결이 다르다
    for i,c in enumerate(rgb):
        im=c[...,:3].copy();a=c[...,3].copy();todo=busy[i]&254
        for f in sorted(FACE[i],key=lambda f:-f[2]):
            x0,x1,y0,y1=max(0,f[0]-f[2]-12),min(w,f[0]+f[2]+12),max(0,f[1]-f[3]-12),min(h,f[1]+f[3]+12);m=ell((h,w),f)[y0:y1,x0:x1];ring=((ell((h,w),f,11)[y0:y1,x0:x1]>0)&(todo[y0:y1,x0:x1]==0)).astype(np.uint8);best=None
            for j in range(12): # 둘레가 가장 비슷하게 이어지는, 얼굴 없는 바람결을 열두 칸에서 찾는다
                d=cv2.matchTemplate(cv2.GaussianBlur(rgb[j][...,:3],(0,0),1.2).astype(np.float32),cv2.GaussianBlur(im,(0,0),1.2)[y0:y1,x0:x1].astype(np.float32),cv2.TM_SQDIFF,mask=np.dstack([ring]*3).astype(np.float32))
                need=(m>0)&(a[y0:y1,x0:x1]>200);bad=cv2.matchTemplate((busy[j]>0).astype(np.float32),need.astype(np.float32),cv2.TM_CCORR);d=d+bad*4e5;d[~np.isfinite(d)]=1e18;_,_,at,_=cv2.minMaxLoc(-d);at=np.unravel_index(np.argmin(d),d.shape);v=d[at]
                if best is None or v<best[0]:best=(v,j,at)
            _,j,(Y,X)=best;src=rgb[j][Y:Y+y1-y0,X:X+x1-x0,:3];wt=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))).astype(np.float32)/255,(0,0),1.6)[...,None]
            dst=im[y0:y1,x0:x1].astype(np.float32);lo=lambda q:cv2.GaussianBlur(q,(0,0),14);rr=ring[...,None].astype(np.float32);shift=(lo((dst-src)*rr)/np.maximum(lo(np.dstack([rr]*3)),.02)).mean(2,keepdims=True).clip(-22,22);im[y0:y1,x0:x1]=(dst*(1-wt)+(src+shift)*wt).clip(0,255).astype(np.uint8);todo[y0:y1,x0:x1][m>0]=0
        z=cv2.copyMakeBorder((a>60).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT);cv2.floodFill(z,None,(0,0),2);z=z[1:-1,1:-1] # 눈구멍으로 뚫려 있던 자리도 막는다
        for f in FACE[i]:a[(ell((h,w),f)>0)&(z!=2)]=255
        im[...,1]=np.minimum(im[...,1],im[...,2]*.86);im[...,0]=np.minimum(im[...,0],im[...,1]*.84) # 메운 자리도 같은 흙빛
        out.append(pre(np.dstack([im,a])))
    return body(out)
def body(big):
    # 메운 이음매가 보이던 칸은 깨끗한 세 칸(9·11·12)의 몸통을 통째로 옮겨 입힌다: 줄마다 가운데와 너비를 맞추고, 칸이 갈수록 결을 위로 밀어 감겨 오르게 한다. 위 테와 발치는 제 칸 그대로
    h,w=big[0].shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);Y0,Y1=146,346
    def side(p):
        a=p[...,3]>128;l=np.array([np.argmax(r) if r.any() else w/2 for r in a],np.float32);r=np.array([w-1-np.argmax(r[::-1]) if r.any() else w/2 for r in a],np.float32);g=lambda v:cv2.GaussianBlur(v[None],(0,0),11)[0];return g((l+r)/2),np.maximum(g(r-l),1)
    S=[side(p) for p in big];clean=[8,10,11];out=[]
    for i,p in enumerate(big):
        if i in clean:out.append(p);continue
        k=clean[i%3];up=(i//3)*9-9;yb=np.clip((yy-Y0)/(Y1-Y0),0,1);sy=yy+up*np.sin(np.pi*yb)
        c0,w0=S[i];c1,w1=S[k];q=lambda v:np.interp(sy.ravel(),np.arange(h),v).reshape(h,w).astype(np.float32)
        t=(xx-c0[:,None])/w0[:,None];m=cv2.remap(big[k],q(c1)+t*q(w1),sy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,255)
        n=noise(1,w,7,i)[0]*10-5;wt=(np.clip((yy-Y0-n)/7+.5,0,1)*np.clip((Y1-yy+n)/16+.5,0,1))[...,None];out.append(p*(1-wt)+m*wt)
    return out
def rightflame(p,i):
    # R3274 헌터 원본은 오른쪽 끝 불길이 칸에서 잘렸다: 걷어내고 같은 칸 왼쪽 끝 불길을 뒤집어 조금 키워 세운다 (구운 칸 점)
    h,w=p.shape[:2];poly=lambda L,b:cv2.GaussianBlur(cv2.fillPoly(np.zeros((h,w),np.uint8),[np.array(L,np.int32)],255).astype(np.float32)/255,(0,0),b)[...,None]
    take=poly([(0,82),(70,82),(80,138),(108,176),(116,216),(0,216)],1.5);gone=poly([(253,0),(253,132),(277,140),(283,206),(w,206),(w,0)] if i<7 else [(253,0),(253,118),(296,130),(300,182),(w,182),(w,0)],1.2)
    z,fx,fy,tx,ty=1.16,78,204,290,194;o=p*(1-gone);return (lambda q:o+q*(1-o[...,3:]/255))(cv2.warpAffine(p*take,np.float32([[-z,0,tx+z*fx],[0,z,ty-z*fy]]),(w,h),flags=cv2.INTER_LINEAR))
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
    o=pop(tint(key(retouch(im,n),BG[n]),n),n)
    if n not in('08','09'):o[y-r:y+r,x-r:x+r,3]=0
    else:
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[x,y-r],[x+r//3,y-r//3],[x+r,y],[x+r//3,y+r//3],[x,y+r],[x-r//3,y+r//3],[x-r,y],[x-r//3,y-r//3]])],255);m=cv2.dilate(m,np.ones((5,5)))
        o[...,:3]=cv2.inpaint(o[...,:3],m,5,cv2.INPAINT_TELEA);o[...,3]=cv2.inpaint(o[...,3],m,5,cv2.INPAINT_TELEA)
    k=K[n];cw,ch=round(w*k),round(h*k);gw,gh=W/4,H/3;s=gw/rw # 원본 점/논리 점
    px,py=gw/2,gh-(h-h*ay)*s
    if n=='01':py=gh*.868
    if n=='10':py=gh*.8 # 다시 그린 10b 는 밑그림(REF_10b)의 기준점을 따른다
    cells=[];box=[1e9,1e9,-1e9,-1e9]
    for i in range(12):
        x0,y0=round(i%4*gw),round(i//4*gh);c=clean(fix(o[y0:round(y0+gh),x0:round(x0+gw)].copy(),n,i,s),int((s*1.3)**2*3));
        if n=='03':c=clean(trim(c,s),int((s*1.3)**2*3))
        cells.append(c)
        yy,xx=np.where(c[...,3]>60)
        if len(xx):box=[min(box[0],xx.min()-px),min(box[1],yy.min()-py),max(box[2],xx.max()-px),max(box[3],yy.max()-py)]
    m=3 # 칸 가장자리 여백(논리 점)
    room=[(ax*w-m)*s,(ay*h-(0 if n in('06','01') else m))*s,(w-ax*w-m)*s,(h-ay*h-m)*s];fit=min(1,room[0]/-box[0],room[1]/-box[1],room[2]/box[2],room[3]/max(1,box[3]))
    z=k/s*fit;print(n,name,'맞춤',round(fit,3),[round(v/s,1) for v in box],'한 점',round(1/z,2))
    M=np.float32([[z,0,ax*cw-px*z],[0,z,ay*ch-py*z]]);big=[]
    for c in cells:
        p=pre(c);sg=max(0,(1/z-1)*.42);p=cv2.GaussianBlur(p,(0,0),sg) if sg>.25 else p;big.append(cv2.warpAffine(p,M,(cw,ch),flags=cv2.INTER_LINEAR))
    if n=='09':big=faceless(big)
    if n=='05':big=[rightflame(p,i) if 4<=i<=8 else p for i,p in enumerate(big)]
    fr=[None]*N
    for i,j in enumerate(at):fr[j]=big[i]
    for j in range(N):
        if fr[j] is None:
            a=max(v for v in at if v<j);nx=[v for v in at if v>j]
            if nx:b=min(nx);t=(j-a)/(b-a);fr[j]=mid(big[at.index(a)],big[at.index(b)],t*.9)
            else:fr[j]=big[-1]*(.55 if j-a==1 else .22)
    if n=='01':fr[7]=big[6] # 금 간 기둥은 사이 칸을 지어내면 덩굴이 일그러진다 → 그대로 한 칸 더
    if n=='06': # 연기가 덩어리로 쪼개지던 칸: 앞 칸의 큰 연기가 바깥부터 해지며 가는 연기 가닥으로 넘어간다
        yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32);up=np.clip((ay*ch-yy)/(ch*.05)-1.2,0,1);far=np.hypot((xx-ax*cw)/(cw*.3),(yy-ay*ch*.72)/(ch*.33));tx=cv2.GaussianBlur(noise(ch,cw,26,5),(0,0),5)*.8+.35
        for j,base,t,al in((9,8,.62,.92),(10,8,.86,.72),(11,8,1.1,.36)):
            m=np.clip((tx-far*.62-(t-.62)*.9+.12)*2.6,0,1)*up*al;q=big[6]*m[...,None];fr[j]=big[base]*1.+q*(1-big[base][...,3:]/255) if j>9 else q+big[base]*(1-q[...,3:]/255)
    if n=='10': # 가는 머리카락은 사이 칸을 지어내면 구불거린다 → 앞 그림을 발끝을 축으로 살짝 기울여 한 칸 더
        for j,i,t in((7,6,.035),(10,8,-.035),(12,9,.04)):fr[j]=cv2.warpAffine(big[i],np.float32([[1,-t,t*ay*ch],[0,1,0]]),(cw,ch))
    if n=='04': # 마지막 원본 칸은 빈 그림: 시든 가지가 네 칸에 걸쳐 스러진다
        for j,al in ((20,.86),(21,.6),(22,.34),(23,.13)):fr[j]=big[10]*al
    e=np.ones((ch,cw),np.float32);r=5
    for i in range(r):
        v=(i+.0)/r;e[ch-1-i]=np.minimum(e[ch-1-i],v);e[:,i]=np.minimum(e[:,i],v);e[:,cw-1-i]=np.minimum(e[:,cw-1-i],v)
        if n not in('06','01'):e[i]=np.minimum(e[i],v)
    # 그림이 뚝 잘린 자리(원본 칸 경계)는 부드럽게 사라지게
    X=(np.arange(cw)-ax*cw)/k/fit;Y=(np.arange(ch)-ay*ch)/k/fit;sm=lambda v:np.clip(v,0,1)**1.5
    if n=='06':e*=sm((Y+213)/46)[:,None].astype(np.float32)
    if n=='07':e*=sm((39.6-Y)/10)[:,None].astype(np.float32)
    if n=='09':e*=sm((18.3-Y)/8)[:,None].astype(np.float32)
    if n=='02': # R3274: 사이 칸이 지어낸 '반쯤 부서진 해' 대신 앞 그림이 살짝 오므라들고, 소용돌이 한가운데 깨알 구멍은 짙은 보라로 메운다
        fr[16]=cv2.warpAffine(big[8],np.float32([[.95,0,.05*ax*cw],[0,.95,.05*ay*ch]]),(cw,ch),flags=cv2.INTER_AREA);yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32)
        def plug(f,q=1):
            d=np.clip(1.6-np.hypot((xx-ax*cw)/(cw*.075*q),(yy-ay*ch)/(ch*.055*q)),0,1)[...,None]*250;return f+np.concatenate([np.full(f.shape[:2]+(3,),(52,14,34),np.float32),np.full(f.shape[:2]+(1,),255,np.float32)],2)*(d/255)*(1-f[...,3:]/255)
        big[9]=plug(big[9])
        for j in range(8,18):fr[j]=plug(fr[j])
    if n=='02': # 터진 고리 대신 소용돌이가 검은 점으로 말려 들어가 꺼진다
        A=big[9]
        for j,(z2,an,al) in enumerate(((.88,-10,1),(.72,-24,1),(.56,-42,1),(.41,-64,.95),(.28,-90,.88),(.17,-120,.7))):
            t=np.deg2rad(an);c1,s1=np.cos(t),np.sin(t);q=.52;R=np.float32([[c1*z2,-s1/q*z2,0],[s1*q*z2,c1*z2,0]]);ox,oy=ax*cw,ay*ch
            R[:,2]=[ox-R[0,0]*ox-R[0,1]*oy,oy-R[1,0]*ox-R[1,1]*oy];fr[18+j]=cv2.warpAffine(A,R,(cw,ch),flags=cv2.INTER_AREA)*al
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
