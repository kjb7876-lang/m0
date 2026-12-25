"""cmp2d.py 폴더 [보기 …] : 원화와 다 지은 3D 의 선 자세를 같은 크기로 나란히(왼쪽 원화, 가운데 3D, 오른쪽 차이) → /tmp/<폴더>/cmp.jpg
차이 그림: 빨강 = 원화에는 있는데 3D 에 없음(빠진 조각·구멍), 파랑 = 원화에 없는데 3D 에 있음(튀어나온 조각). 선 자세(idle 0초)의 조종값이 0 에 가까울수록 정확하다"""
import sys,os,json,subprocess,math,importlib,numpy as np
from PIL import Image,ImageDraw
N=sys.argv[1];D=f'/tmp/{N}';sys.path[:0]=[D];J=importlib.import_module('joints').V;vs=sys.argv[2:] or [v for v in('S','F','B') if v in J];K=300;W=1100;SP=W/K;CY=1.25;ce=math.cos(math.radians(18))
if not os.path.exists('/tmp/gt/'+N):os.symlink(D+'/out','/tmp/gt/'+N)
p=f'{D}/_c';e=subprocess.run(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',p,json.dumps([dict(clip='idle'+v[0],t=[0.]) for v in vs]),str(W),str(SP),str(CY)],cwd='/tmp/gt',capture_output=True,text=True)
if e.returncode:print(e.stderr[-500:])
R=[]
for i,v in enumerate(vs):
    m=Image.open(f'{p}{i}_0.png').convert('RGBA');os.remove(f'{p}{i}_0.png');j=J[v];a=Image.open(f'{D}/art/{v}.png').convert('RGBA');z=K/j['PX'];a=a.resize((round(a.width*z),round(a.height*z)),Image.LANCZOS);c=Image.new('RGBA',(W,W),(0,0,0,0));gy=W/2+CY*K*ce;c.alpha_composite(a.crop((max(0,-round(W/2-j['cx']*z)),max(0,-round(gy-j['gy']*z)),a.width,a.height)),(max(0,round(W/2-j['cx']*z)),max(0,round(gy-j['gy']*z))))
    A=np.asarray(c)[...,3]>128;B=np.asarray(m)[...,3]>128;d=np.full((W,W,3),(112,118,130),np.uint8);d[A&B]=(168,172,180);d[A&~B]=(235,60,50);d[B&~A]=(60,120,240);iou=(A&B).sum()/max((A|B).sum(),1);bg=lambda im:Image.alpha_composite(Image.new('RGBA',im.size,(112,118,130,255)),im).convert('RGB');u=A|B;ys,xs=np.where(u);y0,y1=max(ys.min()-12,0),min(ys.max()+12,W);x0,x1=max(xs.min()-12,0),min(xs.max()+12,W);row=Image.new('RGB',((x1-x0)*3+16,y1-y0));[row.paste(q.crop((x0,y0,x1,y1)),(k*(x1-x0+8),0)) for k,q in enumerate((bg(c),bg(m),Image.fromarray(d)))];ImageDraw.Draw(row).text((4,2),f'{v} 겹침 {iou:.2f}'.encode('ascii','ignore').decode()+f' {iou:.2f}',fill='yellow');R.append(row);print(v,'겹침',round(float(iou),3),'빠짐',int((A&~B).sum()),'넘침',int((B&~A).sum()))
S=Image.new('RGB',(max(r.width for r in R),sum(r.height+6 for r in R)));y=0
for r in R:S.paste(r,(0,y));y+=r.height+6
if S.width>2000:S=S.resize((2000,int(S.height*2000/S.width)),Image.LANCZOS)
S.save(D+'/cmp.jpg',quality=90);print(D+'/cmp.jpg',S.size)
