import re,sys
T=sys.argv[1];C=T+'/r96/client-source/'
KS=sys.argv[2].split(',')
def ed(p,f):
    s=open(p,encoding='utf8').read();n=re.sub(r'<<<<<<< 대상\n(.*?)=======\n(.*?)>>>>>>> 우리\n',lambda m:f(m[1],m[2]),s,flags=re.S);assert '<<<<<<<' not in n,p;open(p,'w',encoding='utf8').write(n)
rows=lambda a,b:a+''.join(l for l in b.splitlines(1) if any(re.match(r'^ %s:\{glb|^EXTRA\[.r1410:%s.\]'%(k,k),l) for k in KS) and l not in a)
FIX=lambda s:s.replace("||N?.kindOf?.(id)===own;};","||!!N?.kindOf?.(id);};")
def own(a,b):
    ma=re.search(r'const OWN=\{([^}]*)\}',a);mb=re.search(r'const OWN=\{([^}]*)\}',b)
    if ma and mb:
        A=[x for x in ma[1].split(',') if x];A+=[x for x in mb[1].split(',') if x and x.split(':')[1].strip("'") in KS and x not in A];a=a.replace(ma[0],'const OWN={'+','.join(A)+'}')
    return FIX(a)
ed(C+'mob-3d-hf-r1410.js',rows);ed(C+'mob3d-master-r1396.js',rows)
for n in ('1316','1317','1329','1343','1330','1322','1322c','1382'):ed(C+'mob-3d-r%s.js'%n,own)
ed(T+'/r96/qa/mob3d/lib.cjs',lambda a,b:a.replace('deathLow?}','deathLow?, reach?:[lo,hi] 공격이 닿는 순간 몸 앞끝(m, 영웅은 약 .75 앞), hitY?:[lo,hi] 그 끝의 높이}'))
