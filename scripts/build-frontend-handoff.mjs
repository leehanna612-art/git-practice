// 개발자 전달본 생성: 화면에 필요한 파일만 담고 작업 도구(scripts · docs · .github · 초안)는 뺀다.
// 사용법: node scripts/build-frontend-handoff.mjs <출력 폴더>
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const output = process.argv[2] && resolve(process.argv[2])
if (!output || existsSync(join(output, '.git'))) throw new Error('저장소가 아닌 출력 폴더를 지정해야 합니다.')

rmSync(output, { recursive: true, force: true })
mkdirSync(join(output, 'data'), { recursive: true })

for (const file of readdirSync('.').filter((name) => name.endsWith('.html'))) cpSync(file, join(output, file))
cpSync('assets', join(output, 'assets'), { recursive: true })
for (const file of readdirSync('data').filter((name) => name.endsWith('.generated.json'))) {
  cpSync(join('data', file), join(output, 'data', file))
}

const { version } = JSON.parse(readFileSync('data/asset-versions.generated.json', 'utf8'))
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
writeFileSync(
  join(output, 'README.md'),
  `# 프론트엔드 전달본

main 릴리스에서 자동 생성한 브랜치입니다. 직접 수정하면 다음 릴리스 때 덮어써집니다.

- 버전: ${version ?? '릴리스 전'}
- 원본 커밋: ${commit}
`,
)
console.log(`전달본 생성 완료: ${output}`)
