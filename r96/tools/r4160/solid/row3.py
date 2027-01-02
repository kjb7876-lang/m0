# row3.py 보스 줄파일 'KN값' '검사칸' : 온몸이 입체인 보스의 표(T)·KN·네 공격 검사에 줄을 넣는다(있으면 바꾼다)
import sys,re
K,R9,kn,spec=sys.argv[1],open(sys.argv[2]).read().rstrip('\n').rstrip(','),sys.argv[3],sys.argv[4]
p='/tmp/wt11/r96/client-source/boss3d-atelier-r1590.js';s=open(p).read()
m=re.search(r"(?:^// R\d+[^\n]*\n)?^"+K+r":\{\n.*?^\}(,?)\n?",s,re.M|re.S)
if m:s=s[:m.start()]+R9+m[1]+('\n' if m[0].endswith('\n') else '')+s[m.end():]
else:
    i=s.index("}};\n/** 닿는 때와 전체 길이");s=s[:i]+"},\n"+R9[:-1]+s[i:]   # 마지막 줄의 } 를 그대로 쓴다
a=s.index("const KN={");b=s.index("};",a);L=s[a:b]
L=re.sub(r",?\b"+K+r":\[[^\]]*\]","",L)+f",{K}:[{kn}]";s=s[:a]+L+s[b:]
open(p,'w').write(s)
f='/tmp/wt11/r96/qa/r4160/gatekeeper-moves-cpu-check.cjs';t=open(f).read()
t=re.sub(r"\n "+K+r":\{name:[^\n]*",'',t);a="\n balrog:{name:";assert t.count(a)==1
t=t.replace(a,"\n "+spec+","+a);open(f,'w').write(t)
