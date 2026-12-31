import json,sys,numpy as np,collections
# 정확 녹음: 꼭대기, 튐(고역 순간 폭발), 끊음 세기
def load(b): return np.stack([np.fromfile(f'{b}.{c}.f32','<f4') for c in 'LR'])
if __name__=='__main__':
  for b in sys.argv[1:]:
    d=json.load(open(b+'.json'));x=load(b);sr=int(d['sr']);x=x[:,:int(sr*22.8)]
    m=x.mean(0);d2=np.abs(np.diff(m,2));w=64
    # 앞뒤 5ms 중앙값에 견준 2차 차분: 클릭
    n=len(d2)//w;e=d2[:n*w].reshape(n,w).max(1);base=np.array([np.median(e[max(0,i-8):i+9]) for i in range(n)])
    ck=[i*w/sr for i in range(n) if e[i]>.004 and e[i]>9*base[i]+1e-4]
    near=[]
    for t in ck:
      c=[q for q in d['cuts'] if 0<=t-q[0]<.03];g=[q[1] for q in d['got'] if 0<=t-q[0]<.03];near.append('끊음' if c else ('시작' if g else '그밖'))
    f=collections.Counter(round(q[2],3) for q in d['cuts'])
    lost=[q[3] for q in d['cuts']]
    print(b[-5:],'꼭대기 %.2f'%np.abs(x).max(),'클릭',len(ck),dict(collections.Counter(near)),'| 끊음',len(d['cuts']),'사라지는 시간',dict(f),'남기고 끊긴 길이 중앙 %.2f'%(np.median(lost) if lost else 0),'| 소리',len(d['got']),'빼앗음',d['comfort']['stolen'],'못 남',d['comfort']['throttled'])
