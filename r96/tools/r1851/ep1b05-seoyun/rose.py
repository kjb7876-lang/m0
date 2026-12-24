"""바닥에 둥글게 퍼진 치맛자락(RS): 뒤 공격 원화(BA)의 부챗살 치마를 허리를 중심으로 한 바퀴 돌려 펴고 바닥 각도로 눕힌다.
새로 그린 것이 아니라 원화의 천이다. 앞쪽 반은 원화의 치마, 뒤쪽 반은 그것을 뒤집어 어둡게 한 것."""
import numpy as np,cv2
from PIL import Image
A='/tmp/b2/24/art/'
def body():
    """손가방·구두를 떼고 밑을 메운 치마(이미 잘라 둔 body_BA 조각)"""
    import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/24'];import eng;C=eng.conf(24);p=eng.pieces(C,['BA'])['body_BA'];o=np.zeros((1024,1024,4),np.float32);im=np.asarray(p['im']).astype(np.float32);x,y=int(round(p['x0'])),int(round(p['y0']));h,w=im.shape[:2]
    y0,x0=max(y,0),max(x,0);o[y0:min(y+h,1024),x0:min(x+w,1024)]=im[y0-y:min(y+h,1024)-y,x0-x:min(x+w,1024)-x];return o
def make(c=(490.,505.),f0=-132.5,f1=-42.5,W=900,flat=.33,far=.86):
    a=body();al=a[...,3]/255;H,Wd=al.shape
    M=721;ph=np.linspace(f0,f1,M);rr=np.arange(40,620,1.);R=np.zeros(M)
    for i,p in enumerate(np.radians(ph)):
        x=c[0]+np.cos(p)*rr;y=c[1]-np.sin(p)*rr;ok=(x>1)&(x<Wd-2)&(y>1)&(y<H-2);v=np.zeros_like(rr);v[ok]=al[y[ok].astype(int),x[ok].astype(int)];R[i]=rr[np.where(v>.5)[0].max()] if (v>.5).any() else 60
    Rs=cv2.GaussianBlur(np.pad(R,150,mode='edge')[None].astype(np.float32),(0,0),42)[0][150:-150]
    s=2;N=W*s;yy,xx=np.mgrid[0:N,0:N].astype(np.float32);u=(xx+.5)/N*2-1;v=1-(yy+.5)/N*2;r=np.hypot(u,v);th=np.degrees(np.arctan2(v,u))      # 0=오른쪽, 90=뒤
    near=v<0;t=np.where(near,(th+180)/180,1-th/180*1.)            # 0=왼쪽 … 1=오른쪽
    t=np.where(near,t,1-th/180);t=np.clip(t,0,1);t=t+.035*np.sin(t*np.pi*3+1.)*np.sin(np.pi*t)*np.where(near,1,-1)
    fi=np.radians(f0+(f1-f0)*t);Rr=np.interp(t.ravel(),np.linspace(0,1,M),Rs).reshape(r.shape);wob=1+.045*np.sin(np.radians(th)*5+.7)+.03*np.sin(np.radians(th)*8+2.)
    rad=np.maximum(r*wob*1.07*Rr,36);X=(c[0]+np.cos(fi)*rad).astype(np.float32);Y=(c[1]-np.sin(fi)*rad).astype(np.float32)
    pm=np.dstack([a[...,:3]*al[...,None],al*255]);o=cv2.remap(pm,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    k=np.where(near,1.,.80-.10*np.clip(v,0,1))*np.clip(.60+.55*r,0,1.);o[...,:3]*=k[...,None]      # 뒤쪽과 가운데는 어둡다
    h=int(W*flat);top=cv2.resize(o[:N//2],(W,int(h/2*far)),interpolation=cv2.INTER_AREA);bot=cv2.resize(o[N//2:],(W,int(h/2*(2-far))),interpolation=cv2.INTER_AREA);f=np.concatenate([top,bot])
    out=np.zeros((1024,1024,4),np.float32);y0=700-top.shape[0];x0=512-W//2;out[y0:y0+len(f),x0:x0+W]=f;m=out[...,3:]/255;rgb=np.where(m>.02,out[...,:3]/np.maximum(m,1e-3),0)
    out=np.dstack([np.clip(rgb,0,255),np.clip((m[...,0]-.12)/.76,0,1)*255]).astype(np.uint8);Image.fromarray(out).save(A+'RS.png');return out
if __name__=='__main__':
    o=make().astype(np.float32);b=np.array([75,72,78.]);m=o[...,3:]/255;v=o[...,:3]*m+b*(1-m);Image.fromarray(v[480:940].clip(0,255).astype(np.uint8)).save('/tmp/b2/look/24-rose.jpg',quality=92)
