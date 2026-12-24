"""R1592 루시퍼 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1592_ART','art')   # SW-2D-R1395_003_* 원화(콘셉트 1024, 걷기·공격 칸 시트)
OUT=os.environ.get('R1592_OUT',os.path.join(tempfile.gettempdir(),'r1592-lucifer'));os.makedirs(OUT,exist_ok=True)
