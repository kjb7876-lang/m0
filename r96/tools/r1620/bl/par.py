# 여러 일감을 3갈래로: python3 par.py 모듈 [정규식…] (없으면 아직 안 만든 것만)
import sys,subprocess,os,re,importlib
sys.path.insert(0,'/tmp/w/bl')
mod=sys.argv[1];pat=sys.argv[2:];src=open(f'/tmp/w/bl/{mod}.py').read()
r=subprocess.run([sys.executable,'-c',f"import sys;sys.path.insert(0,'/tmp/w/bl');import {mod} as M;print('\\n'.join(M.JOBS))"],capture_output=True,text=True);ks=[k for k in r.stdout.split('\n') if k and ' ' not in k]
if not ks: print(r.stderr[-1500:]);sys.exit(1)
ks=[k for k in ks if any(re.fullmatch(p,k) for p in pat)] if pat else [k for k in ks if not (os.path.exists(f'/tmp/w/bl/fin/{k}.png') or os.path.exists(f'/tmp/w/bl/fin/{k}_0.png'))]
N=int(os.environ.get('N',3));ps=[subprocess.Popen([sys.executable,'/tmp/w/bl/jobs.py',mod,*ks[i::N]],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for i in range(N) if ks[i::N]]
for p in ps:
    o=p.communicate()[0]
    for l in o.split('\n'):
        if l.startswith(('FIN','SLICED','ERR')):print(l)
