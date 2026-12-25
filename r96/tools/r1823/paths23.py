"""R1823 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE9=os.path.dirname(os.path.abspath(__file__))
ART9=os.environ.get('R1823_ART','art')   # 배경을 지운 원화(README 표)
OUT9=os.environ.get('R1823_OUT',os.path.join(tempfile.gettempdir(),'r1823-boss'));os.makedirs(OUT9,exist_ok=True)
