"""앞모습(F, FA) 이름표 손질: 나팔 아가리 원판 안의 조각은 모두 나팔로, 손은 장갑·손가락 테두리 안만"""
import numpy as np,cv2
from paths952 import OUT
HR=[(283,399),(262,412),(254,435),(262,453),(283,471),(300,485),(322,490),(339,487),(348,473),(350,458),(343,446),(334,437),(318,437),(308,440),(297,445),(293,437),(286,420),(290,408)]
HL=[(601,401),(613,412),(621,428),(616,446),(604,463),(590,479),(570,488),(556,488),(544,479),(536,462),(539,447),(549,437),(563,436),(580,433),(591,442),(595,432),(590,425),(594,408)]
def poly(P,sh):m=np.zeros(sh,np.uint8);cv2.fillPoly(m,[np.round(np.array(P)*8).astype(np.int32)],1,cv2.LINE_8,3);return m>0
for v,(cx,cy,rx,ry) in dict(F=(445.,354.5,160.,164.),FA=(496.,351.,203.,205.)).items():
    f=OUT+f'/{v}_lab.npz';z=np.load(f);d={k:z[k] for k in z.files};l=d['l'].copy();N=[str(x) for x in d['n']];I=N.index;yy,xx=np.mgrid[0:l.shape[0],0:l.shape[1]];q=np.hypot((xx-cx)/rx,(yy-cy)/ry);on=l>=0
    hr,hl=l==I('handR'),l==I('handL');l[hr&(yy<430)]=I('bA');l[hr&(yy>=430)]=I('bB');l[hl&(yy<430)]=I('rA');l[hl&(yy>=430)]=I('rB');l[on&(q<1)]=I('wpn')
    if v=='F':l[on&poly(HR,l.shape)]=I('handR');l[on&poly(HL,l.shape)]=I('handL')
    d['l']=l;np.savez_compressed(f,**d);print(v,[(n,int((l==i).sum())) for i,n in enumerate(N)])
