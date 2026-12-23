import sys,time
from slayer_combo import *
import importlib.util
spec=importlib.util.spec_from_file_location('st_','/tmp/w/rig/stat.py');st_=importlib.util.module_from_spec(spec);spec.loader.exec_module(st_)
def tune(m,rounds=2):
    t=time.time();m.build();m.swivel()
    for _ in range(rounds):relax(m,1);m._roll() if m.path is not None else 0;m.ch2={};m.swivel()
    print('tune s',round(time.time()-t));return m
if __name__=='__main__':
    m=cached();st_.summary(m)
