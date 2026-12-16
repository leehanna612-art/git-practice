// 릴리스노트와 파일별 버전을 그린다. data-release-notes · data-asset-versions 에 적힌 JSON 을 읽는다.
const MODE_LABELS = { diff: 'Diff 확인', new: '신규 추가', overwrite: '덮어쓰기', delete: '삭제' }

const element = (tag, className, ...children) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

// [글자](https://github.com/...) 형태만 링크로 바꾸고 나머지는 글자 그대로 둔다.
const withLinks = (text) => {
  const nodes = []
  let cursor = 0
  for (const match of text.matchAll(/\[([^\]]+)\]\((https:\/\/github\.com\/[^)\s]+)\)/g)) {
    const link = element('a', '', match[1])
    Object.assign(link, { href: match[2], target: '_blank', rel: 'noopener noreferrer' })
    nodes.push(text.slice(cursor, match.index), link)
    cursor = match.index + match[0].length
  }
  return [...nodes, text.slice(cursor)]
}

const renderChange = (change) => {
  if (change.type === 'group') return element('h4', 'group', change.title)
  if (change.type === 'handoff') {
    const details = change.details.flatMap(({ label, value }) => [element('dt', '', label), element('dd', '', ...withLinks(value))])
    const badge = element('span', `badge ${change.mode}`, MODE_LABELS[change.mode])
    return element('div', 'card', badge, element('strong', '', change.title), element('dl', '', ...details))
  }
  const nature = /^작업 성격:\s*(.+?)\s*\/\s*검토:\s*(가볍게|보통|꼼꼼히)\s*(?:—\s*(.+))?$/.exec(change)
  if (nature) {
    const badge = element('span', `badge ${nature[2]}`, `검토: ${nature[2]}`)
    return element('p', '', badge, element('strong', '', nature[1]), nature[3] ? ` ${nature[3]}` : '')
  }
  return element('p', '', ...withLinks(change))
}

const renderRelease = ({ version, releasedAt, changes }) =>
  element(
    'article',
    'release',
    element('div', '', element('h3', '', version), element('time', '', releasedAt)),
    element('div', 'changes', ...changes.map(renderChange)),
  )

const renderAssets = (assets) => {
  const head = element('tr', '', ...['파일', '경로', '버전'].map((text) => element('th', '', text)))
  for (const cell of head.children) cell.scope = 'col'
  const rows = assets.map(({ name, path, version, isCurrent }) => {
    const badge = isCurrent ? element('span', 'badge new', '이번 릴리스') : ''
    return element('tr', isCurrent ? 'current' : '', element('td', '', name), element('td', '', path), element('td', '', `${version} `, badge))
  })
  return element('table', 'assets', element('thead', '', head), element('tbody', '', ...rows))
}

const load = async (container, url, render) => {
  if (!container) return
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(response.status)
    render(await response.json())
  } catch {
    container.textContent = '내용을 불러오지 못했습니다. 파일을 직접 열었다면 yarn dev 로 실행해 주세요.'
  }
}

const list = document.querySelector('[data-release-notes]')
await load(list, list.dataset.releaseNotes, ({ releases }) => {
  list.replaceChildren(...(releases.length > 0 ? releases.map(renderRelease) : ['아직 릴리스가 없습니다. main 에 push 하면 첫 버전이 만들어집니다.']))
})

const table = document.querySelector('[data-asset-versions]')
await load(table, table?.dataset.assetVersions, ({ version, assets }) => {
  document.getElementById('version').textContent = version ?? '릴리스 전'
  table.replaceChildren(version ? renderAssets(assets) : '첫 릴리스 후에 표시됩니다.')
})
