// 릴리스노트와 파일별 버전 생성. 실제 생성은 main push 때 GitHub Actions 가 하고, 로컬에서는 --preview 로 미리 보기만 한다.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { DRAFT_PATH, EMPTY_DRAFT, parseDraft } from './release-draft.mjs'
import { resolveNextVersion } from './resolve-release-version.mjs'

const RECENT = 'data/release-notes.generated.json' // 메인 화면용, 최근 30개
const ARCHIVE = 'data/release-notes-archive.generated.json' // 아카이브용, 전체
const ASSETS = 'data/assets.json' // 버전을 표시할 파일·폴더 목록 (직접 관리)
const ASSET_VERSIONS = 'data/asset-versions.generated.json'
const preview = process.argv.includes('--preview')

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const readReleases = (path) => JSON.parse(readFileSync(path, 'utf8')).releases
const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

const latestTag = git('tag', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=-v:refname').split('\n')[0]
const version = process.env.RELEASE_VERSION ?? (preview ? resolveNextVersion(latestTag || 'v0.0.0') : undefined)
if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('RELEASE_VERSION=vX.Y.Z 가 필요합니다.')

const draftChanges = parseDraft(readFileSync(DRAFT_PATH, 'utf8')).changes
const commitChanges = git('log', latestTag ? `${latestTag}..HEAD` : 'HEAD', '--no-merges', '--format=%s')
  .split('\n')
  .filter((subject) => subject && !subject.startsWith('chore(release):'))
  .map((subject) => subject.replace(/^(?:feat|fix|docs|style|refactor|perf|test|chore|build|ci)(?:\([^)]*\))?!?:\s*/, ''))

// 경로가 마지막으로 바뀐 커밋을 찾고, 그 커밋을 포함하는 가장 가까운 태그를 그 파일의 버전으로 본다.
// 아직 어떤 태그에도 들어가지 않았으면 이번에 만들 버전이다.
const resolveAssetVersion = (path) => {
  const commit = git('log', '-1', '--format=%H', '--', path)
  if (!commit) return '-'
  try {
    const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    return execFileSync('git', ['describe', '--tags', '--match', 'v*', '--contains', commit], options).trim().split(/[~^]/)[0]
  } catch {
    return version
  }
}
const assets = JSON.parse(readFileSync(ASSETS, 'utf8')).assets.map(({ name, path }) => {
  const assetVersion = resolveAssetVersion(path)
  return { name, path, version: assetVersion, isCurrent: assetVersion === version }
})

const source = draftChanges.length > 0 ? '직접 쓴 초안' : '커밋 제목 자동 수집'
const changes = draftChanges.length > 0 ? draftChanges : [...new Set(commitChanges)].slice(0, 8)
const release = {
  version,
  releasedAt: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()),
  changes: changes.length > 0 ? changes : ['릴리스 정보 갱신'],
}

if (preview) {
  console.log(`다음 릴리스 미리보기 (${source})\n`)
  console.log(JSON.stringify(release, null, 2))
  console.log('\n파일별 버전 (★ = 이번에 바뀜)')
  for (const asset of assets) console.log(`${asset.isCurrent ? '★' : ' '} ${asset.version}  ${asset.name} (${asset.path})`)
} else {
  const withRelease = (path) => [release, ...readReleases(path).filter((item) => item.version !== version)]
  writeJson(RECENT, { releases: withRelease(RECENT).slice(0, 30) })
  writeJson(ARCHIVE, { releases: withRelease(ARCHIVE) })
  writeJson(ASSET_VERSIONS, { version, assets })
  writeFileSync(DRAFT_PATH, EMPTY_DRAFT)
  console.log(`${version} 릴리스노트 생성 완료 (${source})`)
}
