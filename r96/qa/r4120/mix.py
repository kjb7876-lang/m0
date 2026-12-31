import json,sys,numpy as np,subprocess,os
R96=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'
# mix.py base [out.wav] : 받아 적은 효과음 + 그때의 배경 음악 크기로 섞고 크기를 잰다
base=sys.argv[1];d=json.load(open(base+'.json'));sr=int(d['sr']);L=np.fromfile(base+'.L.s16','<i2')/32767;R=np.fromfile(base+'.R.s16','<i2')/32767
fx=np.stack([L,R]);n=fx.shape[1];off=d['cap0'] or 0
idx=json.load(open(R96+'hospital-three-pc/site/assets/r308/bgm/index.json'))['tracks'];mus=np.zeros_like(fx);t=np.arange(n)/sr+off
site=R96+'hospital-three-pc/site/'
ids={x[0] for m in d['music'] for x in m[1] if x[0]}
for i in ids:
  p=idx[i]['path'];p=next(q for q in(site+p,R96+p,R96+'runtime-text/'+p) if os.path.exists(q))
  act=[m for m in d['music'] if any(x[0]==i and x[1]>.001 for x in m[1])]
  if not act:continue
  st=d['music'][0][2] if len(d['music'][0])>2 else 0
  raw=subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,st)),'-t',str(n/sr+1),'-i',p,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
  a=np.frombuffer(raw,'<f4').reshape(-1,2).T;a=np.pad(a,((0,0),(0,max(0,n-a.shape[1]))))[:,:n]
  g=np.interp(t,[m[0] for m in d['music']],[next((x[1] for x in m[1] if x[0]==i),0) for m in d['music']]);mus+=a*g
def K(x):
  # BS.1770 K 가중을 주파수 쪽에서
  X=np.fft.rfft(x,axis=1);f=np.fft.rfftfreq(x.shape[1],1/sr);z=np.exp(-2j*np.pi*f/sr)
  f0,G,Q=1681.974450955533,3.999843853973347,.7071752369554196;k=np.tan(np.pi*f0/sr);Vh=10**(G/20);Vb=Vh**.4996667741545416;a0=1+k/Q+k*k
  H=((Vh+Vb*k/Q+k*k)+2*(k*k-Vh)*z+(Vh-Vb*k/Q+k*k)*z*z)/(a0+2*(k*k-1)*z+(1-k/Q+k*k)*z*z)
  f0,Q=38.13547087602444,.5003270373238773;k=np.tan(np.pi*f0/sr);dd=1+k/Q+k*k;H*=(1-2*z+z*z)/(1+2*(k*k-1)/dd*z+(1-k/Q+k*k)/dd*z*z)
  return np.fft.irfft(X*H,n=x.shape[1],axis=1)
def mom(x,w=.4,h=.1):
  y=(K(x)**2).sum(0);c=np.concatenate([[0],np.cumsum(y)]);W=int(w*sr);s=np.arange(0,len(y)-W,int(h*sr));return s/sr,10*np.log10((c[s+W]-c[s])/W+1e-12)-.691
ts,mf=mom(fx);_,mm=mom(mus);_,mx=mom(fx+mus);on=mf>-60
out=dict(fx_p95=np.percentile(mf[on],95),fx_p50=np.percentile(mf[on],50),fx_max=mf.max(),music_p50=np.percentile(mm,50),fx_over_music=(np.percentile(mf[on],95)-np.percentile(mm,50)),mix_p50=np.percentile(mx,50),share_heard=float((mf>mm-3).mean()),peak=float(np.abs(fx+mus).max()),
 side=float(10*np.log10(((fx[0]-fx[1])**2).mean()/(((fx[0]+fx[1])**2).mean()+1e-15)+1e-9)),lag=d['late'])
print(os.path.basename(base),{k:round(float(v),2) for k,v in out.items()})
if len(sys.argv)>2:
  m=fx+mus;subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','192k',sys.argv[2]],input=m.T.astype('<f4').tobytes())
