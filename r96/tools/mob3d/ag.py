import subprocess,sys;from PIL import Image
# 원화 네 장(앞·옆 / 뒤·공격)을 눈금과 함께 두 장으로: ag.py <원화 폴더> <앞말> [공격 칸=2]
D,o=sys.argv[1:3];k=int(sys.argv[3]) if len(sys.argv)>3 else 2;R='/home/user/m0/r96/runtime-text/assets/'+D+'/'
def bb(s,i):
    im=Image.open(R+s+'.webp').convert('RGBA').crop((i*512,0,i*512+512,512));b=im.getchannel('A').point(lambda v:255*(v>40)).getbbox();return '%s:%d:%d,%d,%d,%d'%(s,i,max(0,b[0]-5),max(0,b[1]-5),min(512,b[2]+5),min(512,b[3]+5))
for n,L in (('f',(('walk_down4',0),('walk_side6',0))),('b',(('walk_up4',0),('atk_side6',k)))):
    a=[bb(*q) for q in L];print(n,a);subprocess.run([sys.executable,'-I','/tmp/w/g3.py',D,'%s_%s.png'%(o,n)]+a,check=True);i=Image.open('%s_%s.png'%(o,n));f=min(.75,1960/i.width);i.resize((int(i.width*f),int(i.height*f)),3).save('%s_%s.png'%(o,n))
