"""조각 몇 개만 다시 다듬는다: python3 one.py tka_C tail_F …"""
from paths31 import OUT9,ART9,HERE9
import sys,time;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]];t=time.time()
import pcs as P
for a in sys.argv[1:]:
    n,v=a.rsplit('_',1);P.one((v,n)) if P.one.__code__.co_argcount==1 else P.one(v,n);print(a,round(time.time()-t,1),flush=True)
