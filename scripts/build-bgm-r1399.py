#!/usr/bin/env python3
"""R1399 — 슈베르트 악흥의 순간 3번(D.780 No.3) BGM(사용자 2026-11-29 11:23Z).

원천: IMSLP #456646 하랄트 페터(Harald Vetter) 피아노 녹음, CC BY 4.0(상업 사용·변경 허용, 출처 표시).
쓰지 않은 후보(라이선스 확인 결과)는 CREDITS.md 에 적는다.
가공(docs/sound-rules.md 10절): 앞뒤 무음 자르기, −18 LUFS, 6kHz 위 −3dB 셸빙(어둡게), 끝 2.5초 페이드, ogg vorbis 80kbps.
결과: r96/runtime-text/assets/r1399/bgm/schubert-moment-3.ogg, CREDITS.md, r308 index.json 의 tracks·maps.restHando 갱신.
사용: python3 scripts/build-bgm-r1399.py <원본 mp3>   (원본은 저장소에 넣지 않고 해시만 남긴다)
"""
import hashlib, json, pathlib, re, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
RT = ROOT / 'r96/runtime-text'
OUT = RT / 'assets/r1399/bgm'
INDEX = RT / 'assets/r308/bgm/index.json'
ID = 'schubert-moment-3'
MAP = 'restHando'
# 초반부(사용자 2026-11-29 12:55Z "초반부에도 넣어 너무자주 반복되는곡사이"): 같은 곡이 줄지어 나오는 구간에 한 맵씩 섞는다.
# dist00~dist06 은 R353 손질(죽음의 무도)과 그 검사가 정해 두어 건드리지 않고, 맘몬의 금고(ep1b06)는 Codex 작업이라 건드리지 않는다.
EARLY = {'ep1a09': '주사실 — 병원 연습곡 Op.10-6 네 맵 연속 사이',
         'ep1b02': '나태의 집 — 일곱 대죄 죽음의 무도 일곱 맵 연속의 첫머리, 늘어진 나른함에 가벼운 2/4박',
         'ep1b05': '붉은 하이힐 — 색욕의 몽세, 하이힐 걸음 같은 춤곡 리듬으로 죽음의 무도 사이를 끊음'}
SOURCE = 'https://imslp.org/wiki/Moments_musicaux,_D.780_(Schubert,_Franz)'
SOURCE_FILE = 'https://s9.imslp.org/files/imglnks/usimg/4/41/IMSLP456646-PMLP02066-Schubert_Moment_musical_Nr3_f-Moll_Op94_D780.mp3'
LIC = 'https://creativecommons.org/licenses/by/4.0/'
PERFORMER = 'Harald Vetter (piano)'


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


def lufs(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])


def dur(path):
    return float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)]).stdout)


