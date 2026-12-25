"""R1955 일곱 번째 나팔 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.environ.get('R1955_OUT',os.path.join(tempfile.gettempdir(),'r1955-seventhtrumpet'));os.makedirs(OUT,exist_ok=True)
SRC=os.environ.get('R1955_SRC','src')   # 큰 그림(concept.png, 1024)이 있는 폴더
SHEET=os.path.join(HERE,'../../runtime-text/assets/r1464')   # 게임에 이미 있는 512 칸 시트
ART=os.environ.get('R1955_ART',os.path.join(OUT,'art'));os.makedirs(ART,exist_ok=True)   # prep.py·upc.py 가 만든 큰 원화 여덟 장
for d in ('raw','cache','out'):os.makedirs(os.path.join(OUT,d),exist_ok=True)
