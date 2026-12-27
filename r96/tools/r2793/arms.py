"""팔 따로 짓기: 공격 그림에서 곧게 뻗은 팔(과 무기)을 떠내 관과 덩이로 지어 어깨에 단다. 깎은 몸에서는 그쪽 팔을 뺀다(R2805).
표 = 몹 이름: [팔…]. 팔 = s 쪽(R·L), art (시트, 칸), path 어깨→손목(화소), r 반지름(화소), hand (상자, 반두께), sc 크기, el 팔꿈치 자리(0~1), dx 어깨를 바깥으로(m), dy 위로, out 벌어짐, more 손에 쥔 다른 덩이 [(상자, 반두께)…], fl 납작함"""
from hull import *
AK=('atk_side6',3)
FLIP={'17-mechanized-stage8-mercy-corrector'}   # 옆그림이 왼쪽을 보는 몹: 뒤집어 쓴다(모든 좌표는 뒤집은 뒤의 화소)
SIDE={
 '053-dist04-stitched-herald':[(0,0,512,212),(0,238,214,512),(268,288,512,512),(0,386,512,512)],
 '17-mechanized-stage8-mercy-corrector':[(0,0,512,192),(0,192,190,298),(0,298,176,512),(262,284,512,512),(0,342,512,512)],
 '08-clockwork-scavenger':[(100,262,186,445)],
 '203-black-pillar-gargoyle-b':[(100,290,196,420),(318,290,420,420),(180,140,248,250),(285,140,335,235)],   # 옆그림에서 지울 자리(앞뒤로 나온 손): 깎은 몸에 손 조각이 남지 않게
 '16-next-seat-shot':[(284,255,512,346)],
 '212-fallen-sentinel-mid':[(280,60,460,112),(384,60,460,196)],
 '108-hando01-wall-erosion-seal-soldier':[(306,290,512,358),(0,392,236,512)],
 '05-alien-invader':[(308,288,512,404),(0,268,232,440)],
 '18-re-raised-challenger':[(318,250,512,362),(0,236,222,344)],
 '03-chalk-escaped-writing':[(318,292,512,408),(0,250,222,412)],
}
FRONT={
 '053-dist04-stitched-herald':[(0,0,512,204),(0,234,212,512),(288,234,512,512),(0,386,512,512)],
 '17-mechanized-stage8-mercy-corrector':[(0,0,512,182),(0,0,264,200),(300,0,512,200),(0,262,236,512),(328,180,512,294),(0,342,512,512)],
 '08-clockwork-scavenger':[(90,258,188,450)],
 '203-black-pillar-gargoyle-b':[(100,140,236,262),(100,262,204,350),(283,140,400,372),(300,372,400,400)],   # 앞그림에서 지울 자리(따로 지은 팔다리가 대신한다): 깎기 전에 뺀다. x0,y0,x1,y1
 '13-wall-clockhand-wreck':[(100,130,236,206)],
 '16-next-seat-shot':[(288,262,380,378)],
 '212-fallen-sentinel-mid':[(220,50,380,108),(220,50,282,150),(346,50,380,170)],
 '108-hando01-wall-erosion-seal-soldier':[(0,270,196,396),(314,270,512,396)],
 '05-alien-invader':[(0,262,190,430),(345,250,512,430)],
 '18-re-raised-challenger':[(0,236,222,338),(318,236,512,345)],
 '03-chalk-escaped-writing':[(0,258,214,415),(298,262,512,415)],
 '17-patched-rag-golem':[(292,238,512,512)],
 '01-blindfold-cultist':[(216,392,286,512)],
 '117-murder04-vacancy-mark-remnant':[(0,292,188,512),(322,262,512,512)],
}
FILL={'01-blindfold-cultist':[(194,328,222,400),(303,322,340,394)]}   # 앞그림의 손: 모양은 두고 옷 빛깔로 덮는다
ARMS={
 '17-mechanized-stage8-mercy-corrector':[dict(art=AK,path=[(279,299),(297,325),(326,340),(343,350),(353,368)],r=[15,15,12,11,8],hand=((343,352,420,432),5),more=[((396,376,480,476),17)],el=.5,at=(234,250),out=.35,fw=.35,sc=1.05,fl=1.)],
 '08-clockwork-scavenger':[dict(art=AK,path=[(216,252),(250,251),(285,254),(320,257),(366,253)],r=[25,26,24,14,12],hand=((364,208,466,288),8),el=.5,sc=.84,out=.22,sd=(.5,0,-.85))],
 '203-black-pillar-gargoyle-b':[dict(s=q,art=AK,path=[(318,262),(345,292),(366,293),(392,291),(414,289)],r=[12,11,10,9,9],hand=((410,274,484,310),7),el=.45,sc=1.0,out=.34,dy=.0,sd=((-.5 if q=='L' else .5),0,-.85)) for q in 'RL'],
 '16-next-seat-shot':[dict(s='L',art=('atk_side6',3),path=[(248,240),(274,240),(298,237),(326,239),(352,237),(380,234)],r=[13,14,11,12,11.5,15],el=.33,at=(296,240),out=.2,sc=1.14,fl=1.,sd=(-.55,0,-.85))],
 '05-alien-invader':[dict(s='R',art=('walk_down4',0),path=[(200,226),(190,252),(180,282),(162,308),(150,330)],r=[27,25,22,20,13],hand=((96,330,192,400),12),el=.5,at=(196,226),out=.22,d2=(.06,.30),sc=1.05,sd=(-.6,0,.8)),dict(s='L',art=('walk_down4',0),path=[(322,236),(340,254),(358,262),(374,270),(384,286)],r=[21,22,23,25,17],hand=((324,276,414,370),14),el=.5,at=(322,236),out=.22,d2=(.06,.30),sc=1.05,sd=(.6,0,.8))],
 '19-black-loop-sparrer':[dict(s=q,art=AK,path=[(272,247),(298,249),(324,250),(352,252),(378,254)],r=[25,25,24,23,20],hand=((366,220,432,290),30),el=.5,sc=1.22) for q in 'RL'],
 '18-re-raised-challenger':[dict(s=q,art=AK,path=[(314,246),(340,249),(366,249),(392,249),(412,249)],r=[13,14,12,8,7],hand=((404,236,446,266),8),el=.5,sc=1.18) for q in 'RL'],
 '108-hando01-wall-erosion-seal-soldier':[dict(s=q,art=AK,path=[(322,312),(334,337),(346,358),(368,382),(388,402)],r=[22,22,20,16,13],hand=((378,374,446,449),14),el=.5) for q in 'RL'],
 '03-chalk-escaped-writing':[dict(s=q,art=AK,path=[(298,277),(322,277),(346,273),(370,269),(393,267)],r=[10,10,9,8,6],hand=((386,243,452,293),7),el=.5,sc=1.1) for q in 'RL'],
 '104-kair01-first-order-drill-wave':[dict(art=AK,path=[(238,232),(256,262),(274,294),(300,336)],r=[23,19,15,13],hand=((282,316,326,364),12),el=.55,at=(205,212),out=.10,sc=1.15,more=[((306,328,416,420),7)])],
 '01-blindfold-cultist':[dict(s=q,art=AK,path=[(284,274),(312,270),(348,267),(388,262),(402,257)],r=[17,18,18,15,7],hand=((396,228,454,276),6),el=.5) for q in 'RL'],
 '117-murder04-vacancy-mark-remnant':[dict(s=q,art=AK,path=[(306,350),(340,364),(380,374),(414,384)],r=[27,29,26,21],hand=((402,358,492,442),17),el=.45,at=((176,285) if q=='R' else (332,285)),out=.42,d2=(-.02,.34),hr=60) for q in 'RL'],
 '053-dist04-stitched-herald':[dict(s='R',art=('walk_down4',0),path=[(212,238),(202,268),(192,298),(186,324),(185,334),(184,346)],r=[11,11,13,20,7,6],hand=((170,336,200,380),6),el=.48,at=(214,240),out=.16,d2=(.04,.34),sc=1.12,sd=(-.5,0,.8)),dict(s='L',art=('walk_down4',0),path=[(290,240),(300,268),(311,298),(320,322),(323,334),(326,346)],r=[11,11,13,20,7,6],hand=((308,336,346,380),6),el=.48,at=(288,240),out=.16,d2=(.04,.34),sc=.92,sd=(.6,0,.8))],
 '20-rule-keeping-mannequin':[dict(art=('atk_side6',3),path=[(222,229),(250,229),(284,230),(322,231)],r=[10,9.5,8,7],hand=((318,216,358,246),9),el=.55,sc=1.12),dict(s='L',art=('atk_side6',3),path=[(208,214),(208,240),(209,280),(210,322)],r=[9,9,8.5,8],hand=((200,318,228,354),8),el=.5,sc=1.12)],
 '11-ending-splice':[dict(art=('atk_side6',3),path=[(292,226),(318,226),(350,229),(376,231),(386,229)],r=[19,17,15,14,8],hand=((380,206,462,248),7),el=.5),dict(s='L',art=('atk_side6',3),path=[(272,212),(240,220),(212,234),(192,254),(186,264)],r=[18,17,15,13,8],hand=((156,256,194,297),7),el=.5)],
 '24-insomnia-faceless-patient':[dict(art=('atk_side6',3),path=[(312,272),(330,280),(350,284),(394,288)],r=[17,17,11,8],hand=((388,268,428,312),6),el=.5,sc=1.35)],
 '212-fallen-sentinel-mid':[dict(art=('atk_side6',3),path=[(312,212),(340,220),(376,218),(422,217),(436,215)],r=[24,21,17,14,11],hand=((428,186,490,246),10),el=.45,sc=1.32,out=.10)],
 '15-mechanized-prison-knight':[dict(art=('atk_side6',3),path=[(232,212),(262,238),(284,250),(300,252)],r=[30,20,14,13],hand=((294,234,330,276),15),el=.5,more=[((322,200,488,276),7)])],
 '17-patched-rag-golem':[dict(art=('atk_side6',3),path=[(262,262),(274,268),(292,276),(320,284),(352,290),(384,294),(410,296),(428,297),(437,297)],r=[12,22,31,37,42,45,43,34,10],el=.42,s='L',at=(318,232),out=.24,dz=.05,fw=.12,sd=(-.5,0,-.85),fl=1.,sc=1.12)],
 '13-wall-clockhand-wreck':[dict(art=('atk_side6',3),path=[(286,300),(310,302),(350,304),(395,302),(424,300)],r=[30,31,30,29,24],hand=((398,264,436,334),25),el=.42,hard=1,sc=1.18,sd=(.45,0,-.9))],
}
TOWER={'13-wall-clockhand-wreck':[('chest',[(224,200),(172,222),(122,240)],[20,23,22],[(236,206,.10),(178,226,-.08),(118,246,-.30)],[21,25,24],.62)]+[('chest',[(x,y+50),(x,y+22),(x,y)],[12,12,13],[(x-2,y+46,z),(x-2,y+17,z),(x-2,y+15,z),(x-2,y-2,z)],[12,12,16,16],1.) for x,y,z in ((216,150,.06),(187,160,-.06),(157,175,-.18),(127,192,-.29))]}   # 어깨 위 성벽과 탑 넷
BAND={'01-blindfold-cultist':dict(uv=[(256,167),(284,167)],r=5.5,c=(270,167),rx=19,rz=20,tint=.55)}   # 머리에 두른 띠
LEGS={ '17-mechanized-stage8-mercy-corrector':[dict(s=q,art=AK,path=[(210,357),(241,360),(268,381),(268,422),(256,458)],r=[18,19,18,14,12],foot=((237,454,308,490),13),sd=(0,0,-1.)) for q in 'RL'],
 '08-clockwork-scavenger':[dict(s=q,art=AK,path=[(318,346),(335,362),(348,388),(342,414),(336,440)],r=[26,26,24,20,20],foot=((305,434,413,478),20),sd=(0,0,-1.)) for q in 'RL'], '203-black-pillar-gargoyle-b':[dict(s=q,art=AK,path=[(298,318),(326,338),(349,362),(306,400),(320,452)],r=[18,17,14,12,11],under=-.03,rk=1.2,foot=((291,452,398,488),12),sd=(0,0,-1.)) for q in 'RL'],   # 다리 = s 쪽, art, path 엉덩이→무릎→발목, r, foot (신 상자, 반두께). 길이는 몸의 다리에 맞춘다
 '05-alien-invader':[dict(s=q,art=AK,path=[(262,366),(266,386),(262,408),(270,430),(284,448)],r=[26,24,19,16,15],foot=((262,442,370,488),18)) for q in 'RL'],
 '19-black-loop-sparrer':[dict(s=q,art=AK,path=[(276,340),(300,358),(319,380),(327,412),(327,448)],r=[24,25,24,22,19],rk=1.18,foot=((302,440,388,489),21)) for q in 'RL'],
 '18-re-raised-challenger':[dict(s=q,art=AK,path=[(282,364),(302,373),(320,388),(324,420),(322,454)],r=[8,10,12,12,10],rk=1.25,foot=((305,450,384,488),11)) for q in 'RL'],
 '108-hando01-wall-erosion-seal-soldier':[dict(s=q,art=AK,path=[(306,372),(314,390),(322,412),(320,434),(316,452)],r=[27,27,25,23,22],foot=((291,446,377,489),19)) for q in 'RL'],
 '03-chalk-escaped-writing':[dict(s=q,art=AK,path=[(240,356),(272,356),(301,362),(306,408),(314,452)],r=[13,13,11,9,8],rk=1.35,foot=((299,450,392,489),12)) for q in 'RL'],
 '01-blindfold-cultist':[dict(s=q,art=AK,path=[(272,366),(300,378),(324,392),(342,426),(354,456)],r=[24,22,20,17,15],foot=((337,452,406,488),13)) for q in 'RL'],
 '053-dist04-stitched-herald':[dict(s=q,art=AK,path=[(250,340),(282,350),(309,364),(300,412),(290,456)],r=[15,15,12,9,8],foot=((264,452,337,488),11),sd=(.8,0,-.6)) for q in 'RL'],
 '20-rule-keeping-mannequin':[dict(s=q,art=('atk_side6',3),path=[(244,302),(252,335),(262,368),(269,412),(275,452)],r=[18,15,12,12,10],foot=((257,456,319,492),12)) for q in 'RL'],
 '11-ending-splice':[dict(s='R',art=('atk_side6',3),path=[(268,328),(305,342),(328,362),(320,410),(312,452)],r=[27,23,21,18,18],foot=((277,455,349,488),13)),dict(s='L',art=('atk_side6',3),path=[(228,356),(202,380),(182,398),(160,428),(146,456)],r=[24,21,18,9,8],foot=((122,455,178,484),12))],
 '15-mechanized-prison-knight':[dict(s=q,art=('atk_side6',3),path=[(256,312),(280,332),(301,350),(314,392),(326,430)],r=[25,22,20,23,22],foot=((290,424,385,489),20)) for q in 'RL'],
 '17-patched-rag-golem':[dict(s=q,art=('atk_side6',3),path=[(256,356),(276,378),(294,400),(290,430),(288,462)],r=[36,35,34,33,32],foot=((249,454,348,489),32)) for q in 'RL'],
 '13-wall-clockhand-wreck':[dict(s=q,art=('atk_side6',3),path=[(280,366),(302,386),(320,402),(315,430),(308,452)],r=[34,34,34,33,34],foot=((266,434,388,484),28),stiff=1,hard=1,sd=(0,0,-1.)) for q in 'RL'],
}
PLATE={'05-alien-invader':[*[dict(sheet=('walk_side6',1),poly=p,box=b,ax=256+x*40,T=6,z=z,s=1.08,tri=420,bone='chest',yaw=x*g,y=.0) for x in (1,-1) for p,b,z,g in (([(174,196),(206,176),(236,170),(262,190),(270,214),(236,214),(210,214),(196,200)],(172,168,272,216),-.05,10),([(172,238),(196,214),(236,210),(272,222),(276,244),(236,250),(208,246)],(170,208,278,252),-.02,18))],
  *[dict(sheet=('walk_side6',1),poly=[(234,354),(258,326),(284,306),(310,330),(330,356),(300,362),(276,364),(248,376)],box=(232,304,332,378),ax=256+x*30,T=6,z=.02,s=1.0,tri=300,bone='hips',yaw=x*12,y=.0) for x in (1,-1)]],
 '053-dist04-stitched-herald':[dict(poly=[(256,150),(272,160),(277,180),(272,200),(262,210),(252,210),(242,200),(235,182),(240,162)],box=(234,150,278,210),T=17,z=.03,s=1.04,tri=800,bone='head',bk=(236,143,281,205)),dict(sheet=('walk_side6',0),poly=[(272,154),(279,157),(281,180),(279,206),(270,212),(258,204),(249,200),(248,178),(256,160)],box=(247,154,282,215),ax=256,T=13,z=.012,s=1.0,tri=600,bone='head'),
  *[dict(sheet=('walk_side6',1),poly=[(234,176),(248,163),(268,160),(262,178),(264,204),(274,236),(256,230),(240,222),(230,204),(236,190)],box=(228,158,276,238),ax=256+x,T=5,z=-.045,s=1.12,tri=360,bone='head',yaw=-x*.4,y=-.02) for x in (13,-13)],
  dict(art=('walk_up4',0),poly=[(202,226),(212,212),(232,214),(262,218),(286,220),(318,216),(322,228),(312,226),(306,238),(298,226),(284,236),(270,262),(256,240),(240,250),(232,236),(222,226),(214,232),(206,242)],box=(200,208,324,264),T=3,z=-.19,cx=256,s=1.12,tri=420,bone='chest',yaw=180,y=.0),
  dict(poly=[(202,216),(232,214),(262,222),(300,214),(312,222),(306,240),(296,228),(286,244),(272,262),(258,256),(244,262),(236,246),(222,250),(212,236),(204,244)],box=(200,210,314,264),T=3,z=.135,cx=256,s=1.05,tri=420,bone='chest',y=.0),
  *[dict(sheet=('walk_side6',1),poly=[(188,224),(204,214),(232,218),(250,228),(258,254),(244,268),(238,248),(222,240),(212,250),(202,234),(194,246)],box=(186,212,260,270),ax=256+x*56,T=3,z=-.02,s=1.05,tri=300,bone='chest',yaw=x*14) for x in (1,-1)],
  dict(poly=[(210,170),(224,178),(228,196),(222,212),(214,224),(202,224),(194,206),(196,182)],box=(193,170,229,225),T=14,z=.05,s=1.08,tri=560,bone='chest',bk=(286,172,319,228)),dict(poly=[(294,173),(308,180),(312,198),(306,216),(296,224),(286,218),(280,200),(281,182)],box=(279,173,313,225),T=14,z=.05,s=1.08,tri=560,bone='chest',bk=(200,176,230,228)),
  dict(art=AK,poly=[(212,300),(240,306),(252,322),(262,338),(250,352),(244,372),(228,366),(222,392),(208,384),(196,390),(188,372),(196,340)],box=(186,298,264,394),T=3,z=.02,cx=222,s=1.08,tri=420,bone='hips',swing='thR',sw=.6,yaw=-58,y=-0.02),dict(art=AK,poly=[(212,300),(240,306),(252,322),(262,338),(250,352),(244,372),(228,366),(222,392),(208,384),(196,390),(188,372),(196,340)],box=(186,298,264,394),T=3,z=.02,cx=292,s=1.08,tri=420,bone='hips',swing='thL',sw=.6,yaw=58,y=-0.02),dict(art=AK,poly=[(212,300),(240,306),(252,322),(262,338),(250,352),(244,372),(228,366),(222,392),(208,384),(196,390),(188,372),(196,340)],box=(186,298,264,394),T=3,z=.13,cx=236,s=1.08,tri=420,bone='hips',swing='thR',sw=.6,yaw=-40,y=-0.01),dict(art=AK,poly=[(212,300),(240,306),(252,322),(262,338),(250,352),(244,372),(228,366),(222,392),(208,384),(196,390),(188,372),(196,340)],box=(186,298,264,394),T=3,z=.13,cx=276,s=1.08,tri=420,bone='hips',swing='thL',sw=.6,yaw=28,y=-0.01),dict(art=AK,poly=[(212,300),(240,306),(252,322),(262,338),(250,352),(244,372),(228,366),(222,392),(208,384),(196,390),(188,372),(196,340)],box=(186,298,264,394),T=3,z=-.09,cx=256,s=1.08,tri=420,bone='hips',swing='thL',sw=.6,yaw=180,y=-0.03)],
 '17-mechanized-stage8-mercy-corrector':[dict(poly=[(281,184),(299,204),(296,222),(283,240),(266,222),(264,204)],box=(262,182,300,242),T=13,z=.10,s=1.05,tri=500,bone='head'),dict(box=(238,148,322,214),T=4,z=.0,s=1.12,tri=600,bone='head'),dict(sheet=('idle_side4',0),box=(215,146,304,214),ax=281,T=4,z=.0,s=1.05,tri=450,bone='head'),
  dict(sheet=('idle_side4',0),box=(124,184,212,292),ax=352,T=9,z=.03,s=1.12,tri=900,bone='chest',yaw=-62),dict(box=(258,302,330,446),T=4,z=.13,s=1.0,tri=360,bone='hips',swing='thL',sw=.7),dict(art=('walk_up4',0),fx=-1.,cx=281,box=(205,300,268,460),T=4,z=-.17,s=1.05,tri=360,bone='hips',swing='thR',sw=.7)],
 '17-patched-rag-golem':[dict(poly=[(272,152),(282,149),(296,150),(300,160),(306,172),(304,186),(292,196),(274,195),(264,184),(263,168)],box=(260,146,308,200),T=26,z=.11,s=1.6,tri=900,bone='head',y=.045)],
 '08-clockwork-scavenger':[dict(box=(154,150,238,250),T=9,z=-.10,s=1.05,tri=700,bone='chest'),dict(box=(256,330,304,452),T=4,z=.13,s=.7,tri=300,bone='hips',swing='thL',sw=.45,y=.13),dict(box=(166,318,258,418),T=5,z=.10,s=.7,tri=400,bone='hips',swing='thR',y=.10),dict(art=('walk_up4',0),fx=-1.,poly=[(270,300),(302,300),(322,372),(306,430),(290,456),(266,440),(252,360)],box=(250,300,324,458),T=5,z=-.19,s=.72,tri=400,bone='hips',swing='thR',y=.12),dict(art=('walk_up4',0),fx=-1.,poly=[(205,300),(268,300),(256,350),(246,400),(236,425),(160,425),(160,360)],box=(158,300,270,426),T=5,z=-.17,s=.72,tri=400,bone='hips',swing='thR',y=.12),dict(art=('walk_up4',0),fx=-1.,poly=[(306,310),(345,330),(360,420),(322,420),(320,372)],box=(304,310,362,422),T=5,z=-.15,s=.72,tri=250,bone='hips',swing='thL',y=.12)],
 '203-black-pillar-gargoyle-b':[dict(box=(281,140,328,368),T=9,z=-.12,s=1.12,tri=800,bone='chest'),dict(box=(190,180,236,362),T=9,z=-.12,s=1.12,tri=700,bone='chest')],
 '03-chalk-escaped-writing':[dict(box=(188,164,344,226),T=7,z=.165,s=1.04)],   # 앞그림의 얼굴 판: 부푼 머리 앞에 납작하게 단다
 '212-fallen-sentinel-mid':[dict(sheet=('idle_side4',0),box=(306,80,440,192),ax=306,T=9,z=.10,s=1.05,tri=900)],
}   # 투구 볏: 옆그림의 부채꼴을 얇게 세운다
def legs(a,name,folder,art,R,H):
    o=[]
    for q in LEGS.get(name,()):
        n=q['s'];A=art(folder,*q['art']);p=np.array(q['path'],float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];S,K,E_=R.J['th'+n],R.J['si'+n],R.J['ft'+n];b=q['foot'][0];hf=(b[3]-b[1])/KG;sc=(S[1]-hf*.8)/l[-1];k=l[2]/l[-1];an=V(E_[0],hf*.8,E_[2] if 'under' not in q else S[2]+q['under']);kn=S+(an-S)*k+V(0,0,.02)
        R.J['si'+n]=R.T['th'+n]=kn;R.J['ft'+n]=R.T['si'+n]=an;R.T['ft'+n]=V(an[0],.012,an[2]+(b[2]-p[-1][0])/KG-.03)
        pt_=[S+(kn-S)*(x/l[2]) if x<=l[2] else kn+(an-kn)*((x-l[2])/(l[-1]-l[2])) for x in l];i=len(a.W);rr=q.get('rk',1.)*np.array(q['r'])
        a.rod(A,[tuple(v) for v in p],q['r'],[(v[0],488-v[1]*KG,v[2]) for v in pt_],list(rr),'si'+n,n=24,m=14,side=q.get('sd',(-1. if n=='R' else 1.,0,0)),flat=.92,w=280,h=90,**(dict(hard=1,dent=.07) if q.get('hard') else {}))
        for j,v in enumerate(a.P[-1]):
            t=float(np.clip((kn[1]-v[1])/max(.09,rr.max()/KG*.9)+.5,0,1));t=t*t*(3-2*t);h=0. if q.get('stiff') else float(np.clip((v[1]-S[1]+.07)/.10,0,1));f=float(np.clip((an[1]-v[1])/.06+.5,0,1));w={'hips':h*.6,'th'+n:(1-t)*(1-h*.6),'si'+n:t*(1-f),'ft'+n:t*f};a.W[i+j]={m:x for m,x in w.items() if x>.01}
        cx=(p[-1][0]);a.slab(A,b,q['foot'][1],'ft'+n,V(an[0],0.,an[2]),M=asm_side(n),R=q['foot'][1]*1.2,step=2.5,tri=700,piv=(cx,b[3]-2));o.append('l'+n)
    return o
