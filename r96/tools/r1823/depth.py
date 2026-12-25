"""앞뒤 깊이(보는 쪽이 +, m). 그리는 차례를 정한다. 눈높이 18도 때문에 깊이만큼 화면에서 위아래로 밀리는 몫은 조각을 놓을 때(card.plate)와 뼈를 돌릴 때(su_mo.Eng) 함께 되돌린다"""
Z0=dict(skB=-.12,thighL=-.10,shinL=-.075,footL=-.09,armL=-.05,foreL=-.03,handL=-.01,thighR=-.04,shinR=-.01,footR=-.025,torso=.05,skF=.085,head=.13,armR=.155,foreR=.17,wpn=.19,handR=.205)
F9=dict(skB=.0,thighL=.04,thighR=.04,shinL=.07,shinR=.07,footL=.055,footR=.055,torso=.20,skF=.25,armR=.27,armL=.27,head=.32,foreR=.335,foreL=.335,wpn=.36,handR=.375,handL=.365)
B9=dict(thighL=.04,thighR=.04,shinL=.07,shinR=.07,footL=.055,footR=.055,handR=.10,handL=.10,wpn=.085,foreR=.12,foreL=.12,armR=.17,armL=.17,torso=.20,skF=.25,skB=.29,head=.27)
ZV={**{v:Z0 for v in ('S','SR','SA','ST','SH','H')},**{v:F9 for v in ('F','FR','FO')},'FA':{**F9,'armR':.445,'foreR':.46,'wpn':.475,'handR':.49},'B':B9,'BR':{**B9,'armR':.30,'foreR':.32,'wpn':.34,'handR':.36},'BA':{**B9,'head':.185,'armR':.17,'armL':.17,'foreR':.15,'foreL':.15,'handR':.13,'handL':.13,'wpn':.115}}
BACK=dict(A=(-.17,-.16,-.15),B=(-.20,-.19,-.18),C=(-.23,-.22,-.21),D=(-.26,-.25,-.24));FRONT=dict(A=(.40,.41,.42),B=(.37,.38,.39),C=(.40,.41,.42),D=(.37,.38,.39))
SIDE=dict(A=(.095,.105,.115),B=(.10,.11,.12),C=(-.23,-.22,-.21),D=(-.26,-.25,-.24));OVER=dict(A=(.0,.42,.435),B=(-.02,.39,.405),C=(.0,.42,.435),D=(-.02,.39,.405))
ARMZ={v:SIDE if v in('SA','ST') else OVER if v=='FA' else FRONT if v[0]=='B' else BACK for v in ZV}
BONE=dict(hips='torso',spine='torso',chest='torso',head='head',sk='skF',wpn='wpn',**{p+s:q+s for s in 'RL' for p,q in dict(arm='arm',fore='fore',hand='hand',th='thigh',sh='shin',ft='foot').items()})
