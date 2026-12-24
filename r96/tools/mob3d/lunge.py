import re,sys
# python lunge.py: 닿는 순간(.50)과 이어지는 열쇠의 팔을 곧게 뻗는 값으로 바꾼다
def lunge(w,arms,sub=(),t2=.70):
    f=f'/tmp/w/{w}/t/motion.py';s=open(f).read();open(f+'.r5','w').write(s);L=s.split('\n')
    for i,l in enumerate(L):
        m=re.match(r' \((\.\d+),dict',l)
        if not(m and .49<float(m[1])<t2 and 'hip=' in l) or 'hit' in l[:4]:continue
        tails={}
        for a in arms:q=re.search(r'a'+a+r'=V\(([^)]*)\),?',l);tails[a]=','.join(q[1].split(',')[3:]);l=l.replace(q[0],'')
        for x,y in sub:l=re.sub(x,y,l,count=1)
        a0=l.index('dict(');j=l.rindex(')),') if ')),' in l else l.rindex('))');b=l[a0:j+1].replace(',)',')')
        for a,d in arms.items():b=f"TO({b},'{a}',{d},({tails[a]},))"
        l=l[:a0]+b+l[j+1:];L[i]=l
        if float(m[1])>.55:break
    s='\n'.join(L);s=s.replace('A=H.keyed(',"TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})\nA=H.keyed(",1);open(f,'w').write(s)
