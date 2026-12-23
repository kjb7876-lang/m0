# before/after video: python3 compose.py olddir newdir out.mp4 captions.json [slow]
import sys,json,subprocess,glob
from PIL import Image,ImageDraw,ImageFont
o,n,out,cap=sys.argv[1:5];C=json.load(open(cap));F='/tmp/w/font/';f1=ImageFont.truetype(F+'NanumGothicExtraBold.ttf',26);f2=ImageFont.truetype(F+'NanumGothicBold.ttf',22);f3=ImageFont.truetype(F+'NanumGothic.ttf',15)
A=sorted(glob.glob(o+'/*.jpg'));B=sorted(glob.glob(n+'/*.jpg'));N=min(len(A),len(B));CUT=int(sys.argv[5]) if len(sys.argv)>5 else 0;PH=640-CUT;W,H=1280,PH+100
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
base=Image.new('RGB',(W,H),(18,15,14));d=ImageDraw.Draw(base)
d.text((320,28),C['left'],font=f1,fill=(170,160,150),anchor='mm');d.text((960,28),C['right'],font=f1,fill=(240,226,205),anchor='mm')
last=None;bar=None
for i in range(N):
    t=i/30;c=[x for x in C['cap'] if x[0]<=t][-1][1]
    if c!=last:
        bar=base.copy();ImageDraw.Draw(bar).text((W/2,H-24),c,font=f2,fill=(226,92,96),anchor='mm');ImageDraw.Draw(bar).text((W-12,H-22),C['note'],font=f3,fill=(120,112,106),anchor='rm');last=c
    im=bar.copy();im.paste(Image.open(A[i]).crop((0,CUT,638,640)),(0,52));im.paste(Image.open(B[i]).crop((0,CUT,638,640)),(642,52));ff.stdin.write(im.tobytes())
ff.stdin.close();ff.wait();print(N,'frames')
