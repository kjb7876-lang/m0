# 첫 꾸러미: 대표 두 방(S-01 긴 식탁, R-07 상담실 액자)
import z_s01,z_rg
PACK=[(r'g_(door|opendoor|rootdoor|root)','gdoor'),(r'g_','gset'),(r's01_','s01'),(r'rg_','rg')]
LOOK={'sz115-S01-3':('roseparlor',0xc6b6ac,0xe6dcd8),'sz115-RG-11':('clinic',0xb6babf,0xdfe2e2)}
def zones(tab): return [z_s01.z3(tab('s01_table')),z_rg.z11()]
