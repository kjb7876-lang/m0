"""분노의 사냥개 밑그림: 게임이 쓰는 옆 그림(256칸 8장)을 512칸으로 키우고, 없는 앞·뒤 보기는 같은 지역 '불길 속의 늑대'(r1395/078)를 검게 그을려 채운다."""
import os,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));A=os.path.join(H,'../../../../../runtime-text/assets/')
w=Image.open(A+'r380/mobs/wrath-hound-v1.webp').convert('RGBA');c=[w.crop((256*i,0,256*i+256,256)).resize((512,512),Image.LANCZOS) for i in range(8)]
def sheet(n,ids):
    o=Image.new('RGBA',(512*len(ids),512))
    for i,k in enumerate(ids):o.paste(c[k],(512*i,0))
    o.save(os.path.join(H,n+'.webp'),lossless=True)
sheet('walk_side6',(0,1,2,3,0,1));sheet('atk_side6',(4,5,5,6,7,7))
for n in ('walk_down4','walk_up4'):
    a=np.asarray(Image.open(A+'r1395/078-ep1b07-wolf-in-flames/'+n+'.webp').convert('RGBA').crop((0,0,512,512))).astype(np.float32);r=a[...,:3];L=r.mean(2,keepdims=True);hot=np.clip((r[...,:1]-r[...,2:]-60)/60,0,1);r=(L*np.array([1.06,.97,.94],np.float32)*.80)*(1-hot)+r*hot;a[...,:3]=np.clip(r,0,255);Image.fromarray(a.astype(np.uint8)).save(os.path.join(H,n+'.webp'),lossless=True)
