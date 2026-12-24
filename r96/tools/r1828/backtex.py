"""기둥의 뒷면 그림: 뒤 원화(wu0)를 앞 원화 자리에 맞춘 것(regb.py → backart.npz)에, 식어 가는 금의 속불을 옅게 되살린다. 팔·해골이 걸쳐 있던 자리는 앞 기둥의 메운 결을 쓴다"""
from paths28 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import gaussian_filter
g_=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
st=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def noise(H,W,s,seed):
    r=np.random.RandomState(seed);a=g_(r.rand(H,W).astype(np.float32),s);return np.clip((a-a.mean())/(a.std()*2.6)+.5,0,1)
def back(p,lava,cool):
    """p: 기둥 조각(원화 칸), lava: 금 가림(0~1), cool: 붉은빛을 거둔 앞 기둥. 돌려주는 것: 식은 기둥(불씨 없음), 속불이 남은 기둥, 속불 가림"""
    im=np.clip(p['im'],0,255).astype(np.float32);H,W=im.shape[:2];x0,y0=p['x0'],p['y0'];A=np.asarray(Image.open(ART9+'/id0.png').convert('RGBA')).astype(np.float32);B=np.load(OUT9+'/backart.npz')['im'].astype(np.float32)
    def cut(a):
        o=np.zeros((H,W,4),np.float32);X0,Y0=max(x0,0),max(y0,0);X1,Y1=min(x0+W,a.shape[1]),min(y0+H,a.shape[0]);o[Y0-y0:Y1-y0,X0-x0:X1-x0]=a[Y0:Y1,X0:X1];return o
    a,b=cut(A),cut(B);made=(np.abs(a[...,:3]-im[...,:3]).max(-1)>14)|(a[...,3]<200);made=cv2.morphologyEx(made.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));made=made*(lava<.05);made=cv2.dilate(made,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));made=cv2.morphologyEx(made,cv2.MORPH_CLOSE,np.ones((9,9)))
    ok=cv2.erode((b[...,3]>235).astype(np.uint8),np.ones((5,5)));w=g_(((made==0)&(ok>0)).astype(np.float32),1.8);w=np.clip(w*1.6-.5,0,1)[...,None]
    c=b[...,:3];o=c*w+cool*(1-w)
    # 속불: 앞 원화의 금에서 가장 밝던 가운데 줄만, 군데군데 짙고 옅게
    G=im[...,1];core=np.clip((G-58)/100,0,1)*(lava>.3)*(im[...,3]>200);core=np.clip(g_(core,1.0)*1.25,0,1);n=.30+.70*noise(H,W,15,5);f=noise(H,W,3.2,9);k=np.clip(core*n*(.62+.6*f),0,1);yy=np.linspace(0,1,H)[:,None];k=k*(.72+.28*yy)
    s=np.array([0,.3,.6,1.]);C=np.array([[92,24,14],[142,38,16],[186,60,20],[226,104,34.]]);e=np.stack([np.interp(k,s,C[:,i]) for i in range(3)],-1);m=st(.05,.42,k)[...,None]
    h=np.clip(g_(lava*n,9.)*1.9,0,1)[...,None];l=(o@np.array([.3,.59,.11],np.float32))[...,None];lit=o*(1+.10*h)+h*np.clip(l/95.,.12,1.2)*np.array([30,8,3.]);lit=lit*(1-m)+e*m
    return np.clip(o,0,255),np.clip(lit,0,255),k
if __name__=='__main__':
    import pcs as PCS;p=PCS.one('tr')[1];I=np.clip(p['im'],0,255).astype(np.float32);rgb=I[...,:3];RB=(rgb[...,0]-rgb[...,2])/255.;rr=rgb[...,0]/255.
    lava=g_(np.clip((RB-.20)/.16,0,1)*np.clip((rr-.34)/.16,0,1),.8);halo=np.clip(g_(lava,13)*2.6,0,1);warm=np.clip((RB-.05)/.12,0,1)*(1-lava);lum=rgb@np.array([.30,.59,.11],np.float32)
    k=np.clip(lum/150.,0,1);c=np.stack([22+36*k,16+20*k,15.5+17*k],-1);o=rgb*(1-lava[...,None])+c*lava[...,None];g=lum[...,None]*np.array([.98,.99,1.02]);w=np.clip(warm,0,1)[...,None];cool=o*(1-w)+(g*.96)*w
    o,e,k=back(p,lava,cool);al=I[...,3:]/255;bg=np.array([84,82,90.]);v=np.concatenate([rgb*al+bg*(1-al),o*al+bg*(1-al),(e*al+bg*(1-al))[:,::-1]],1);Image.fromarray(np.clip(v,0,255).astype(np.uint8)).resize((int(v.shape[1]*1.6),int(v.shape[0]*1.6)),3).save(OUT9+'/n17.jpg',quality=92);print(v.shape)
