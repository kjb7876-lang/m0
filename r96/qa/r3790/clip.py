# R3790 전후 영상 잇기: python3 clip.py <끈 폴더> <켠 폴더> <나올 mp4>  (화면 반동을 그림에 되살리고 위아래가 아니라 왼쪽 전·오른쪽 후로 붙인다)
import sys,json,subprocess
from PIL import Image,ImageDraw,ImageFont
A,B,O=sys.argv[1:4];T=[json.load(open(d+'/time.json')) for d in (A,B)];n=min(map(len,T));p=None
F=ImageFont.truetype(next(f for f in subprocess.run(['fc-list',':lang=ko','file'],capture_output=True,text=True).stdout.replace(':','').split() if f.endswith(('ttf','ttc','otf'))),26)
for i in range(n):
    im=[]
    for d,t,name in ((A,T[0],'전'),(B,T[1],'후')):
        g=Image.open(f'{d}/m-{i:03d}.jpg').convert('RGB');w,h=g.size;s=t[i][4];x,y=t[i][2],t[i][3];g=g.transform((w,h),Image.AFFINE,(1/s,0,w/2-(w/2+x)/s,0,1/s,h/2-(h/2+y)/s),Image.BICUBIC);ImageDraw.Draw(g).text((14,10),name,font=F,fill='white',stroke_width=3,stroke_fill='black');im.append(g)
    W=Image.new('RGB',(w*2+4,h//2*2));W.paste(im[0],(0,0));W.paste(im[1],(w+4,0))
    if p is None:p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W.width}x{W.height}','-r','20','-i','-','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',O],stdin=subprocess.PIPE)
    p.stdin.write(W.tobytes())
p.stdin.close();print('ffmpeg',p.wait(),n)
