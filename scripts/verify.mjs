// push 전 자동 검사. 릴리스 때는 전달본 폴더에서도 실행한다. 하나라도 실패하면 pre-push 훅이 push 를 막는다.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { DRAFT_PATH, parseDraft } from './release-draft.mjs'

const problems = []

for (const file of readdirSync('.').filter((name) => name.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const report = (message) => problems.push(`${file}: ${message}`)

  if (!/^\s*<!doctype html>/i.test(html)) report('<!DOCTYPE html> 이 없습니다.')
  if (!/<html[^>]*\slang="[^"]+"/i.test(html)) report('<html> 에 lang 속성이 없습니다.')
  if (!/<title>\s*\S[^<]*<\/title>/i.test(html)) report('<title> 이 비어 있습니다.')
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\salt=/i.test(tag)) report(`이미지에 alt 가 없습니다: ${tag}`)
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  for (const id of new Set(ids.filter((value, index) => ids.indexOf(value) !== index))) report(`id 가 중복됩니다: ${id}`)
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"#?]+)[^"]*"/g)) {
    if (!/^[a-z]+:|^\/\//i.test(url) && !existsSync(url)) report(`연결된 파일이 없습니다: ${url}`)
  }
}

for (const file of readdirSync('data').filter((name) => name.endsWith('.json'))) {
  try {
    const { assets = [] } = JSON.parse(readFileSync(`data/${file}`, 'utf8'))
    if (file === 'assets.json') for (const { path } of assets) if (!existsSync(path)) throw new Error(`목록에 있는 파일이 없습니다: ${path}`)
  } catch (error) {
    problems.push(`data/${file}: ${error.message}`)
  }
}

// 전달본에는 초안이 없으므로 있을 때만 검사한다.
if (existsSync(DRAFT_PATH)) {
  for (const problem of parseDraft(readFileSync(DRAFT_PATH, 'utf8')).problems) problems.push(`${DRAFT_PATH}: ${problem}`)
}

if (problems.length > 0) {
  console.error(`검사 실패 (${problems.length}건)\n${problems.map((problem) => ` - ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log('검사 통과')
