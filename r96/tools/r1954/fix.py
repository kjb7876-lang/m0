"""저절로 나눈 경계를 손으로 바로잡은 곳: 가운데 매달린 세 권의 곧은 테두리"""
FIX=dict(S=[('cB',[(584,539),(600,541),(700,572),(709,577),(700,640),(693,690),(685,704),(676,705),(560,685),(544,676),(543,666)]),
 ('cC',[(566,686),(676,706),(690,703),(704,690),(701,769),(560,801),(548,795),(552,770)]),
 ('cA',[(581,420),(596,411),(628,400),(640,402),(764,438),(763,450),(751,575),(743,584),(700,573),(600,542),(565,531),(564,522)])])
if __name__=='__main__':
    import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
    import numpy as np
    from piece import poly
    from paths54 import OUT
    z=np.load(OUT+'/S_lab.npz');N=[str(x) for x in z['n']];l=z['l'].astype(int)
    for x,P in FIX['S']:l[(poly(P,l.shape)>.5)&(l>=0)]=N.index(x)
    np.savez_compressed(OUT+'/S_fix.npz',n=np.array(N),l=l.astype(np.int8))
