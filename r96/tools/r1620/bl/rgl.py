# R-07 나머지 구역의 조형물 일감
from lib2 import *
J=JOBS={}
def both(n,f,**kw): J[n+'_n']=(lambda:grp(f),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90),dict(kw))
# R-07-10 처음의 정원
J['rg_stump']=(stump,{});J['rg_log']=(fallenlog,{'slice':('x',[-7.6,-5.5,-3.9,-2.3,-.8,.8,2.3,3.9,5.9]),'samples':16})
for i in range(3): J['rg_branch%d'%i]=(lambda i=i:branch(i),{});J['rg_branch%db'%i]=(lambda i=i:move(grp(branch,i),(0,0,0),90),{})
for w,i in(('rose','doll'),('school','roll'),('dojo','dobok'),('tower','receipt'),('tavern','glass'),('room','vial')): both('rg_gate_'+w,lambda w=w,i=i:threshold(w,i))
# R-07-9 열네 등 병동
both('rg_tube_wall',tubelamp);both('rg_tubeoff_wall',lambda:tubelamp(False));both('rg_bed',hosbed);both('rg_bedcall',lambda:hosbed(True,True));both('rg_bedside',bedside)
both('rg_capsule',capsule);both('rg_wave',wavescreen);both('rg_wdesk',wdesk);both('rg_dchair',lambda:move(grp(deskchair),(0,0,0),160));J['rg_iv']=(ivstand,{});both('rg_wbench',waitbench)
