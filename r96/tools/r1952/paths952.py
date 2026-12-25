"""R1952 첫 번째 나팔 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.environ.get('R1952_OUT',os.path.join(tempfile.gettempdir(),'r1952-firsttrumpet'));os.makedirs(OUT,exist_ok=True)
SRC=os.environ.get('R1952_SRC','src')   # 원화 폴더(concept.png 와 512 칸 시트)
ART=os.environ.get('R1952_ART',os.path.join(OUT,'art'));os.makedirs(ART,exist_ok=True)   # prep.py·upc.py 가 만든 1024 원화 열 장
