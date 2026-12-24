# 게임 크기로 2D 와 나란히: python gs.py <몹> <원화 폴더> <옆 az> <ppm 비율 = 원화 ppm> <gy> [배율]
import sys,subprocess,os;from PIL import Image
m,d,az,ppm,gy=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]);px=float(sys.argv[6]) if len(sys.argv)>6 else 66.;C=180;A='/home/user/m0/r96/runtime-text/assets/'+d+'/'
sp=[('Idle',0,az),('Idle',0,-az),('Idle',0,0),('Idle',0,180),('Walk',.3,az),('Attack',.38,az),('Attack',.5,az),('Attack',.5,0),('Death',1,az)]
subprocess.run(['bash','/tmp/w/q.sh',m,';'.join(f'{c},{f},{a},12,{C},{px}' for c,f,a in sp),'g0',str(len(sp))],check=True)
W=Image.new('RGB',(C*len(sp),C*2),(77,75,80));k=px/ppm
for i,(f,j,mi) in enumerate((('walk_side6',0,0),('walk_side6',0,1),('walk_down4',0,0),('walk_up4',0,0),('walk_side6',3,0),('atk_side6',1,0),('atk_side6',3,0),('atk_down6',3,0))):
    p=A+f+'.webp';p=p if os.path.exists(p) else p[:-4]+'png';a=Image.open(p).convert('RGBA');c=a.height;a=a.crop((c*j,0,c*j+c,c));a=a.transpose(0) if mi else a;a=a.resize((int(c*k),)*2,Image.LANCZOS);W.paste(a,(C*i+C//2-a.width//2,int(C*.86-gy*k)),a)
W.paste(Image.open(f'/tmp/w/o/{m}/g0.png').convert('RGB'),(0,C));W.save(f'/tmp/w/o/{m}/gs1.png');W=W.resize((W.width*2,W.height*2),Image.LANCZOS);W=W.crop((0,0,W.width//2,W.height)) if 0 else W;W.save(f'/tmp/w/o/{m}/gs.png')
a=Image.open(f'/tmp/w/o/{m}/gs.png').convert('RGB');w=a.width//2+20;b=Image.new('RGB',(w,a.height*2));b.paste(a.crop((0,0,w,a.height)),(0,0));b.paste(a.crop((a.width-w,0,a.width,a.height)),(0,a.height));b.save(f'/tmp/w/o/{m}/gs2.jpg',quality=92)
