"""R1590 보스 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
ART=os.environ.get('R1590_ART','art')   # SW-2D-R1395_029_*.png (1024 원화와 512 칸 시트)가 있는 폴더
OUT=os.environ.get('R1590_OUT',os.path.join(tempfile.gettempdir(),'r1590-knight'));os.makedirs(OUT,exist_ok=True)
