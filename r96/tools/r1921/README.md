# R1921 의존 신호 포식자 새 3D 만들기

2D 원화에서 몸 조각을 떠 한 뼈대에 달고 동작을 구워 `r96/runtime-text/assets/r1590/hando01-boss-signal-devourer.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 도구 놓는 자리와 순서는 `../r1921/setup.sh`, 짓는 법은 `../r1921/kit/읽어보기.md` 에 있다.

```bash
bash r96/tools/r1921/setup.sh            # 도구와 다섯 보스 폴더를 /tmp 아래 제자리에 놓는다
cd /tmp/b68 && NP=2 python3 root.py      # 조각, 뼈대, 동작을 굽는다
bash /tmp/my/mk.sh b68                   # 압축해 ov/k2.glb
python3 /tmp/my/qa.py b68 && python3 /tmp/my/flt.py b68   # 숫자 점검, 떠 있는 조각 점검
```

원화 묶음은 저장소에 없고, 원화를 다시 뜰 때는 환경 변수 `SW_ART` 에 원화 폴더를 적는다(2D 게임 그림은 `r96/runtime-text/assets/` 에 있다). 처음부터 다시 만들면 꼭짓점 몇 개가 달라 해시는 같지 않을 수 있다. 게임 표는 `r96/client-source/boss3d-kinds-d.js` 의 `signaldevourer` 줄, 검사 표는 `r96/qa/r1591/kinds/d.cjs`.

## 이 보스

- 원화 아홉 칸: S·F·B 는 걷는 칸, SP·FP·BP 는 웅크린 칸, SA·FA·BA 는 덮치는 칸.
- 성격: 더듬이가 먼저 신호를 찾고, 몸은 그 뒤를 따라간다.
- 치는 원화 묶음: 옆 3, 앞 6, 뒤 8. 쓰러질 때 앞모습은 .66초에 옆 원화로 바꿔 옆으로 무너뜨린다.
- 꼭짓점 16,475, 파일 1,280,576 바이트.
- 닿는 순간 집게가 바닥 아래로 내려가면 게임 그림물감이 바닥에 눕혀 뭉툭해진다. 옆은 팔을 8~14도 들고, 앞은 집게 끝을 앞으로 기울여(`zs=FWD, nflat=True`) 화면 자리는 그대로 두고 바닥 위에 있게 했다. 검사는 `r96/qa/r1921/strike-floor.cjs`.
- 뒷모습 쓰러짐은 몸을 크게 기울여 엎어야 죽은 것으로 읽힌다.
- 헤드리스 화면으로만 확인했다. 그래픽카드와 휴대폰 실기기는 미검증.