def yaw_(g):c,s=np.cos(np.radians(g)),np.sin(np.radians(g));return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def asm_side(n):return np.array([[0,0,-1.],[0,1,0],[1,0,0]])   # 그림의 오른쪽이 앞(+Z)
def shard_cut(A,poly):
    from PIL import Image,ImageDraw
    m=Image.new('L',A[0].shape[::-1],0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=255);return A[0]&(np.asarray(m)>0),A[1]
def build(a,name,folder,art,R,H):
    """→ 뺄 팔 이름들. 뼈 자리도 새 팔에 맞춘다"""
    o=[]
    for q in ARMS[name]:
        n=q.get('s','R');s=1 if n=='L' else -1;sc=q.get('sc',1.)/KG;A=art(folder,*q['art']);p=np.array(q['path'],float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]*sc;S=(R.J['arm'+n] if 'at' not in q else V((q['at'][0]-a.cf)/KG,(488-q['at'][1])/KG-a.g0,R.J['arm'+n][2]))+V(s*q.get('dx',0.),q.get('dy',0.),q.get('dz',0.));d=nz(V(s*q.get('out',.10),-1,q.get('fw',.06))[None])[0];e=l[-1]*q.get('el',.5)
        R.J['arm'+n]=S;R.J['fore'+n]=R.T['arm'+n]=S+d*e;d2=nz(V(s*q['d2'][0],-1,q['d2'][1])[None])[0] if 'd2' in q else d;W_=S+d*e+d2*(l[-1]-e);R.T['fore'+n]=W_
        i=len(a.W);a.rod(A,[tuple(v) for v in p],q['r'],[(v[0],488-v[1]*KG,v[2]) for v in (S+d*x if x<=e else S+d*e+d2*(x-e) for x in l)],[v*sc*KG for v in q['r']],'fore'+n,n=22,m=14,side=q.get('sd',(-s*1.,0,0)),flat=q.get('fl',.9),w=260,h=90,**(dict(hard=1,box=1,dent=.02) if q.get('hard') else {}))
        for k,v in enumerate(a.P[-1]):
            t=float(np.clip(((v-S)@d-e)/max(.07,max(q['r'])*sc*.7)+.5,0,1));t=t*t*(3-2*t);a.W[i+k]={m:w for m,w in (('arm'+n,1-t),('fore'+n,t)) if w>.01}
        th=nz((p[-1]-p[-2])[None])[0];u=V(th[0],-th[1],0);v=V(-u[1],u[0],0);f=nz((V(0,0,1)-d2*d2[2])[None])[0];c=np.cross(d2,f);hr=np.radians(q.get('hr',0))*s;f,c=f*np.cos(hr)+c*np.sin(hr),c*np.cos(hr)-f*np.sin(hr);M=np.outer(d2,u)+np.outer(f,v)+np.outer(c,V(0,0,1))
        for b,T in ([q['hand']] if 'hand' in q else [])+q.get('more',[]):a.slab(A,b,T,'fore'+n,W_,M=M*q.get('sc',1.),R=T*1.1,step=2.,tri=700,piv=tuple(p[-1]))
        o.append('a'+n)
    for q in PLATE.get(name,()):
        side='sheet' in q;A=art(folder,*(q['sheet'] if side else q.get('art',('walk_down4',a.cell))));A=shard_cut(A,q['poly']) if 'poly' in q else A;b=q['box'];i=len(a.W);a.slab(A,b,q['T'],q.get('bone','head'),V((q['ax']-a.cf)/KG if side else (q.get('cx',(b[0]+b[2])/2)-a.cf)/KG,(488-(b[1]+b[3])/2)/KG-a.g0+q.get('y',0.),R.J['head'][2]+q['z']),M=yaw_(q.get('yaw',0))@(asm_side('R') if side else np.diag([q.get('fx',1.)]*1+[1.,q.get('fx',1.)]))*q.get('s',1.),R=q['T']*1.2,step=2.,tri=q.get('tri',700),back=(art(folder,'walk_up4',a.cell),q['bk']) if 'bk' in q else None)
        if 'swing' in q:   # 옷자락: 위는 허리, 아래로 갈수록 넓적다리를 따라가 걸을 때 흔들리고 쓰러질 때 접힌다
            v=np.vstack(a.P)[i:,1];t=np.clip((v.max()-v)/(np.ptp(v)+1e-6)*1.,0,q.get('sw',.7));a.W[i:]=[{m:w for m,w in ((q.get('bone','hips'),1-x),(q['swing'],x)) if w>.01} for x in t.tolist()]
    for bone,uv,ur,P_,r_,fl in TOWER.get(name,()):   # 모난 탑과 성벽: 앞그림 띠를 두른 네모 들보. P_ = (앞그림 x, y, 앞뒤 m)
        a.rod(art(folder,'walk_down4',a.cell),uv,ur,[((x-a.cf)/KG,y+a.g0*KG,R.J['head'][2]+z) for x,y,z in P_],r_,bone,n=9,m=16,side=(0,0,1.),flat=fl,hard=1,box=1,dent=.05,w=120,h=70)
    if name in BAND:
        q=BAND[name];A=art(folder,'walk_down4',a.cell);x,y=(q['c'][0]-a.cf)/KG,q['c'][1]+a.g0*KG;t=np.linspace(-np.pi,np.pi,13);z=(R.J['head'][2]+R.T['head'][2])/2+q.get('z',0.);a.rod((A[0],A[1]*q['tint']),q['uv'],[q['r']]*2,[(x+np.sin(v)*q['rx']/KG,y,z+np.cos(v)*q['rz']/KG) for v in t],[q['r']]*13,'head',n=26,m=8,flat=.4,side=(0,0,1.),w=200,h=24)
    return o
