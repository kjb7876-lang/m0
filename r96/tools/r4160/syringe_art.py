# syringe_art.py 본그림.webp 새그림.webp : 백의 안정화 감독(R4178). 그림판의 빈자리에 주사기만 떼어 낸 그림과 자루를 쥔 주먹 그림을 붙인다(새로 그리지 않고 있는 원화에서 오린다)
import sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
a=Image.open(sys.argv[1]).convert('RGBA');A=np.array(a)
# 주사기: 손으로 덮인 오른쪽 테두리는 한 뼘 아래의 테두리로 잇고, 손과 소매를 지운다
S=A[0:662,0:222].copy()
for y in range(214,270):
    for x in range(140,172):
        if x>143+(y-216)*.236-3:S[y,x]=A[y+52,x+12]
e=lambda y:62+(y-204)*.254 if y<330 else 94+(y-330)*.216# 왼쪽 테두리
fx=np.arange(-6,7.01,.25);F=np.mean([[np.interp(e(y)+fx,np.arange(A.shape[1]),A[y,:,c].astype(float)) for c in range(4)] for y in range(345,400)],0)
for y in range(212,336):
    for x in range(int(e(y))-6,int(e(y))+8):
        d=x-e(y)
        if -6<=d<=6.5:S[y,x]=[np.interp(d,fx,F[c]) for c in range(4)]
H,W=S.shape[:2];Y,X=np.mgrid[0:H,0:W];cir=lambda x,y,r:(X-x)**2+(Y-y)**2<=r*r
right=np.where(Y<172,182,np.where(Y<200,143,145.2+(Y-210)*.228));left=np.where(Y<200,0,58+(Y-204)*.254)
keep=(X>=left)&(X<=right)&~((Y>157)&(Y<172)&(X>150)&~cir(153,144,28))
keep=np.where(Y>330,X<240,keep)
S[...,3]=np.where(keep,S[...,3],0)
# 주먹: 찌르는 그림의 오른손을 오려 몸 그림과 같은 크기로 키운다
P=[(1249,186),(1250,182),(1254,175),(1260,169),(1267,165),(1275,163),(1283,164),(1291,168),(1295,172),(1296,178),(1297,185),(1299,191),(1301,196),(1303,201),(1306,205),(1307,208),(1309,212),(1316,215),(1322,218),(1325,220),(1323,226),(1323,230),(1325,237),(1328,244),(1330,250),(1331,254),(1330,258),(1326,260),(1322,258),(1319,258),(1313,260),(1309,260),(1303,259),(1298,261),(1295,260),(1291,256),(1287,250),(1284,245),(1282,240),(1280,234),(1279,227),(1277,224),(1275,220),(1270,216),(1267,211),(1260,203),(1254,196),(1248,190)]
X0,Y0,X1,Y1=1244,158,1336,266;K=1.47;m=Image.new('L',((X1-X0)*8,(Y1-Y0)*8));ImageDraw.Draw(m).polygon([((x-X0+.5)*8,(y-Y0+.5)*8) for x,y in P],fill=255)
sz=(round((X1-X0)*K),round((Y1-Y0)*K));m=m.resize(sz,1).filter(ImageFilter.GaussianBlur(.6));g=a.crop((X0,Y0,X1,Y1)).convert('RGBa').resize(sz,1).convert('RGBA');g=g.filter(ImageFilter.UnsharpMask(1.2,60,2));G=np.array(g);G[...,3]=np.minimum(G[...,3],np.array(m))
def put(im,x,y):
    h,w=im.shape[:2];assert A[y:y+h,x:x+w,3].max()==0,('빈자리가 아님',x,y);A[y:y+h,x:x+w]=im
put(S,1812,596);put(G,1500,1010)
# 투명한 자리의 색을 가장자리 색으로 채운다(먼 거리 그림에서 검은 테가 끼지 않게)
Z=Image.fromarray(A);Z.save(sys.argv[2],'WEBP',quality=92,alpha_quality=100,method=6,exact=True);print(Z.size,sz)
