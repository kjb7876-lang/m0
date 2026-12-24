"""wv.py <조각_보기> <out.jpg> : WDBG 로 떠 둔 꼭짓점 무게를 뼈마다 다른 색으로 그린다"""
import pickle,numpy as np,cv2,colorsys,sys
X,w,F=pickle.load(open('/tmp/bk/out/wdbg.pkl','rb'));im=np.full((1100,1100,3),110,np.uint8);top=[max(x,key=x.get) for x in w];nm=sorted(set(top))
for f in F:b=top[f[0]];h=(nm.index(b)*37%97)/97;cv2.fillPoly(im,[X[f].astype(int)],[int(255*q) for q in colorsys.hsv_to_rgb(h,.8,1)])
for b in nm:c=X[[k for k,t in enumerate(top) if t==b]].mean(0).astype(int);cv2.putText(im,b,tuple(int(q) for q in c),0,.4,(255,255,255),1)
cv2.imwrite(sys.argv[1],im[...,::-1]);print(nm)
