# git-practice

`work` 에서 작업하고 `main` 에 push 하면 버전과 릴리스노트가 자동으로 만들어지는 흐름을 연습하는 저장소입니다.

```
work 커밋 ─▶ work push ─▶ main 에 머지 ─▶ main push ─▶ GitHub Actions
             (자동 검사)                                 검사 → 버전 → 릴리스노트 → 태그
                                                            └▶ 전달본 빌드 → frontend-handoff
```

- 규칙: [docs/GIT_CONVENTION.md](docs/GIT_CONVENTION.md)
- 연습 순서: [docs/PRACTICE.md](docs/PRACTICE.md)

| 명령 | 하는 일 |
| --- | --- |
| `yarn setup` | push 전 자동 검사 켜기. 새로 clone 했을 때 한 번 실행 |
| `yarn dev` | `http://localhost:3100` 에서 화면 확인 |
| `yarn verify` | 자동 검사 직접 실행 |
| `yarn release:preview` | 다음 버전의 릴리스노트와 파일별 버전 미리보기. 파일은 바뀌지 않음 |
| `yarn frontend-handoff` | 전달본을 `dist/frontend-handoff` 에 만들어 미리 확인 |

Node.js 와 Yarn 만 있으면 되고, 설치할 패키지는 없습니다.
