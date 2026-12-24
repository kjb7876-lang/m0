# StoryWorld PC 실행 파일 (시험판)

웹판 빌드를 그대로 담아 인터넷 없이 켜는 Windows 실행 폴더를 만든다. 게임 코드(`r96/`)는 바꾸지 않는다.

```
python3 scripts/build-r96.py      # 저장소 맨 위에서. 웹판 빌드
cd desktop && npm ci
npm test                          # 파일 내주기·묶기 검사
npm run test:app                  # 실제로 켜서 첫 맵·저장·이어 하기까지 (리눅스는 xvfb-run -a 를 앞에)
npm run pack:win                  # desktop/out/StoryWorld-win32-x64/StoryWorld.exe
```

- **저장 위치:** `%APPDATA%\StoryWorld`. 저장은 `main.cjs` 의 `ORIGIN` 주소와 이 폴더에 묶이므로 둘 다 바꾸지 않는다. 실행 폴더를 새 버전으로 바꿔도 저장은 남는다. 웹판 저장은 게임 안 내보내기·불러오기로 옮긴다.
- **전체 화면:** F11 또는 Alt+Enter.
- **빠지는 파일:** `r96/pages-exclude.json` 가운데 Cloudflare 로 옮긴 것이 아닌, 게임이 쓰지 않는 파일(약 113MB).
- **멀티:** 코드는 그대로 있지만 중계 서버(`relay/server.mjs`)가 `https://` 웹 주소만 받아서 `storyworld://game` 에서는 접속이 거절된다. 쓰려면 서버를 고쳐야 한다.
- **아직 없는 것:** 설치 프로그램, 코드 서명(처음 켤 때 Windows 경고가 뜰 수 있음), 전용 아이콘, 스토브·스팀 연동.
