# python mklook.py <촬영이름>=<glb번호> …  : GLB 안 S0 그림을 만들었던 값으로 다시 칠해 look 을 셈
import sys,json;sys.path[:0]=['/tmp/w','/tmp/w/kit/card']
import lookfit,numpy as np
from card3 import *
import make3,make4
for a in sys.argv[1:]:
    o,n=a.split('=');n=int(n);M=make4 if n in make4.O else make3;D=make4.R[n][7] if M is make4 else make3.dirof(n)
    s=clean(cell(D,'walk_side6',0));t=paint(s,*M.TONE.get(n,(.76,1.,.89)),cool=M.COOL.get(n,.72),rima=.05);f=lookfit.fit(o,t,s[...,3]);L=dict(soft=1.1,sat=f['sat'],hue=f['hue'],curve=lookfit.curve(f));json.dump(L,open(f'/tmp/w/looks/{n}.json','w'));print(n,'gain',f['g'],'채도',f['sat'],'색상',f['hue'],'2D',f['d2'],'3D',f['d3'],'곡선',[round(v) for v in L['curve'][0]],'→',[round(v) for v in L['curve'][1]])
