"""빌려 쓸 그림 한 장을 만든다. ST = 김 한 줄기(앞 공격 원화의 것): 게임 그림은 반투명을 버리므로 가장자리를 또렷이 하고 끝으로 갈수록 가늘게"""
import numpy as np,cv2,sys
from PIL import Image
A='/tmp/b2/22/art/'
a=np.asarray(Image.open(A+'ad3.png').convert('RGBA')).astype(np.float32)
P=np.array([(850,480),(857,466),(862,452),(858,438),(834,440),(806,446),(786,430),(780,404),(792,378),(818,360),(850,352),(862,364),(850,384),(824,392),(812,408),(822,420),(850,414),(884,414),(912,436),(920,464),(913,480),(901,493),(885,503),(867,513),(849,524),(840,526),(836,520),(838,509),(844,494)],np.int32)
m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[P],255);m=cv2.GaussianBlur(m,(0,0),1.2)/255
al=a[...,3]/255*m
# 옅은 끝도 살아 있게: 가운데 줄기에서 멀어지는 옅은 번짐만 자른다
al=np.clip((al-.17)/.26,0,1)
rgb=a[...,:3].copy()
bl=cv2.GaussianBlur(rgb*al[...,None],(0,0),1.0)/np.maximum(cv2.GaussianBlur(al,(0,0),1.0),1e-3)[...,None]
rgb=np.where(al[...,None]>.02,rgb,bl)
k_=cv2.morphologyEx((al*255).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))/255.;yy,xx=np.mgrid[:1024,:1024];al=np.where((yy>486)&(xx<880),np.maximum(al,k_),al)
L=rgb@np.array([.3,.59,.11]);
o=np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8);Image.fromarray(o).save(A+'ST.png')
z=Image.fromarray(o).crop((760,340,940,540)).resize((900,1000),Image.LANCZOS);b=Image.new('RGB',z.size,(150,84,80));b.paste(z,(0,0),z);b.save('/tmp/b2/look/22-st.jpg')
print(rgb[al>.8].mean(0))
