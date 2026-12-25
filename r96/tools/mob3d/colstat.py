# 게임 화면의 몹 색: python3 colstat.py film/x-2d/000.png film/x-new/000.png (같은 번호 장면). 두 그림이 다른 곳만 몸으로 본다
import sys,numpy as np;from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)
h,w=a.shape[:2];box=(slice(int(h*.3),int(h*.92)),slice(int(w*.25),int(w*.75)));A=a[box];B=b[box];top=slice(int(h*.05),int(h*.2));bg=np.median(np.concatenate([a[top].reshape(-1,3),b[top].reshape(-1,3)]),0)
def st(X,n):
    d=np.abs(X-bg).sum(2);
    m=(np.abs(A-B).sum(2)>40);
    # 몸 화소: 배경에서 멀리 있는 것
    k=m&(d>36);Y=X[k];l=Y@[.3,.59,.11];mx=Y.max(1);mn=Y.min(1);print(n,'화소',k.sum(),'평균',Y.mean(0).round(),'밝기 p10/50/90',np.percentile(l,[10,50,90]).round(),'채도',round(float(((mx-mn)/(mx+1)).mean()),3))
st(A,'2d');st(B,'3d')
