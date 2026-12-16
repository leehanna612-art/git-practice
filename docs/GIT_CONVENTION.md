# Git 규칙

## 브랜치

| 브랜치 | 역할 | 누가 바꾸나 |
| --- | --- | --- |
| `work` | 평소 작업하고 커밋하는 곳 | 나 |
| `main` | 공유용 안정 버전. push 하면 릴리스된다 | `work` 머지로만 갱신 |
| `frontend-handoff` | 개발자 전달용. 화면 파일만 따로 빌드해 담는다 | GitHub Actions (직접 수정 금지) |

직접 작업하는 브랜치는 `work` 와 `main` 두 개다. 따로 떼어 연습할 때만 `work` 에서 `feature/이름` 을 잠깐 만들고, 합친 뒤 지운다.

## 커밋 메시지

`type(scope): 제목` 형식으로 쓴다. 제목은 한글로, 끝에 마침표 없이 쓴다. 한 커밋에는 변경 하나만 담는다.

| type | 언제 |
| --- | --- |
| `feat` | 기능이나 화면 추가 |
| `fix` | 오류 수정 |
| `docs` | 문서, 릴리스노트 |
| `style` | 동작에 영향 없는 모양, 포맷 |
| `refactor` | 동작은 그대로, 구조만 개선 |
| `perf` / `test` / `build` / `chore` | 성능 / 테스트 / 빌드 / 설정 등 잡무 |

예: `feat(home): 안내 문구 추가`, `docs(release-notes): 안내 문구 카드 추가`

## 버전

- 버전은 Git 태그(`vX.Y.Z`)가 기준이다. `package.json` 의 version 은 쓰지 않는다.
- `main` 에 push 할 때마다 마지막 자리가 1 오른다. 9 다음은 가운데 자리가 오른다. 예: `v0.0.9` → `v0.1.0`
- 커밋 type 은 버전에 영향을 주지 않는다.
- 태그는 GitHub Actions 가 `chore(release): vX.Y.Z` 커밋에 단다. 손으로 만들지 않는다.
- 파일별 버전은 그 파일이 마지막으로 바뀐 릴리스 버전이며, Git 이력에서 자동 계산한다. 표시할 파일은 `data/assets.json` 에 이름과 경로만 추가한다.

## 릴리스노트

- `RELEASE_NOTES_DRAFT.md` 에 쓴 내용이 다음 버전의 릴리스노트가 된다.
- 비워 두면 커밋 제목을 최대 8개까지 자동으로 모은다.
- `data/*.generated.json` 은 자동 생성 파일이라 직접 고치지 않는다.

## 자동 검사

`git push` 할 때 `yarn verify` 가 실행되고, 실패하면 push 가 막힌다. `--no-verify` 로 건너뛰지 않는다.
