"""flt.py 폴더 [최소 칸 6] : 떠 있는 조각 검사(세 보기 × 서기 3, 걷기 8, 공격 9, 시전 6, 맞기 3, 쓰러짐 8 = 138 자세). 걸리면 /tmp/<폴더>/flt.jpg 에 그 자리를 보여 준다"""
import sys,os,json,subprocess,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ni
N=sys.argv[1];mn=int(sys.argv[2]) if len(sys.argv)>2 else 6;D=f'/tmp/{N}';W,SP,CY=640,5.6,1.3
T=dict(idle=[.4,1.6,3.],walk=[0.02,.17,.34,.5,.66,.83,1.0,1.15],atk1=[.12,.28,.36,.5,.7,.78,.82,.9,1.3],atk2=[.14,.3,.4,.6,.74,.79,.83,1.0,1.5],cast=[.2,.5,.8,.94,1.1,1.6],hit=[.06,.16,.34],death=[.1,.3,.5,.64,.78,.95,1.4,2.1]);L=[(c+v,t) for v in 'SFB' for c,t in T.items()];Q=[L[i::3] for i in range(3)];pre=[f'/tmp/w/cc/fl{os.getpid()}_{i}_' for i in range(3)];os.makedirs('/tmp/w/cc',exist_ok=True)
if not os.path.exists('/tmp/gt/'+N):os.symlink(D+'/out','/tmp/gt/'+N)
P=[subprocess.Popen(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',pre[i],json.dumps([dict(clip=c,t=t) for c,t in Q[i]]),str(W),str(SP),str(CY)],cwd='/tmp/gt',stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True) for i in range(3)]
for p in P:
    o,e=p.communicate();o.strip() and print(o.strip());p.returncode and print(e[-600:])
H=[];n=0
for i in range(3):
    for j,(c,ts) in enumerate(Q[i]):
        for k,t in enumerate(ts):
            f=pre[i]+f'{j}_{k}.png';im=Image.open(f).convert('RGBA');os.remove(f);n+=1;a=np.array(im)[...,3];l,m=ni.label(a>30,np.ones((3,3)));z=np.bincount(l.ravel())[1:];o=np.argsort(-z);s=[(int(z[q]),q) for q in o[1:] if z[q]>=mn]
            if s:H.append((c,t,im,s,[ni.center_of_mass(l==q+1) for _,q in s[:4]]));print(c,t,[(x,int(cc[1]),int(cc[0])) for (x,_),cc in zip(s,H[-1][4])])
print('자세',n,'떠 있는 조각이 있는 자세',len(H))
if H:
    S=Image.new('RGB',(min(5,len(H))*360,-(-min(20,len(H))//5)*360),(112,118,130));d=ImageDraw.Draw(S)
    for i,(c,t,im,s,cc) in enumerate(H[:20]):
        y,x=cc[0];x,y=int(np.clip(x,120,W-120)),int(np.clip(y,120,W-120));q=im.crop((x-120,y-120,x+120,y+120)).resize((360,360),Image.LANCZOS);ox,oy=i%5*360,i//5*360;S.paste(q,(ox,oy),q);d.text((ox+6,oy+4),f'{c} {t}',fill='yellow')
        for v,u in cc:
            if abs(u-x)<118 and abs(v-y)<118:d.ellipse([ox+(u-x+120)*1.5-14,oy+(v-y+120)*1.5-14,ox+(u-x+120)*1.5+14,oy+(v-y+120)*1.5+14],outline='yellow',width=2)
    S.save(D+'/flt.jpg',quality=88);print(D+'/flt.jpg')
