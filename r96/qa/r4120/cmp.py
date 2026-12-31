# 전후 비교 영상: 장면마다 "고치기 전" → "고친 뒤". 두 쪽 모두 같은 자리에서 자른다(크기는 손대지 않는다)
import subprocess,sys,json
F='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc';S=json.load(open(sys.argv[1]));out=sys.argv[2]
inp=[];fc=[];lab='';n=0
from PIL import Image,ImageDraw,ImageFont
for name,b,a,tb,ta,dur in S:
  for w,f,t0,c in(('고치기 전',b,tb,(70,74,84)),('고친 뒤',a,ta,(150,40,34))):
    im=Image.new('RGB',(960,540),(14,14,18));d=ImageDraw.Draw(im);d.rectangle((0,0,960,14),fill=c)
    d.text((480,220),w,font=ImageFont.truetype(F,84),fill=(240,236,226),anchor='mm');d.text((480,330),name,font=ImageFont.truetype(F,34),fill=(180,176,168),anchor='mm')
    p=f'/tmp/snd/card{n}.png';im.save(p)
    inp+=['-loop','1','-framerate','5','-t',str(dur),'-i',p,'-ss',str(t0),'-t',str(dur),'-i',f]
    fc.append(f'[{2*n+1}:a]aresample=48000,afade=t=in:d=0.05,afade=t=out:st={dur-.25}:d=0.25,apad=whole_dur={dur}[a{n}]');lab+=f'[{2*n}:v][a{n}]';n+=1
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc)+f';{lab}concat=n={n}:v=1:a=1[v][a]','-map','[v]','-map','[a]','-c:v','libx264','-tune','stillimage','-pix_fmt','yuv420p','-r','10','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
