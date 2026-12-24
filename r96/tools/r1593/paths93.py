"""R1593 뿌리의 문지기 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1593_ART','art')   # 배경을 지운 원화 아홉 장: S F B(선 자세) SA SG(뻗기·땅 짚기) FA FR(앞) BA BR(뒤)
OUT=os.environ.get('R1593_OUT',os.path.join(tempfile.gettempdir(),'r1593-rootkeeper'));os.makedirs(OUT,exist_ok=True)
