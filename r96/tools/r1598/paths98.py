"""R1598 초천사의 웃는 가면 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1598_ART','art')   # 배경을 지운 원화(README 표)
OUT=os.environ.get('R1598_OUT',os.path.join(tempfile.gettempdir(),'r1598-smiling-mask'));os.makedirs(OUT,exist_ok=True)
