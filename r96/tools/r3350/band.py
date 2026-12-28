# 곧은 칼길로 뽑은 slashfx 판들을 겹쳐, 칼 띠 그림(가로=지난 시간, 세로=칼 안쪽→칼끝, 네 줄=마르는 차례)으로 편다
# python3 band.py <이름> 층…   층 = 폴더:불투명도배율:세로배율:세로옮김(m):물들일색(-=그대로):네 칸 번호
import sys,json,numpy as np
from PIL import Image
W,H=512,64;SS=2;X0,X1=-1.44,1.75;V0,V1=.62,float(__import__('os').environ.get('V1','-.78'))
out=sys.argv[1];sheet=np.zeros((H*4*SS,W*SS,4))
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
u=(np.arange(W*SS)+.5)/(W*SS);v=(np.arange(H*SS)+.5)/(H*SS)
for L in sys.argv[2:]:
    d,al,ky,dy,tint,fr=L.split(':');al,ky,dy=float(al),float(ky),float(dy);im=Image.open(d+'/flipbook.png').convert('RGBA');j=json.load(open(d+'/flipbook.json'));S=j['cell'][0];C=j['columns'];s=S/j['metres'][0];px,py=j['player'][0]*S,j['player'][1]*S
    for r,i in enumerate(int(x) for x in fr.split(',')):
        if i<0: continue
        c=np.asarray(im.crop(((i%C)*S,(i//C)*S,(i%C)*S+S,(i//C)*S+S))).astype('float32')/255;p=np.dstack([c[...,:3]*c[...,3:],c[...,3]])
        # 위에서 거의 곧게 내려다본 카메라: 화면 y = 세계 z(칼 높이 .9 는 look_at 이라 어긋남 없음)
        ax=(X1-X0)/(W*SS)*s;ay=(V1-V0)/(H*SS)/ky*s
        q=np.dstack([np.asarray(Image.fromarray(p[...,k]).transform((W*SS,H*SS),Image.AFFINE,(ax,0,px+X0*s,0,ay,py+((V0-dy)/ky)*s),Image.BICUBIC)) for k in range(4)]).clip(0,1)
        if tint[0]=='*':  # *어둡게,짙게: 밝기 곱과 채도 곱
            m,sat=map(float,tint[1:].split(','));al_=np.maximum(q[...,3:],1e-4);c0=q[...,:3]/al_;g_=c0.mean(-1,keepdims=True);q=np.dstack([((g_+(c0-g_)*sat)*m).clip(0,1)*q[...,3:],q[...,3]])
        elif tint[0]=='#':  # 어두운 몸을 이 색으로 (밝은 결은 남긴다)
            t=np.array([int(tint[k:k+2],16)/255 for k in (1,3,5)]);c0=q[...,:3]/np.maximum(q[...,3:],1e-4);l=c0.max(-1,keepdims=True);w=np.clip(l*float(tint[8:] or 1),0,1)**1.5;q=np.dstack([((t*(.55+.9*l))*(1-w)+c0*w).clip(0,1)*q[...,3:],q[...,3]])
        elif tint!='-':
            t=np.array([int(tint[k:k+2],16)/255 for k in (0,2,4)]);lum=q[...,:3].max(-1);w=np.clip(lum/np.maximum(q[...,3],1e-4),0,1)**3;q=np.dstack([(t*(1-w[...,None])+w[...,None])*q[...,3:],q[...,3]])
        a=np.minimum(1,q[...,3]*al);f=a/np.maximum(q[...,3],1e-4);q=np.dstack([q[...,:3]*np.minimum(f,1/np.maximum(q[...,3],1e-4))[...,None],a])
        y=slice(r*H*SS,(r+1)*H*SS);b=sheet[y];sheet[y]=q+b*(1-q[...,3:])
edge=sm(0,.05,v)*sm(1,.96,v);sheet*=np.tile(edge,4)[:,None,None]*sm(1,.93,u)[None,:,None]
o=sheet.reshape(H*4,SS,W,SS,4).mean((1,3));rgb=o[...,:3]/np.maximum(o[...,3:],1e-4);I=Image.fromarray((np.dstack([rgb.clip(0,1),o[...,3].clip(0,1)])*255+.5).astype('uint8'),'RGBA');I.save(out+'.png');I.save(out+'.webp',quality=88,method=6)
