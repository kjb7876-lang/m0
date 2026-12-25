from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
src=open(HERE9+'/root.py').read();i=src.index("def lift(im");exec(src[:i])
v=sys.argv[1]
for a in sys.argv[2:]:
    x,y=map(int,a.split(','));print('자리',x,y)
    for n in PCS.ORDER[v]:
        q=f'{n}_{v}'
        if q in D:
            p=D[q];X,Y=x-p['x0'],y-p['y0'];im=p['im']
            if 0<=X<im.shape[1] and 0<=Y<im.shape[0] and im[Y,X,3]>40:print('  ',q,im[Y,X].astype(int).tolist(),'주인' if PCS.lab(v,n)[y,x] else '메움')
