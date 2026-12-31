# 작은 싸움 녹음에서 공격 준비마다 소리가 났나, 타격음의 몸통(150~400Hz)이 얼마나 되나: python3 wind.py <녹음 밑이름...>
import json,sys,numpy as np
def band(x,l,h):
  S=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/48000);S[(f<l)|(f>=h)]=0;return np.fft.irfft(S,len(x))
dB=lambda v:20*np.log10(max(v,1e-6))
for b in (sys.argv[1:] if __name__=="__main__" else []):
  d=json.load(open(b+'.json'));L=np.fromfile(b+'.L.f32','<f4').astype(float);R=np.fromfile(b+'.R.f32','<f4').astype(float);x=(L+R)/2
  rms=lambda y,a,c:np.sqrt((y[int(max(0,a)*48000):int(c*48000)]**2).mean()+1e-14)
  body=band(x,150,400);print('==',b,d['zone'],d['hero'],d.get('boss') or '','맞음',d['hits'],'처치',d['kills'],'예고',len(d['winds']))
  A=[g for g in d['got'] if 'Atk_' in g[1] and not g[1].startswith('r546') or 'Volley' in g[1] or g[1].startswith('r4128')]
  ok=0
  for w in d['winds']:
    n=[(g[1],round(g[0]-w['t'],2)) for g in A if -.02<=g[0]-w['t']<=w['w']+.05];ok+=bool(n)
    print('  예고',w['t'],w['name'],w['kind'],'길이',w['w'],'소리',n or '없음','앞뒤 %.0f→%.0f dB'%(dB(rms(x,w['t']-.3,w['t'])),dB(rms(x,w['t'],w['t']+min(.4,max(.1,w['w']))))))
  print('  예고에 소리 난 비율',ok,'/',len(d['winds']))
  H=[g for g in d['got'] if g[1].startswith('r785') or g[1].startswith('r4128Hit') or g[1].startswith('r4128Blow')]
  v=[(dB(rms(body,g[0],g[0]+.12)),dB(rms(x,g[0],g[0]+.12))) for g in H]
  if v:
    v=np.array(v);print('  타격음 %d번: 몸통(150~400) 중앙 %.1f dB, 전체 %.1f dB, 차이 %.1f'%(len(v),np.median(v[:,0]),np.median(v[:,1]),np.median(v[:,0]-v[:,1])))
  la={}
  for l in d['landed']:la.setdefault(l[0],[]).append(l)
  t=[k for k in la];near=[any(abs(g[0]-k)<.05 for g in H) for k in t];print('  맞은 순간',len(t),'그중 타격음 난 순간',sum(near))
