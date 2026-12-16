# 연습 순서

명령은 한 줄씩 실행하고, 중간중간 `git status` 로 상태를 확인하세요.

## 릴리스 순서 (모든 연습에서 반복)

```powershell
git switch work
git push
git switch main
git pull
git merge work
git push
```

GitHub 의 Actions 탭에서 초록색 체크를 확인한 뒤, 자동으로 생긴 릴리스 커밋을 받아 `work` 에도 맞춥니다.

```powershell
git pull
git switch work
git merge main
git push
```

마지막 묶음을 빼먹으면 `work` 의 초안이 비워지지 않아 다음 머지에서 충돌이 나기 쉽습니다.

## 연습 1. 커밋 제목으로 자동 릴리스노트

1. `index.html` 의 안내 문구를 고칩니다.
2. `git add index.html`
3. `git commit -m "fix(home): 안내 문구 수정"`
4. `yarn release:preview` 로 커밋 제목이 모이는지 봅니다.
5. 릴리스 순서를 진행합니다.

## 연습 2. 릴리스노트 카드 직접 쓰기

1. 화면을 고치고 커밋합니다.
2. 방금 커밋의 전체 해시를 확인합니다: `git log -1 --format=%H`
3. `RELEASE_NOTES_DRAFT.md` 주석 안의 예시를 주석 밖(파일 맨 아래)에 복사해 채웁니다. 커밋 링크에 해시를 넣습니다.
4. `yarn release:preview` 로 확인합니다.
5. `git add RELEASE_NOTES_DRAFT.md`
6. `git commit -m "docs(release-notes): 안내 문구 카드 추가"`
7. 릴리스 순서를 진행합니다. 끝나면 초안이 다시 비어 있습니다.

## 버전 태그 살펴보기

| 알고 싶은 것 | 명령 |
| --- | --- |
| GitHub 의 태그 받기 | `git fetch --tags` |
| 버전 목록 (최신순) | `git tag --sort=-v:refname` |
| 두 버전 사이의 커밋 | `git log --oneline v0.0.1..v0.0.2` |
| 두 버전 사이에 바뀐 파일 | `git diff --stat v0.0.1 v0.0.2` |
| 어떤 커밋이 들어간 첫 버전 | `git describe --tags --contains 커밋해시` |

화면의 '파일별 버전' 표는 마지막 명령과 같은 방식으로 계산합니다.

## 전달용 브랜치 살펴보기

릴리스가 끝나면 `frontend-handoff` 브랜치도 자동으로 갱신됩니다. 직접 수정하지 않고 확인만 합니다.

```powershell
git fetch
git log --oneline origin/frontend-handoff
git ls-tree -r --name-only origin/frontend-handoff
```

`main` 과 이력이 이어지지 않는 별도 브랜치이고, `scripts` 와 `docs` 가 빠져 있는 것을 확인해 보세요.

## 연습 3. 자동 검사에 걸려 보기

1. `index.html` 의 `<html lang="ko">` 를 `<html>` 로 바꾸고 커밋합니다.
2. `git push` 가 거부되는지 확인합니다.
3. 다시 고쳐 새로 커밋하고 push 합니다.

## 연습 4. 임시 기능 브랜치 (선택)

```powershell
git switch work
git switch -c feature/main-banner
```

작업하고 커밋한 뒤 `work` 로 합칩니다.

```powershell
git switch work
git merge feature/main-banner
git branch -d feature/main-banner
```

## 연습 5. 충돌 풀기 (선택)

1. `feature/conflict-test` 브랜치를 만들고 `index.html` 의 제목(h1)을 고쳐 커밋합니다.
2. `work` 로 돌아와 같은 줄을 다르게 고쳐 커밋합니다.
3. `git merge feature/conflict-test` 를 실행하면 충돌이 납니다.
4. 파일에서 `<<<<<<<`, `=======`, `>>>>>>>` 표시를 지우고 남길 내용만 둡니다.
5. `git add index.html` 다음 `git commit` 으로 마무리합니다. 포기하려면 `git merge --abort` 를 씁니다.

## 되돌리기

| 상황 | 명령 |
| --- | --- |
| 커밋 전, 파일 수정을 버리고 싶다 (복구 불가) | `git restore 파일명` |
| `git add` 만 취소하고 싶다 | `git restore --staged 파일명` |
| 이미 push 한 커밋을 취소하고 싶다 | `git revert 커밋해시` |