def main():
    src = pathlib.Path(sys.argv[1])
    raw = src.read_bytes()
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f'{ID}.ogg'
    if out.exists() and '--reencode' not in sys.argv:
        pass  # 이미 만든 ogg 는 그대로 둔다(vorbis 는 다시 만들 때마다 바이트가 달라진다)
    else:
      with tempfile.TemporaryDirectory() as td:
          w = pathlib.Path(td) / 'a.wav'
          trim = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
          sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(src), '-af', f'{trim},highshelf=f=6000:g=-3,aresample=44100', '-ac', '2', str(w)])
          g = -18 - lufs(w); d = dur(w)
          sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(w), '-af', f'volume={g:.2f}dB,afade=t=in:d=0.15,afade=t=out:st={d - 2.5:.2f}:d=2.5,alimiter=limit=0.89',
              '-c:a', 'libvorbis', '-b:a', '80k', '-ar', '44100', '-ac', '2', '-map_metadata', '-1', str(out)])
    b = out.read_bytes()
    t = {
        'title': 'Moments musicaux, D. 780 - Moment musical No. 3 in F minor (Allegro moderato)', 'composer': 'Franz Schubert',
        'performer': PERFORMER, 'license': 'CC BY 4.0', 'licenseUrl': LIC, 'source': SOURCE, 'sourceFile': SOURCE_FILE,
        'licenseEvidence': 'IMSLP 파일 #456646(올린 날 2017-01-22) 항목: Performer "Harald Vetter (Piano)", Publisher "Harald Vetter", '
                           'Copyright "Creative Commons Attribution 4.0" — CC BY 4.0, 상업 사용·변경 허용, 출처(연주자) 표시 의무.',
        'rightsReview': '현대 녹음(2017년 IMSLP 공개)이라 미국 MMA(Music Modernization Act) 1923~1946 녹음 100년 보호 대상 아님. '
                        '연주자가 직접 CC BY 4.0 으로 공개. 같은 곡의 "퍼블릭 도메인" 표시 옛 녹음(슈나벨 1937·스토코프스키 1927·제르킨 1956)은 미국에서 아직 보호 중이라 쓰지 않음.',
        'file': out.name, 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'durationSec': round(dur(out), 2),
        'lufs': round(lufs(out), 1), 'gain': 0.58,
        'keyCheck': '원본 크로마 분석(Krumhansl) 1위 F min 0.82, 2위 C min 0.67',
        'changes': '앞뒤 무음 자르기, 6kHz 위 -3dB 셸빙(어둡게), 음량 맞춤(-18 LUFS), 끝 2.5초 페이드, ogg vorbis 80kbps 변환',
        'originalSha256': hashlib.sha256(raw).hexdigest(), 'originalBytes': len(raw), 'originalMd5': hashlib.md5(raw).hexdigest(),
        'path': f'assets/r1399/bgm/{out.name}', 'origin': 'R1399',
        'why': '제6부 쉼터 「잘못 이어진 기록」(restHando) — 두 사람의 성 절정(쇼팽 소나타 2번 피날레) 뒤 다음 이야기(파란불 아래의 사람들, 장송행진곡)로 가기 전 숨 돌리는 곳. 「악흥의 순간」이라는 제목처럼 짧게 끼어든 한순간이고, 가볍고 우아하지만 F단조로 조금 쓸쓸한 2/4박 옛 피아노 소품이라 오래된 기록을 다시 트는 듯한 쉼터에 맞는다.',
        'koTitle': '악흥의 순간 3번 D.780'}
    ix = json.loads(INDEX.read_text(encoding='utf-8'))
    was = (ix.get('r1399') or {}).get('was') or {'maps': {}}
    for z in [MAP, *EARLY]:
        if z not in was['maps']: was['maps'][z] = ix['maps'][z]['track']
    ix['tracks'][ID] = t
    for z in [MAP, *EARLY]: ix['maps'][z]['track'] = ID
    ix['r1399'] = {'rule': '슈베르트 악흥의 순간 3번: 제6부 쉼터 「잘못 이어진 기록」(restHando)과 초반부 ep1a09·ep1b02·ep1b05(같은 곡이 줄지어 나오는 병원·일곱 대죄 구간 사이). 다른 맵·에피소드 대표 곡은 그대로.', 'early': EARLY, 'was': was}
    INDEX.write_text(json.dumps(ix, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    lines = ['# R1399 악흥의 순간 3번 BGM 크레딧', '',
             f"- 곡: Franz Schubert, Moments musicaux D. 780 — No. 3 in F minor (작곡 퍼블릭 도메인)",
             f"- 연주: **{PERFORMER}**",
             f"- 라이선스: **CC BY 4.0** ({LIC}) — 상업 사용·변경 허용, 연주자 이름 표시 의무",
             f"- 출처: {SOURCE} (IMSLP 파일 #456646, 원본 {SOURCE_FILE})",
             f"- 원본 sha256 {t['originalSha256']} · {t['originalBytes']} bytes · md5 {t['originalMd5']}",
             f"- 게임 파일: {t['path']} · sha256 {t['sha256']} · {t['bytes']} bytes · {t['durationSec']}초",
             f"- 변경: {t['changes']}", f"- 쓰는 곳: {t['why']}",
             *[f"- 쓰는 곳(초반부): {z} {why}" for z, why in EARLY.items()], '',
             '## 쓰지 않은 후보 (2026-11-29 확인)', '',
             '| 후보 | 표시 라이선스 | 쓰지 않은 이유 |', '|---|---|---|',
             '| 아르투어 슈나벨 1937 (archive.org SchubertMomentsMusicaux1-6, parso-028ed93…) | "public domain" | 미국 MMA 상 1923~1946 녹음은 발행 뒤 100년 보호 → 2037년 말까지 보호 |',
             '| 스토코프스키·필라델피아 1927 관현악 편곡 (archive.org SchubertMomentsMusicauxNo.3) | CC BY 3.0(올린 사람 표시) | 미국에서 2027년 말까지 녹음 보호, 올린 사람이 권리자 아님 |',
             '| 루돌프 제르킨 1956 (IMSLP #718066) | "Public Domain - Non-PD US" | 미국에서 보호 중 |',
             '| Charlie Albright (IMSLP #373568) | CC BY-NC-ND 4.0 | 상업 금지·변경 금지 |',
             '| AurbanniAudio (Jamendo) | CC BY-NC-ND 3.0 | 상업 금지·변경 금지 |',
             '| 1906~1916 SP 녹음 (LoC National Jukebox: Bourdon·Parlow·Prince\'s Orchestra) | 퍼블릭 도메인(미국 1923년 전 발행) | 편곡·잡음이 심하고 조성 분석에서 F단조가 나오지 않아 3번인지 확인 안 됨 |',
             '| Musopen.org 곡 페이지 | — | 사이트 보안 확인(봇 차단)으로 열지 못함. Musopen archive.org 꾸러미에는 이 곡 없음 |']
    (OUT / 'CREDITS.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(ID, t['durationSec'], t['lufs'], t['bytes'])


if __name__ == '__main__':
    main()
