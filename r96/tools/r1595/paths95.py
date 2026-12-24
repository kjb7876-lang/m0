"""R1595 늪의 뿔악마 군주 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1595_ART','art')   # 배경을 지운 원화: S F B(선 자세) SA SG SR(옆 공격) FA FR(앞) BA BR(뒤) H(피격) K(쓰러짐)
OUT=os.environ.get('R1595_OUT',os.path.join(tempfile.gettempdir(),'r1595-swamplord'));os.makedirs(OUT,exist_ok=True)
