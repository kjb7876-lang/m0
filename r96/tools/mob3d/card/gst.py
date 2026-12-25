"""게임 화면에서 2D 와 새 3D 몹의 색·밝기·자글거림·폭 비교: python gst.py gate19 …  (배경 = 2D 가 사라진 마지막 장면)"""
import sys,json,numpy as np,cv2,os
D='/tmp/w/film/'
def load(o,m):
    J=json.load(open(f'{D}{o}-{m}/meta.json'));return [(t,cv2.imread(f'{D}{o}-{m}/{f}')) for f,t,_ in J]
def body(im,bg):
    h,w=im.shape[:2];o=np.ones((h,w),bool);o[int(h*.2):int(h*.8),int(w*.25):int(w*.75)]=0;ring=np.zeros((h,w),bool);ring[int(h*.12):int(h*.88),int(w*.15):int(w*.85)]=1;q=o&ring;gain=np.median((im[q]+4.)/(bg[q]+4.),0);bg=bg*gain
    d=np.abs(im.astype(int)-bg).sum(2).astype(np.float32);d=cv2.GaussianBlur(d,(0,0),1);m=(d>38).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));h,w=m.shape;m[int(h*.74):]=0;m[:int(h*.18)]=0;m[:,:int(w*.3)]=0;m[:,int(w*.7):]=0;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,l,s,c=cv2.connectedComponentsWithStats(m);
    if n<2:return None
    q=[s[i,4]-3*np.hypot(c[i][0]-w/2,c[i][1]-h*.5) for i in range(1,n)];i=1+int(np.argmax(q));k=(l==i).astype(np.uint8);k=cv2.erode(k,np.ones((3,3),np.uint8));return k.astype(bool),s[i]
def stat(im,k):
    Y=im[k][:,::-1].astype(float);l=Y@[.2126,.7152,.0722];mx=Y.max(1);mn=Y.min(1);g=(im.astype(np.float32)@np.float32([.0722,.7152,.2126]));hf=(g-cv2.GaussianBlur(g,(0,0),1.5))[k]
    m=Y.mean(0);hue=np.degrees(np.arctan2(np.sqrt(3)*(m[1]-m[2]),2*m[0]-m[1]-m[2]));return np.r_[np.percentile(l,[8,25,50,75,95]),((mx-mn)/(mx+4)).mean()*100,hue,hf.std()]
def run(o,tags=('walk',)):
    r={}
    a=load(o,'2d');bg=a[-1][1].astype(int)
    for m in('2d','new'):
        S=[];W=[]
        for t,im in load(o,m):
            if t not in tags:continue
            b=body(im,bg)
            if b is None or b[1][4]<500:continue
            S.append(stat(im,b[0]));W.append(b[1][2:5])
        r[m]=(np.median(S,0),np.median(W,0)) if S else None
    return r
if __name__=='__main__':
    print('몹 | p8 p25 p50 p75 p95 | 채도 색상 결 | 폭 높이 넓이')
    for o in sys.argv[1:]:
        r=run(o)
        for m in r:
            if r[m]:print(o if m=='2d' else '     3D',' '.join('%5.0f'%v for v in r[m][0][:7]),'%5.1f'%r[m][0][7],'|',' '.join('%4d'%v for v in r[m][1]))
