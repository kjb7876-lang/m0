# retime.py <예전 파일> <새 파일> <동작> <새때:예전때,…> : 구워 둔 동작의 자세는 그대로 두고 때만 옮긴다(R4154). 길이와 장면 수, 다른 동작은 바이트 그대로다
import sys,json,struct,numpy as np
from scipy.interpolate import PchipInterpolator
A,OUT,C,K=sys.argv[1:5];s=open(A,'rb').read();n=struct.unpack('<I',s[4:8])[0];H=json.loads(s[8:8+n]);S=H['stride'];D=np.frombuffer(s[8+n:],'<i2').reshape(-1,S).copy();h=H['clips'][C];N,T=h['n'],h['T'];Q=S-28  # 뒤 28칸은 자리·각·디딤이다
k=np.array([[float(x) for x in p.split(':')] for p in K.split(',')]);w=PchipInterpolator(k[:,0],k[:,1]);old=D[h['at']:h['at']+N+1].astype(float);f=np.clip(w(np.linspace(0,T,N+1))/T,0,1)*N;i=np.minimum(f.astype(int),N-1);u=(f-i)[:,None];a,b=old[i],old[i+1].copy()
for j in range(0,Q,4):
    b[(a[:,j:j+4]*b[:,j:j+4]).sum(1)<0,j:j+4]*=-1
r=a*(1-u)+b*u
for j in range(0,Q,4):r[:,j:j+4]*=32767/np.linalg.norm(r[:,j:j+4],axis=1,keepdims=True)
r[:,-2:]=np.where(u<.5,old[i][:,-2:],old[i+1][:,-2:]);D[h['at']:h['at']+N+1]=np.round(r);open(OUT,'wb').write(s[:8+n]+D.astype('<i2').tobytes())
