"""R1953 백색 사수 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1953_ART','art')   # 원화 넉 장(README 표)
OUT=os.environ.get('R1953_OUT',os.path.join(tempfile.gettempdir(),'r1953-whiteshooter'));os.makedirs(OUT,exist_ok=True)
