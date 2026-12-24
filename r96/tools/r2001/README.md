# R2001~ 2부 일반 몹 새 3D 원본

- `mobs/`·`hull.py`·`make.py`: R2001 이름 없던 공포, R2002 곰팡이와 오물 봉투(원화 윤곽에서 입체를 뜨는 방식).
- `two/kit/`: 공용 부위 도구. `art.py` 원화 띠를 관·잎에 두르기, `hum.py` 두 발, `quad.py` 네 발(두 마디 다리 풀이), `worm.py` 긴 몸, `free.py` 떠다니는 몸, `build.py` 굽기.
- `two/mobs/r20xx/`: 몹마다 `model.py`(모양)·`motion.py`(다섯 동작)·`tone`(색 맞춤값).
- `two/run/`: `new.sh` 작업칸 → `v.sh` 짓고 2D 와 나란히 보기 → `ship.sh` 붙이기 전 실패 확인, 표에 붙이기, 줄이기, 검사.

외부 생성기 없이 저장소의 2D 원화와 스크립트만으로 만든다.
