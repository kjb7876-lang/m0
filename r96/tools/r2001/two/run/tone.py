# 위 = 원화, 아래 = 새 모델로 쌓은 비교 그림에서 몸 화소의 밝기·채도: python tone.py <그림> [칸 수=첫 4칸]
import sys,numpy as np;from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);h=a.shape[0]//2;w=int(a.shape[1]*float(sys.argv[2] if len(sys.argv)>2 else .44));bg=np.array([77,75,80.])
def st(X):
    Y=X[np.abs(X-bg).sum(2)>26];l=Y@[.3,.59,.11];return Y.mean(0).round(),l.mean(),np.percentile(l,[10,25,50,75,90]).round(),float(((Y.max(1)-Y.min(1))/(Y.max(1)+1)).mean()),len(Y)
A=st(a[:h,:w]);B=st(a[h:2*h,:w])
for n,s in (('원화',A),('모델',B)):print(n,'평균색',s[0],'밝기 %.0f'%s[1],'p10/25/50/75/90',s[2],'채도 %.3f'%s[3],'화소',s[4])
print('밝기비 %.2f 중앙비 %.2f 채도비 %.2f'%(B[1]/A[1],B[2][2]/A[2][2],B[3]/A[3]))
