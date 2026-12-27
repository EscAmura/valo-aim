# 발로 에임 연습장

발로란트 감도와 시야각으로 연습하는 윈도우용 에임 트레이너입니다. 라이엇 게임즈와 관계없는 비공식 도구입니다.

- `update.json`: 설치된 프로그램이 확인하는 업데이트 파일
- `src/game.html`: 게임 본체(여기를 고칩니다). `python3 assemble.py`가 `vendor/three.js`와 합쳐 `src/index.html`을 만듭니다
- `main.js`: 프로그램 창과 자동 업데이트

새 버전 만들기: `python3 assemble.py` 다음 `node make-update.js 1.0.3 "바뀐 점"`을 실행하고 `dist/update.json`을 저장소 맨 위에 올립니다.

3D 엔진은 three.js 0.187.0(MIT)입니다. 글꼴(Black Han Sans, IBM Plex Sans KR)의 라이선스는 `fonts` 폴더에 있습니다.
