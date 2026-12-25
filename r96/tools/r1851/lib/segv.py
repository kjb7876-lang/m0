"""segv.py 번호 out.jpg H 원화… : 나눈 경계 보기"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
c=conf(int(sys.argv[1]));t=time.time();segview(c,sys.argv[4:],sys.argv[2],H=int(sys.argv[3]));print(round(time.time()-t,1),'초')
