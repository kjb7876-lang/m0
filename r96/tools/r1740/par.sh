#!/bin/bash
# par.sh 파일.py 작업수 [-q] : 등록된 조형물을 나눠 동시에 굽는다(이미 구운 것은 건너뜀)
F=$1;N=$2;Q=$3;cd /tmp/w/r17
python3 - "$F" "$N" "$Q" <<'P'
import subprocess,sys,re,os,time
f,n,q=sys.argv[1],int(sys.argv[2]),sys.argv[3] if len(sys.argv)>3 else '';t=time.time()
s=open(f).read();names=sys.argv[4:] or None
out=subprocess.run([sys.executable,'-c',f"import sys;sys.argv=['x'];import importlib;m=importlib.import_module('{f[:-3]}');from lib17 import REG,sig,FIN;import os;print('\\n'.join(k for k in REG if REG[k]['fn'].__module__=='{f[:-3]}' and not(os.path.exists(f'{{FIN}}/{{k}}.sig') and open(f'{{FIN}}/{{k}}.sig').read()==sig(k))))"],capture_output=True,text=True)
todo=[x for x in out.stdout.split('\n') if x and re.match(r'^\w+$',x)]
if out.returncode:print(out.stderr[-800:])
import itertools;ps=[]
for i in range(n):
    g=todo[i::n]
    if g:ps.append(subprocess.Popen([sys.executable,f,*(['-q'] if q=='-q' else []),*[f'^{x}$' for x in g]],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True))
for p in ps:
    o=p.communicate()[0];print('\n'.join(l for l in o.split('\n') if re.match(r'ART|ANIM|FAIL|\w*Error|  File "/tmp/w/r17/a',l)))
print('todo',len(todo),'%.0fs'%(time.time()-t))
P
