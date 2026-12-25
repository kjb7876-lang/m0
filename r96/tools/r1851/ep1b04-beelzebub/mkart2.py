"""좌우를 뒤집은 빌려 줄 그림: MX = 옆 공격 원화의 냄비 손(뒤로 돌린 냄비), MR = 앞 공격 원화의 뚫린 쇠팔(옆모습 시전에서 앞을 겨눈다)"""
from PIL import Image,ImageOps
A='/tmp/b2/22/art/'
ImageOps.mirror(Image.open(A+'as1.png')).save(A+'MX.png');ImageOps.mirror(Image.open(A+'ad1.png')).save(A+'MR.png')
