"""R1951 종이 왕 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1951_ART','art')   # 배경을 지우고 크기를 맞춘 원화(README 표)
OUT=os.environ.get('R1951_OUT',os.path.join(tempfile.gettempdir(),'r1951-paperking'));os.makedirs(OUT,exist_ok=True)
