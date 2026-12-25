"""철퇴 한 자루(W): SR 원화의 철퇴에서 가시에 가린 자루와 주먹 속 자루를 같은 자루 결로 잇고, 시계 바늘은 떼어 따로 단다."""
from paths32 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG,numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
def build():
    a=SG.sharp(SG.art('SR'),.55,1.3);z=np.load(OUT9+'/SR_lab.npz');A=[str(x) for x in z['n']];own=z['l']==A.index('wpn');H,W=own.shape;yy,xx=np.mgrid[:H,:W].astype(np.float32)
    ax=lambda x:281.5+(x-400)*(258.5-281.5)/(540-400)      # 자루의 가운데 줄
    s=yy-ax(xx);o=a.copy();m=own&(xx<540)
    # 자루: 깨끗한 토막(492~532)을 앞뒤로 되풀이해 붙인다
    def paste(x0,x1,dx):
        nonlocal o,m
        q=(xx>=x0)&(xx<x1)&(np.abs(s)<=13.5);sx,sy=xx-dx,yy-(ax(xx)-ax(xx-dx));c=cv2.remap(a.astype(np.float32),sx,sy,cv2.INTER_CUBIC);k=q&(c[...,3]>150)&(np.abs(s)<=13);o[k]=c[k];m|=k
    paste(446,496,-40);paste(528,570,40);paste(566,586,76)
    m&=~((xx>444)&(np.abs(s)>12.6))
    # 자루 끝 쇠촉: 주먹 밖으로 나온 촉을 자루 끝에 옮겨 붙인다
    P=np.zeros((H,W),np.uint8);cv2.fillPoly(P,[np.array([(602,250),(608,245),(620,242),(631,238),(630,243),(620,251),(608,258),(602,259)],np.int32)],1);sx,sy=xx+20,yy-3.4;c=cv2.remap(a.astype(np.float32),sx,sy,cv2.INTER_CUBIC);l=cv2.remap(P.astype(np.float32),sx,sy,cv2.INTER_LINEAR);k=(l>.5)&(c[...,3]>150);o[k]=c[k];m|=k
    q=(xx>=572)&(xx<=588)&(np.abs(s)<=13.2);e=np.clip((np.abs(s)-6)/7,0,1);r=np.array([142,120,92],np.float32)*(1-.66*e[...,None])*np.clip(1.25-np.abs(xx-579)/9,.3,1.)[...,None]*np.clip(1.15-(s+6)/26,.55,1.15)[...,None];o[q,:3]=r[q];o[q,3]=255;m|=q      # 촉을 물린 쇠고리(자루 다른 고리와 같은 빛깔)
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0;n,L,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));m=L==(1+st[1:,4].argmax());i=edt(~(m&(o[...,3]>200)),return_distances=False,return_indices=True);h=m&(o[...,3]<=200);o[h]=o[i[0][h],i[1][h]];o[...,3]=np.where(m,255,0);return o,m
def hands(o,cx=283.5,cy=276.5):
    """그려진 두 바늘을 지우고 짧은 바늘만 다시 그린다. 긴 바늘은 needle() 이 따로 만든다"""
    im=np.clip(o[...,:3],0,255).astype(np.uint8);k=np.zeros(im.shape[:2],np.uint8);cv2.line(k,(281,278),(241,242),255,11);cv2.line(k,(int(cx),int(cy)),(305,242),255,9);cv2.circle(k,(int(cx),int(cy)),11,255,-1);q=cv2.inpaint(im,k,5,cv2.INPAINT_TELEA).astype(np.float32);o=o.copy();o[...,:3]=q
    n=bar((cx,cy),118,29,5.2,3.2,im.shape[:2]);o[...,:3]=o[...,:3]*(1-n[...,3:])+n[...,:3]*n[...,3:];return o
def bar(c,deg_,L,w0,w1,shape,tail=9.,hub=0.):
    """시계 바늘 하나: 가운데는 밝은 놋쇠, 둘레는 먹선"""
    H,W=shape;yy,xx=np.mgrid[:H,:W].astype(np.float32);t=np.radians(deg_);d=np.array([np.cos(t),-np.sin(t)]);u=(xx-c[0])*d[0]+(yy-c[1])*d[1];v=-(xx-c[0])*d[1]+(yy-c[1])*d[0];k=np.clip(u/L,0,1);hw=np.where(u>L*.72,w1*1.5*np.clip((L-u)/(L*.28),0,1),(w0+(w1-w0)*k)*.5+.4)
    q=np.where(u<0,hw-np.abs(v)-np.maximum(-u-tail,0)*2,np.minimum(hw-np.abs(v),(L-u)*.6));
    if hub:q=np.maximum(q,hub-np.hypot(u,v))
    a=np.clip(q+1.9,0,1);f=np.clip(q+.35,0,1)[...,None];b=np.array([212,188,142],np.float32)*(1-.30*np.clip(v/3+.3,0,1))[...,None];return np.dstack([b*f+np.array([18,14,16],np.float32)*(1-f),a])
def needle(cx=283.5,cy=276.5):
    """따로 도는 긴 바늘 조각(시계 가운데에서 위를 가리킴)"""
    n=bar((cx,cy),90,45,5.0,3.4,(1024,1024),tail=13.,hub=6.5);y0,y1,x0,x1=int(cy)-52,int(cy)+22,int(cx)-14,int(cx)+15;im=n[y0:y1,x0:x1].copy();im[...,3]*=255;return dict(n='tick_W',PX=352.,x0=x0,y0=y0,im=im.astype(np.float32),h=np.zeros(im.shape[:2],np.float32),u=np.zeros(im.shape[:2],np.float32),A=None,B=None)
if __name__=='__main__':
    from PIL import Image
    o,m=build();h=hands(o);T=[]
    for q in(o,h):b=q.copy();b[...,:3]=np.where(m[...,None],b[...,:3],(92,96,104));T.append(Image.fromarray(np.clip(b[150:420,130:660,:3],0,255).astype(np.uint8)).resize((1000,509),3))
    n=needle();b=np.where(m[...,None],h[...,:3],(92,96,104));al=n['im'][...,3:]/255;Y,X=n['y0'],n['x0'];b[Y:Y+al.shape[0],X:X+al.shape[1]]=b[Y:Y+al.shape[0],X:X+al.shape[1]]*(1-al)+n['im'][...,:3]*al;T[0]=Image.fromarray(np.clip(b[150:420,130:660],0,255).astype(np.uint8)).resize((1000,509),3)
    W=Image.new('RGB',(2000,509));W.paste(T[0],(0,0));W.paste(T[1],(1000,0));W.save(OUT9+'/_wp.jpg',quality=92)
