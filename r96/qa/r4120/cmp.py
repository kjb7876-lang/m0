# 비교 영상: 소리는 만든 그대로(무손실) 이어 붙이고 AAC 320k 와 FLAC 으로 한 번만 줄인다
import subprocess,json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
SR=48000;F='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc';C={'원래 게임':(70,74,84),'지난 판':(150,110,40),'새로 고친 판':(150,40,34)}
def clip(f,t,d):
  if f.endswith('.mix'):x=np.fromfile(f,'<f4').reshape(-1,2)[int(t*SR):int((t+d)*SR)].copy()
  else:x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').reshape(-1,2)*.7
  x=np.pad(x,((0,max(0,int(d*SR)-len(x))),(0,0)))[:int(d*SR)];a=int(.02*SR);b=int(.4*SR);w=np.ones(len(x));w[:a]=np.linspace(0,1,a);w[-b:]=np.cos(np.linspace(0,np.pi/2,b))**2;return np.concatenate([x*w[:,None],np.zeros((int(.35*SR),2))])
S=json.load(open(sys.argv[1]));out=sys.argv[2];A=[];lst='';t=0
for n,(name,who,f,t0,d) in enumerate(S):
  x=clip(f,t0,d);A.append(x);im=Image.new('RGB',(960,540),(14,14,18));q=ImageDraw.Draw(im);q.rectangle((0,0,960,16),fill=C[who]);q.text((480,220),who,font=ImageFont.truetype(F,84),fill=(240,236,226),anchor='mm');q.text((480,330),name,font=ImageFont.truetype(F,34),fill=(180,176,168),anchor='mm');im.save(f'/tmp/snd/c{n}.png')
  print('%d:%04.1f'%(t//60,t%60),name,who);t+=len(x)/SR;lst+=f"file '/tmp/snd/c{n}.png'\nduration {len(x)/SR}\n"
lst+=f"file '/tmp/snd/c{n}.png'\n";open('/tmp/snd/list.txt','w').write(lst);y=np.concatenate(A).astype('<f4');print('꼭대기',abs(y).max(),'길이',t);y.tofile('/tmp/snd/all.f32')
r=['-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/snd/all.f32']
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','/tmp/snd/list.txt',*r,'-vf','fps=10','-c:v','libx264','-tune','stillimage','-pix_fmt','yuv420p','-c:a','aac','-b:a','320k','-t',str(t),'-movflags','+faststart',out],check=True)
subprocess.run(['ffmpeg','-v','error','-y',*r,'-c:a','flac','-sample_fmt','s32',out.replace('.mp4','.flac')],check=True)
