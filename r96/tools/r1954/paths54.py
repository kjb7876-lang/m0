"""R1954 스토리텔러 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1954_ART','art')   # S.png(큰 원본) SC.png(시전 칸을 키운 것), README 표
OUT=os.environ.get('R1954_OUT',os.path.join(tempfile.gettempdir(),'r1954-storyteller'));os.makedirs(OUT+'/cache',exist_ok=True)
