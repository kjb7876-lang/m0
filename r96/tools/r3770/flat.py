# 띠 넷(혼·사슬·빛기둥·불)과 문양·재·불티
import numpy as np
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
from PIL import Image
W=1024;H=64;SS=3
def tile(h,w,s,seed): r=np.random.default_rng(seed).normal(size=(h,w)); r=gf(r,s,mode='wrap'); return r/r.std()
ss=lambda a,b,q:np.clip((q-a)/(b-a),0,1)**2*(3-2*np.clip((q-a)/(b-a),0,1))
def pack(col,a,SSx,SSy):
    im=np.dstack([col*a[...,None],a]); h,w=a.shape; im=im.reshape(h//SSy,SSy,w//SSx,SSx,4).mean((1,3)); al=np.where(im[...,3]<.01,0,im[...,3]); rgb=np.where(al[...,None]>0,im[...,:3]/np.maximum(al[...,None],1e-4),0); return Image.fromarray((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8))
mix=lambda c,d,a:c*(1-a[...,None])+np.array(d)*a[...,None]
w,h=W*2,H*SS; y,x=np.mgrid[0:h,0:w].astype(float); u=x/w; v=(y+.5)/h*2-1
strips=[]
# 혼: 감기는 가닥 여럿
f=np.zeros((h,w)); wob=[tile(1,w,s,50+i)[0] for i,s in enumerate((150,90,60,40,110,70,55))]
for i,b in enumerate(wob):
    c=b*.17+.20*np.sin(2*np.pi*(u*(2+i%3)+i*.37)); wd=.035+.045*(1+np.sin(2*np.pi*(u*(3+i%2)+i*.6)))/2; f=np.maximum(f,np.exp(-((v-c)/wd)**2)*(.55+.45*np.sin(2*np.pi*(u*(1+i%3)+i*.21))))
n=tile(h,w,(5,40),61); n2=tile(h,w,(2.5,16),62); veil=np.exp(-(v/.42)**2)*np.clip(.55+.4*n,0,1); f=np.clip(f*(1+.25*n2),0,1)
edge=np.clip((1-np.abs(v))/.16,0,1); a=np.clip(veil*.42+f*.95,0,1)*edge; col=mix(np.ones((h,w,3))*np.array([.10,.17,.34]),[.36,.64,.90],ss(.15,.55,f)); col=mix(col,[.90,.97,1.],ss(.62,.98,f)); strips.append(pack(col,a,2,SS))
old=Image.open('../../runtime-text/assets/r2951/dist04.webp').convert('RGBA'); strips.append(old.crop((0,64,1024,128)))
n=tile(h,w,(3.5,260),71); c=np.exp(-(v/.20)**2); a=(np.exp(-(v/.48)**2)*(.55+.18*n)+c*.35)*np.clip((1-np.abs(v))/.3,0,1); col=mix(np.ones((h,w,3))*np.array([.45,.62,.88]),[.95,.98,1.],np.clip(c*(.8+.2*n),0,1)); strips.append(pack(col,np.clip(a,0,1),2,SS))
# 불: 가장자리가 뾰족하게 풀리는 혓바닥
n=tile(h,w,(9,46),81); n2=tile(h,w,(5,20),82); n3=tile(h,w,(2.4,9),83); val=.92-np.abs(v)*1.55+n*.20+n2*.15+n3*.08; edge=np.clip((1-np.abs(v))/.08,0,1)
ink=ss(.0,.10,val); a=ink*(.6+.4*ss(.1,.25,val))*edge; col=mix(np.ones((h,w,3))*np.array([.016,.022,.055]),[.075,.135,.36],ss(.10,.24,val)); col=mix(col,[.27,.55,.86],ss(.32,.60,val+n3*.05)); col=mix(col,[.86,.96,1.],ss(.72,1.0,val)); strips.append(pack(col,a,2,SS))
C=256; M=C*3; y,x=np.mgrid[0:M,0:M]; X=(x+.5)/M*2-1; Y=(y+.5)/M*2-1
def seg(ax,ay,bx,by): dx,dy=bx-ax,by-ay; t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy),0,1); return np.hypot(X-ax-dx*t,Y-ay-dy*t),t
n=tile(M,M,14,91); n2=tile(M,M,4,92); R=np.hypot(X,Y); A=np.arctan2(Y,X); d=np.abs(R-.80-.010*n)-.020*(1+.7*np.sin(A*2.3+1)+.3*n2*.4)
d=np.minimum(d,np.abs(R-.68-.008*n)-.007)
for ax,ay,bx,by,w0 in [(0,.66,0,-.56,.040)]+[(0,.36-j*.30,s*(.50-.05*j),.02-j*.27,.032) for j in range(3) for s in(-1,1)]: q,t=seg(ax,ay,bx,by); d=np.minimum(d,q-w0*(1-.62*t)-.006*n2)
core=ss(.012,-.012,d); glow=np.exp(-np.clip(d,0,9)/.055); wear=np.clip(.80+.28*n,.25,1); a=np.clip(core*wear+glow*.42,0,1)*np.clip((1-R)/.10,0,1); col=mix(np.ones((M,M,3))*np.array([.16,.40,.74]),[.86,.96,1.],core*wear); crest=pack(col,a,3,3)
n=tile(M,M,30,95); n2=tile(M,M,9,96); val=.50-np.hypot(X*1.0,Y*1.7)*.95+n*.085+n2*.028; a=ss(0,.05,val); lit=np.clip(.5+.28*n2-.35*Y,0,1); ash=pack(mix(np.ones((M,M,3))*np.array([.06,.06,.08]),[.34,.36,.42],lit),a*.95,3,3)
q=np.hypot(X/.88,Y/.105*(1+1.2*np.clip(-X,0,1))); a=np.clip(1.05-q,0,1)**1.1; col=mix(np.ones((M,M,3))*np.array([.30,.58,.95]),[.97,.99,1.],ss(.25,.75,a)); spark=pack(col,ss(0,.5,a),3,3)
S=Image.new('RGBA',(1024,1024),(0,0,0,0)); [S.paste(q,(0,i*64)) for i,q in enumerate(strips)]
def cell(n,im): S.paste(im.resize((C,C),Image.LANCZOS) if im.size!=(C,C) else im,((n%4)*C,256+(n//4)*C))
def rend(n):
    im=np.asarray(Image.open('/tmp/r3770/r_%s.png'%n).convert('RGBA')).astype(float)/255; m=im.shape[0]; k=m//C; assert m%C==0; al=im[...,3]; p=im[...,:3]*al[...,None]; p=p.reshape(C,k,C,k,3).mean((1,3)); al=al.reshape(C,k,C,k).mean((1,3)); al=np.where(al<.02,0,al)
    rgb=np.where(al[...,None]>0,p/np.maximum(al[...,None],1e-4),0); g=np.arange(C); e=np.minimum(g,C-1-g); al=al*np.clip(e/3,0,1)[None,:]*np.clip(e/3,0,1)[:,None]
    L=(rgb*[.21,.72,.07]).sum(-1,keepdims=True); rgb=np.clip((rgb-.02)*1.16,0,1)*.95+L*.05                      # 어두운 데는 더 깊게
    if n=='sword':                      # 싸움 중에 검은 덩어리로 묻히지 않게 왼쪽 위 가장자리에 옅은 달빛 테
        sh=np.zeros_like(al); sh[4:,3:]=al[:-4,:-3]; e2=np.clip(al-sh,0,1)*(al>.5); rgb=np.clip(rgb+e2[...,None]*np.array([.20,.33,.52]),0,1)
    return Image.fromarray((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8))
for i,n in((0,'sword'),(1,'hand'),(2,'grave'),(5,'stone'),(7,'blade')): cell(i,rend(n))
cell(3,crest); cell(4,ash); cell(6,spark)
out='../../runtime-text/assets/r3770'; import os; os.makedirs(out,exist_ok=True); S.save(out+'/dist04.webp',quality=90,method=6,alpha_quality=95); print(os.path.getsize(out+'/dist04.webp'))
bg=Image.new('RGBA',S.size,(62,60,62,255)); bg.alpha_composite(S); bg.convert('RGB').save('/tmp/r3770/sheet_prev.png')
