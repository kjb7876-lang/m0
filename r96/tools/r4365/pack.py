# R4365 구운 칸을 한 장으로: 줄 = 종류, 칸 = 때. 먹선을 두르고 칸 크기로 줄인다. python3 pack.py <작업 폴더> <저장 webp> [칸 수]
import sys;import numpy as np;from PIL import Image,ImageFilter
D,OUT=sys.argv[1:3];N=int(sys.argv[3]) if len(sys.argv)>3 else 12;K=['note','chart','shard','report','clue','memo'];C=112
im=Image.new('RGBA',(C*N,C*(len(K)+1)))
y,x=np.mgrid[0:C,0:C];e=np.hypot((x-C/2+.5)/44,(y-C/2+.5)/21);sh=np.zeros((C,C,4),'uint8');sh[...,:3]=(12,9,10);sh[...,3]=(np.clip(1-e,0,1)**1.15*150).astype('uint8');im.paste(Image.fromarray(sh,'RGBA'),(0,C*len(K)))  # 바닥 그림자
for r,k in enumerate(K):
    for i in range(N):
        q=Image.open(f'{D}/{k}-{i:02d}.png').convert('RGBA');a=q.getchannel('A').point(lambda v:0 if v<10 else v)
        o=a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.9));ink=Image.new('RGBA',q.size,(26,17,14,0));ink.putalpha(o.point(lambda v:int(v*.9)));q.putalpha(a);ink.alpha_composite(q)
        p=np.asarray(ink).astype(float);p[...,:3]*=p[...,3:]/255  # 줄일 때 가장자리에 빈 칸 색이 섞이지 않게
        s=np.asarray(Image.fromarray(p.astype('uint8'),'RGBA').resize((C,C),Image.BOX)).astype(float);al=np.maximum(s[...,3:],1);s[...,:3]=np.clip(s[...,:3]*255/al,0,255)
        im.paste(Image.fromarray(s.astype('uint8'),'RGBA'),(i*C,r*C))
im.save(OUT,quality=90,method=6,alpha_quality=96);print(im.size)
