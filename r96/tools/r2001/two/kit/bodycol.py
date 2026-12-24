# 게임 화면 몸 색 재기: python3 kit/bodycol.py mNN [칸=000] → 2D·새 3D 몸 화소(배경과 다르고 두 화면이 서로 다른 곳 가운데 몸 안쪽)의 평균·밝기·채도
import sys,numpy as np,cv2
m=sys.argv[1];fr=sys.argv[2:] or ['000','005','012'];
def body(X,Y):
    d=np.abs(X.astype(int)-Y).sum(2);h,w=d.shape;q=np.zeros_like(d,np.uint8);y0,y1,x0,x1=int(h*.25),int(h*.80),int(w*.25),int(w*.62);q[y0:y1,x0:x1]=(d[y0:y1,x0:x1]>30);return q
for f in fr:
    a=cv2.imread(f'/tmp/w/film/{m}-2d/{f}.png');b=cv2.imread(f'/tmp/w/film/{m}-new/{f}.png');o=cv2.imread(f'/tmp/w/film/{m}-old/{f}.png')
    # 배경 = 세 화면의 가운데 값(몸 자리가 서로 다름)
    B=np.median(np.stack([a,b,o]),0).astype(int)
    for n,x in (('2D',a),('3D',b)):
        k=cv2.morphologyEx(body(x,B),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0;Y=x[k][:,::-1].astype(float);l=Y@[.3,.59,.11];mx,mn=Y.max(1),Y.min(1)
        print(m,f,n,'화소',k.sum(),'평균',Y.mean(0).round(),'밝기 10/50/90',np.percentile(l,[10,50,90]).round(),'채도 %.3f'%((mx-mn)/(mx+1)).mean())
