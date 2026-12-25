"""모든 원화가 함께 쓰는 조각판 X0.png: 머리 위 틀(걷는 옆 그림의 왼쪽 반을 좌우로 맞댐), 술, 사슬 두 고리, 켜진 심장등·꺼진 심장등. 모두 원화의 점을 그대로 옮긴다."""
import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/23','/tmp/pup']
from eng import *
c=conf(23);A='/tmp/b2/23/art/'
O=np.zeros((1024,1024,4),np.float32)
def put(im,x,y):
    h,w=im.shape[:2];r=O[y:y+h,x:x+w];a=im[...,3:]/255;b=r[...,3:]/255;q=a+b*(1-a);r[...,:3]=np.where(q>1e-4,(im[...,:3]*a+r[...,:3]*b*(1-a))/np.maximum(q,1e-4),0);r[...,3:]=q*255
def soft(P,s=.8):return cv2.GaussianBlur(poly(P,(1024,1024)),(0,0),s)
# ---- 틀과 술
a=pic(c,'SW').copy();n,l=lab(c,'SW');m=l==n.index('frm');m=m&~(poly([(466,316),(500,316),(500,350),(466,350)],m.shape)>.5);T=poly([(428,296),(441,296),(443,330),(443,400),(447,437),(420,437),(424,400),(424,310)],m.shape)>.5
def cut(k,x0,y0,x1,y1):
    d=edt(k)-edt(~k);al=np.clip(d+1.2,0,1);i=edt(~k,return_distances=False,return_indices=True);q=np.dstack([a[i[0],i[1],:3],al*255*np.where(k,1,1)]).astype(np.float32);return q[y0:y1,x0:x1]
F=cut(m&~T,350,205,534,400);w=F.shape[1];FR=np.concatenate([F,F[:,::-1]],1);put(FR,512-w,205);print('틀',FR.shape)
put(cut(m&T,418,292,449,440),60,300)
# 술 끝은 잘린 막대처럼 보이지 않게 세 가닥으로 가늘어지게 편다
_h0,_h1,_h2,_cx=410,443,464,76.;_Y,_Z=np.mgrid[_h0:_h2,50:100].astype(np.float32);_t=(_Y-_h0)/(_h2-_h0);_w=1.04-.66*_t**1.25;_u=(_Z-_cx+1.6*np.sin(_t*2.6))/_w
_b=cv2.remap(O.copy(),_cx+_u,_h0+_t*(_h1-3-_h0),cv2.INTER_LINEAR);_cut=1-np.clip((_t-.52)/.48,0,1)*np.clip(1.25-np.abs(np.abs(_u)-3.4)/1.5,0,1)*1.1;_len=np.clip((1-.16*np.abs(np.sin(_u*.62))-_t)/.06,0,1);_b[...,3]*=np.clip(_cut,0,1)*_len;O[_h0:_h2,50:100]=_b
# ---- 사슬: 서 있는 옆 그림의 고리 두 개(561~590). 세 배로 키워 둔다
b=pic(c,'S');y0,y1=560.5,589.5;K=3;h=int((y1-y0)*K);X=np.arange(-9*K,9*K)/K;Y=y0+(np.arange(h)+.5)/K;cx=np.interp(Y,[561,575,590],[500.2,499.6,499.8]);MX=(cx[:,None]+X[None]).astype(np.float32);MY=np.repeat(Y[:,None],len(X),1).astype(np.float32)
q=cv2.remap(b.astype(np.float32),MX,MY,cv2.INTER_CUBIC);ph=((Y-561)/14.5)%1;hw=2.5+3.4*np.sin(np.pi*ph)**.55;al=np.clip((hw[:,None]-np.abs(X)[None])*K*.7+.5,0,1);q=np.clip(q,0,255);q[...,:3]=np.clip((q[...,:3]-128)*1.12+142,0,255);q[...,3]=al*255;put(q,140,300);print('사슬',q.shape)
# ---- 등불
f=pic(c,'FA');OUT=[(384.5,706),(378,709),(372.5,719),(367,731),(358,743),(348.5,752),(350.5,756.5),(361.5,760.5),(362.5,770),(351.7,774),(340.7,772.6),(318.8,771),(308,778),(294.7,788),(284.3,804),(282,820),(285,836),(292.6,854),(303,869),(316,884.6),(329.8,900),(345,912),(356,924),(363,938.4),(363.2,947),(358.8,957),(361.5,964),(368,973.5),(375.6,964),(379.6,957),(376,947),(376.2,938.4),(385,924),(394.8,910),(410.6,899),(428.5,887),(442.6,871.5),(457,854),(466,836),(469.3,818),(466,804),(457,790.5),(446,781.7),(435.7,775),(415,773.6),(404,776),(399.2,770.6),(406.8,761),(413.5,753.5),(404.6,742),(398,725.7),(399.2,717),(394.8,708)]
IN=[(376,830),(367,811),(351,799),(332,800),(315,810),(308,827),(311,846),(326,868),(346,889),(360,914),(370,926),(380,922),(391,902),(410,887),(430,867),(444,846),(447,826),(440,810),(423,800),(404,800),(387,811)]
al=soft(OUT,.7);tilt=math.degrees(math.atan2(384.5-368,973-706));M=cv2.getRotationMatrix2D((376,840),tilt,1.);M[:,2]+=np.array([300-376,760-840])
i=edt(soft(OUT,.1)<.6,return_distances=False,return_indices=True);L=np.dstack([f[i[0],i[1],:3],al*255]);gl=soft(IN,1.6)
pre=L.copy();pre[...,:3]*=pre[...,3:]/255
def rot(z):
    z=cv2.warpAffine(z.astype(np.float32),M,(1024,1024),flags=cv2.INTER_CUBIC);q=np.clip(z[...,3:],0,255);z[...,:3]=np.where(q>2,z[...,:3]/np.maximum(q/255,1e-2),0);z[...,3:]=q;return np.clip(z,0,255)
