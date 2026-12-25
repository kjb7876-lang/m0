"""원화가 바뀌는 칸에서 칼까지의 뼈들이 저마다 가까운 쪽으로 돌 때 합이 한 바퀴 어긋나는지(칼 궤적이 고리로 그려지는 까닭)"""
from mtest import *
CH=['hips','spine','chest','armR','foreR','handR','wpn'];za=lambda M:math.degrees(math.atan2(M[1,0],M[0,0]));wr=lambda a:a-360*round(a/360)
def loc(n,k,b):p,q=clips[n][1].get(b,(None,None));return q2m(q[k]) if q is not None else np.eye(3)
bad=0
for n in sorted(clips):
    T=clips[n][0];cut=set(meta[n].get('cut',[]))
    for k in range(len(T)-1):
        d=[wr(za(loc(n,k+1,b))-za(loc(n,k,b))) for b in CH];W0,_=world(n,k);W1,_=world(n,k+1);w=wr(za(W1['wpn'])-za(W0['wpn']));s=sum(d)
        if abs(s-w)>200 or (k in cut and max(map(abs,d))>150):bad+=1;print(n,f'{T[k]:.2f}→{T[k+1]:.2f}','장바뀜' if k in cut else '      ','합',round(s),'칼',round(w),' '.join(f'{b}:{x:.0f}' for b,x in zip(CH,d) if abs(x)>25))
print('어긋난 칸',bad)
