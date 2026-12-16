// 다음 릴리스 버전 계산: PATCH는 0~9만 쓰고, 9 다음에는 MINOR를 올린다.
import { pathToFileURL } from 'node:url'

export const resolveNextVersion = (latest) => {
  const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(latest ?? '')
  if (!match) throw new Error(`vX.Y.Z 형식의 최신 버전이 필요합니다: ${latest}`)
  const [major, minor, patch] = match.slice(1).map(Number)
  return patch >= 9 ? `v${major}.${minor + 1}.0` : `v${major}.${minor}.${patch + 1}`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(resolveNextVersion(process.argv[2]))
}
