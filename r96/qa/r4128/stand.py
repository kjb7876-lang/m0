# 예고음이 나머지 효과음보다 얼마나 드러나나. STEM=r4128Tell 로 받은 녹음(왼쪽 나머지, 오른쪽 예고음): python3 stand.py <폴더> <장면,장면> r4128Tell [-v]
import sys,json,numpy as np
def bands(x):
  S=abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/48000);return np.array([S[(f>=c/1.122)&(f<c*1.122)].sum()+1e-9 for c in(315,400,500,630,800,1000,1250,1600,2000)])
o,ss,K=sys.argv[1:4];al=[];pr='-v' in sys.argv
for s in ss.split(','):
  L,Rr=[np.fromfile(f'{o}/{s}.{c}.f32','<f4').astype(float) for c in 'LR'];d=json.load(open(f'{o}/{s}.json'));T=[g for g in d['got'] if g[1].startswith(K)]
  if not T:print(s,'없음');continue
  y=Rr;z=L
  for g in T:
    r=[]
    for u,v in((0,.33),(.33,.66),(.66,.95)):
      p,q=int((g[0]+g[2]*u)*48000),int((g[0]+g[2]*v)*48000);r.append(round(float((10*np.log10(bands(y[p:q])/bands(z[p:q]))).max()),1))
    al.append(r)
    if pr:print('  ',s,g[0],g[1],r)
A=np.array(al);print(o,K,len(A),'번, 가장 드러나는 띠에서 나머지보다(dB) 앞·가운데·끝 중앙값',np.median(A,0),'끝에서 0dB 넘은 비율',round(float((A[:,1:].max(1)>0).mean()),2))
