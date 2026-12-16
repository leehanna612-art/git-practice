#!/usr/bin/env bash
# 빌드한 전달본을 frontend-handoff 브랜치에 이력을 쌓으며 올린다. GitHub Actions 전용.
# 사용법: RELEASE_VERSION=vX.Y.Z bash scripts/publish-frontend-handoff.sh <전달본 폴더>
set -euo pipefail

source_dir=$1
branch=frontend-handoff
source_commit=$(git rev-parse HEAD)
publish_dir="$(mktemp -d)/publish"

if git ls-remote --exit-code --heads origin "$branch" > /dev/null; then
  git fetch --no-tags origin "$branch"
  git worktree add --detach "$publish_dir" FETCH_HEAD
else
  git worktree add --detach "$publish_dir" HEAD
  git -C "$publish_dir" switch --orphan "$branch"
fi

git -C "$publish_dir" rm -rq --ignore-unmatch .
mkdir -p "$publish_dir"
cp -R "$source_dir/." "$publish_dir/"
git -C "$publish_dir" add --all

if git -C "$publish_dir" diff --cached --quiet; then
  echo '변경된 전달 파일이 없습니다.'
  exit 0
fi
git -C "$publish_dir" commit -m "chore: sync frontend handoff ${RELEASE_VERSION} from ${source_commit}"
git -C "$publish_dir" push origin "HEAD:refs/heads/${branch}"