R=rot(pre);G=cv2.warpAffine(gl,M,(1024,1024),flags=cv2.INTER_LINEAR);box=(180,610,420,910)
lit=R.copy();H=lit[...,:3]@np.array([.3,.59,.11],np.float32)/255;w=(G*np.clip((H-.12)/.3,0,1))[...,None]      # 유리는 원화보다 조금 더 진한 호박빛으로(게임 크기에서 살빛으로 바래 보이지 않게)
amb=np.stack([np.interp(H,[0,.3,.6,.85,1],[40,196,250,255,255]),np.interp(H,[0,.3,.6,.85,1],[12,78,148,214,250]),np.interp(H,[0,.3,.6,.85,1],[8,22,52,112,206])],-1);lit[...,:3]=lit[...,:3]*(1-.55*w)+amb*.55*w;put(lit[box[1]:box[3],box[0]:box[2]],180,610)
dk=R.copy();g3=np.repeat(H[...,None]*255,3,2)*np.array([.36,.27,.27]);blur=cv2.GaussianBlur(g3,(0,0),5);w2=np.clip(G*1.15,0,1)[...,None];dk[...,:3]=(dk[...,:3]*.72)*(1-w2)+(g3*.45+blur*.45+4)*w2;put(dk[box[1]:box[3],box[0]:box[2]],480,610)
Image.fromarray(np.clip(O,0,255).astype(np.uint8)).save(A+'X0.png');np.save('/tmp/b2/23/art/glass.npy',(G*255).astype(np.uint8));yy,xx=np.where(R[...,3]>60);print('등불',xx.min(),xx.max(),yy.min(),yy.max());gy,gx=np.where(G>.5);print('유리',gx.min(),gx.max(),gy.min(),gy.max(),gx.mean(),gy.mean())
v=Image.new('RGB',(1024,1024),(86,88,94));im=Image.open(A+'X0.png');v.paste(im,(0,0),im);v.crop((40,190,760,930)).resize((1440,1480)).save('/tmp/b2/look/23-x0.jpg',quality=90)
