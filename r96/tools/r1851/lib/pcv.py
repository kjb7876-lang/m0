"""pcv.py 번호 out.jpg 배율 조각이름… : 만든 조각 보기(이름을 비우면 전부). '이름:x0,y0,x1,y1@배율' 로 확대"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
c=conf(int(sys.argv[1]));t=time.time();D=pieces(c);print(len(D),'조각',round(time.time()-t,1),'초');N=sys.argv[4:] or list(D);sheet([(n,D[n]) for n in N if n in D],sys.argv[2],z=float(sys.argv[3]))
