"""swapname.py : 원화 이름은 그대로인데 보이는 조각(팔·뱀 머리)만 바뀌는 순간에도 게임이 앞 그림의 잔상을 두 장 깔게 한다.
게임은 '원화 이름'이 바뀔 때만 잔상을 그린다. 그래서 이름을 번갈아 'F' ↔ 'F~' 로 적고, 'F~' 의 사슬 자리는 'F' 와 같게 둔다.
쓰는 법: mo.py 의 X(b) 첫 줄에서 mark(b, meta). (감사(audit)가 끝난 뒤라야 하므로 clips() 가 아니라 X() 에서 부른다)"""
def mark(b,meta):
    A=b.c.ART;R0=b.C.rests
    b.C.rests=lambda v,CH:R0(v,CH) if v in A else {k:{x:y for x,y in q.items() if x!='n'} for k,q in R0(v[:-1],CH).items()}
    b.c.ART={**A,**{v+'~':a for v,a in A.items()}}
    for m in meta.values():
        w=m['vis']
        for i in range(1,len(w)):
            if w[i][2]==w[i-1][2]:w[i]=[*w[i][:2],w[i][2]+'~']
