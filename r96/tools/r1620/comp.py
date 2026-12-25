# comp.py 출력 구역 x,y,zoom[,W,H] : 브라우저 없이 바닥·벽·깔개·조형물을 겹쳐 본다(자리 확인용)
import json,subprocess,sys,math,re
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'/tmp/w/sets')
R='/home/user/m0/r96/runtime-text/'
JS="global.window={};const fs=require('fs'),C='/home/user/m0/r96/client-source/';for(const f of fs.readdirSync(C).filter(f=>/^samong-set-r16.*-/.test(f)&&!f.includes('r1620-data')))require(C+f);const P=window.__STORYWORLD_SET_PACKS_R1620__;const o={atlas:{},art:{},zone:{},look:{}};for(const D of P)for(const k in o)Object.assign(o[k],D[k]||{});console.log(JSON.stringify(o))"
D=json.loads(subprocess.run(['node','-e',JS],capture_output=True,text=True).stdout);G=json.load(open('/tmp/w/geo/all.json'))
def run(out,zid,cx,cy,zm,W=1500,H=900):
    z=D['zone'][zid];g=G[zid];S=Image.new('RGB',(W,H),(12,12,14));P=lambda x,y,h=0:(W/2+(x-cx-(y-cy))*34*zm,H/2+(x-cx+y-cy)*17*zm-h*41.64*zm)
    L=D['look'][zid];T=Image.open(R+(L.get('dir') or 'assets/r1620/tiles/')+L['file']+'.webp').convert('RGB');fl=np.asarray(T.crop((0,0,min(T.size),min(T.size))).resize((1,1),3))[0,0];col=tuple(int(v*.8) for v in fl);cells={tuple(c) for c in g['cells']};d=ImageDraw.Draw(S)
    for x,y in cells: d.polygon([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],fill=tuple(c-6*((x//2+y//2)%2) for c in col))
    for x,y in sorted(cells,key=lambda c:c[0]+c[1]):
        if (x,y-1) not in cells: d.polygon([P(x,y),P(x+1,y),P(x+1,y,2.9),P(x,y,2.9)],fill=(74,70,72))
        if (x-1,y) not in cells: d.polygon([P(x,y),P(x,y+1),P(x,y+1,2.9),P(x,y,2.9)],fill=(60,56,60))
    for q in z.get('decal',[]):
        o=q[5] if len(q)>5 else {};im=Image.open(R+q[0]).convert('RGBA')
        if o.get('turn'): im=im.transpose(Image.ROTATE_90)
        if o.get('flip'): im=im.transpose(Image.FLIP_LEFT_RIGHT)
        w,h=im.size;x0,y0,x1,y1=q[1:5];A=P(x0,y0);B=P(x1,y0);C=P(x0,y1);m=np.array([[(B[0]-A[0])/w,(C[0]-A[0])/h],[(B[1]-A[1])/w,(C[1]-A[1])/h]]);i=np.linalg.inv(m);t=-i@np.array(A);ov=im.transform((W,H),Image.AFFINE,(i[0,0],i[0,1],t[0],i[1,0],i[1,1],t[1]),Image.BILINEAR);S.paste(ov.convert('RGB'),(0,0),ov.getchannel('A').point(lambda v:int(v*.85)))
    AT={}
    for p in sorted(z['props'],key=lambda p:(0 if len(p)>3 and p[3].get('w') else 1,p[1]+p[2]+(p[3].get('s',0) if len(p)>3 else 0))):
        k=p[0];o=p[3] if len(p)>3 else {};a=D['art'].get(k)
        if not a: print('없음',k);continue
        at=D['atlas'][a[0]];im=AT.setdefault(a[0],Image.open(R+at[0]).convert('RGBA')).crop((a[1],a[2],a[1]+a[3],a[2]+a[4]));r=at[3];s=zm/r;im=im.resize((max(1,int(a[3]*s)),max(1,int(a[4]*s))),3);x,y=P(p[1],p[2]);S.paste(im,(int(x-a[5]*s),int(y-a[6]*s-o.get('up',0)*zm)),im)
    ov=Image.new('RGBA',S.size,(0,0,0,0));e=ImageDraw.Draw(ov)
    for c in g['clues']: x,y=P(*(c[2:4] if isinstance(c,list) else (c['x'],c['y'])));e.ellipse((x-9,y-5,x+9,y+5),outline=(255,255,80,255),width=2)
    for n,c in(('entry',(90,255,90)),('exit',(90,200,255))):
        if g.get(n): x,y=P(*g[n][:2]);e.ellipse((x-14,y-7,x+14,y+7),outline=c+(255,),width=3)
    for q in z.get('glow',[]): x,y=P(q[0],q[1]);e.ellipse((x-3,y-3,x+3,y+3),fill=(255,200,80,220))
    S.paste(ov.convert('RGB'),(0,0),ov.getchannel('A'));S.save(out,quality=88)
if __name__=='__main__':
    a=sys.argv[1:]
    for i in range(0,len(a),3): v=[float(q) for q in a[i+2].split(',')];run('/tmp/w/out/'+a[i]+'.jpg',a[i+1],*v[:3],*[int(q) for q in v[3:]])
