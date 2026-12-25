# proj.py 는 swt.mp(자리 → 원화 화소)를 부른다. 여기서는 원화 좌표를 그대로 쓴다
import sys,types
m=types.ModuleType('swt');m.mp=lambda x,y:(float(x),float(y));sys.modules['swt']=m
