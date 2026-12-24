"""R1591 발록 모델 만들기: 원화 폴더와 결과 폴더(환경 변수로 바꾼다)."""
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ART=os.environ.get('R1591_ART','art')   # sheet/ 512·1024 칸 시트 9장, cut/ 거기서 배경을 뗀 1024 그림 10장
OUT=os.environ.get('R1591_OUT',os.path.join(tempfile.gettempdir(),'r1591-balrog'));os.makedirs(OUT,exist_ok=True)
