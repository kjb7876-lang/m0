"""art.py NN : /tmp/bNN/src.json 의 원화 칸을 1280×1280 그림판으로 뜬다 → /tmp/bNN/art/{보기}.png 와 art/_all.jpg(한눈에 보기)
src.json = {"S":[파일, 칸 번호(0부터), 줄에 든 칸 수, (있으면) [x0,y0,x1,y1] 칸 대신 자를 네모], …}
512 칸은 2.5배(먹선을 또렷하게), 1024 칸은 1.25배. 원화의 바닥 줄·키 비율은 그대로라 서로 크기가 맞는다(다른 묶음의 원화를 섞으면 키가 다를 수 있으니 joints 의 PX 로 맞춘다)"""
import sys,json,os;sys.path[:0]=['/tmp/b','/tmp/my']
from up import *
from PIL import ImageDraw
N=sys.argv[1];D=f'/tmp/b{N}';os.makedirs(D+'/art',exist_ok=True);J=json.load(open(D+'/src.json'));T=[]
for v,q in J.items():
    if len(sys.argv)>2 and v not in sys.argv[2:]:continue
    im=Image.open(os.path.join(os.environ.get('SW_ART',''),q[0])).convert('RGBA')
    if len(q)>3:im=im.crop(tuple(q[3]));s=max(im.size);c=Image.new('RGBA',(s,s),(0,0,0,0));c.paste(im,((s-im.width)//2,s-im.height));im=c
    else:w=im.width/q[2];im=im.crop((round(q[1]*w),0,round(q[1]*w+w),im.height))
    if im.width!=im.height:s=max(im.size);c=Image.new('RGBA',(s,s),(0,0,0,0));c.paste(im,((s-im.width)//2,s-im.height));im=c
    k=1280/im.width;bb=im.getbbox()
    if k>1.6:u=np.asarray(up(im,k)).astype(np.float32);z=cv2.resize(bleed(np.asarray(im).astype(np.float32))[...,:3],u.shape[1::-1],interpolation=cv2.INTER_LANCZOS4);u[...,:3]=np.clip(u[...,:3]*.62+z*.38,0,255);o=Image.fromarray(u.astype(np.uint8),'RGBA')
    else:a=np.asarray(im).astype(np.float32).copy();a=bleed(a);h=int(round(im.height*k));w=int(round(im.width*k));c3=cv2.resize(a[...,:3],(w,h),interpolation=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_AREA);al=cv2.resize(a[...,3],(w,h),interpolation=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA);o=Image.fromarray(np.dstack([np.clip(c3,0,255),np.clip(al,0,255)]).astype(np.uint8),'RGBA')
    o.save(D+f'/art/{v}.png',compress_level=1);print(v,'배율',round(k,2),'그림 자리',[round(x*k) for x in bb]);T.append((v,o))
c=min(4,len(T));S=Image.new('RGB',(c*480,-(-len(T)//c)*480),(116,122,134));d=ImageDraw.Draw(S)
for i,(v,o) in enumerate(T):t=o.resize((480,480),Image.LANCZOS);S.paste(t,(i%c*480,i//c*480),t);d.text((i%c*480+6,i//c*480+4),v,fill='yellow')
S.save(D+'/art/_all.jpg',quality=90);print(D+'/art/_all.jpg',S.size)
