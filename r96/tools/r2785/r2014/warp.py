"""다 지은 모델을 통째로 늘이고 줄인다: 꼭짓점과 뼈 자리를 같은 함수로 옮겨 무게와 동작이 그대로 맞는다."""
import numpy as np
def warp(M,R,f):
    """f(P[...,3]) → 새 자리"""
    for p in M.parts:p['P']=f(np.asarray(p['P'],float))
    for d in (R.J,R.T):
        for k in d:d[k]=f(np.asarray(d[k],float))
    for d in (getattr(R,'AR',{}),getattr(R,'LG',{})):
        for k in d:d[k]=tuple(f(np.asarray(q,float)) for q in d[k])
