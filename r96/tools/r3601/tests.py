"""tests.py : 원래 검사들의 보스 표에 서른한 줄을 넣는다(R3601 표시가 있는 줄만 갈아 끼움). 원래 있던 줄과 기준은 건드리지 않는다"""
import re,os,hashlib,sys
sys.path.insert(0,'/tmp/sp31')
from rows import R,nm,BODY
from sheet import d
import cards
Q='/tmp/wt11/r96/qa/';RT='/tmp/wt11/r96/runtime-text/'
def z(k):
    v=R[k][3];m=re.match(r'sz115-([A-Z]+\d*)-',v);return (BODY[m[1]],v) if m else (v,None)
out={c:[] for c in 'abcde'};own=[]
for k,(K,g,f,_,ds) in R.items():
    b,sm=z(k);p=RT+'assets/r1590/'+g+'.glb';h=hashlib.sha256(open(p,'rb').read()).hexdigest();art='assets/'+d(k)[len('/tmp/sp31/src/'):]+'walk_side6.webp'
    out[f].append(f" spirit{K}:{{name:'{nm[k][0]} 악성 사념체',gap:'kneel'/* R3601 */,zones:['{b}'],"+(f"dream:'{sm}'," if sm else '')+f"glb:'assets/r1590/{g}.glb',sha:'{h}',max:1.1e6,art:'{art}',def:true,feet:false,melee:['atk1','atk2'],hold:3.8}},")
    own.append(f" spirit{K}:{{name:'{nm[k][0]} 악성 사념체'/* R3601 */,zone:'{b}',"+(f"dream:'{sm}'," if sm else '')+"melee:['atk1','atk2']},")
for f,L in out.items():
    p=Q+f'r1591/kinds/{f}.cjs';s=re.sub(r'\n[^\n]*/\* R3601 \*/[^\n]*','',open(p,encoding='utf8').read());s=s.replace('module.exports={','module.exports={\n'+'\n'.join(L),1) if f!='e' else s.replace(' /* R2947 악성 사념체: dream','\n'.join(L)+'\n /* R2947 악성 사념체: dream',1);open(p,'w',encoding='utf8').write(s)
p=Q+'r1843/own-act-cpu-check.cjs';s=re.sub(r'\n[^\n]*/\* R3601 \*/[^\n]*','',open(p,encoding='utf8').read());i=s.index(' spiritDoctorPastor:{');s=s[:i]+'\n'.join(own)+'\n'+s[i:];open(p,'w',encoding='utf8').write(s)
p=Q+'r3220/fallen-pose-cpu-check.cjs';s=open(p,encoding='utf8').read();s=re.sub(r",/\* R3601 \*/[^\]]*",'',s);s=s.replace("'spiritTaegyeong']","'spiritTaegyeong',/* R3601 */"+','.join(f"'spirit{v[0]}'" for v in R.values())+"]",1);open(p,'w',encoding='utf8').write(s)
print('줄',sum(map(len,out.values())))
