// RELEASE_NOTES_DRAFT.md 의 형식 정의와 해석. verify 와 릴리스노트 생성이 함께 쓴다.
export const DRAFT_PATH = 'RELEASE_NOTES_DRAFT.md'

export const CARD_MODES = {
  'Diff 확인': 'diff',
  '신규 추가': 'new',
  덮어쓰기: 'overwrite',
  삭제: 'delete',
}

export const EMPTY_DRAFT = `# 다음 릴리스 변경사항

<!--
이 주석 안의 내용은 릴리스노트에 들어가지 않습니다. 아래 형식을 주석 밖에 복사해서 쓰세요.
초안을 비워 두면 커밋 제목이 자동으로 릴리스노트가 됩니다(최대 8개).
릴리스가 성공하면 이 파일은 자동으로 비워집니다.

# 작업: 메인 화면 문구 수정

- 작업 성격: 문구 수정 / 검토: 가볍게 — 제목 한 줄만 바뀜

## [Diff 확인]

### 메인 제목 변경
- 대상: index.html
- 변경: 제목을 '배포 연습 페이지'로 수정
- 결과: 첫 화면 제목이 바뀜
- 커밋: [변경사항 보기](https://github.com/{아이디}/{레포}/commit/{커밋해시})

종류: [Diff 확인] 일부만 수정 · [신규 추가] 새 파일 · [덮어쓰기] 파일 통째로 교체 · [삭제] 파일 제거
검토: 가볍게 · 보통 · 꼼꼼히
내용이 여러 줄이면 라벨 아래에 두 칸 들여 쓴 '- ' 줄을 이어 씁니다.
-->
`

export const parseDraft = (draft) => {
  const changes = []
  const problems = []
  let mode
  let card
  let detail

  const closeCard = () => {
    if (card) {
      changes.push(card)
      if (!card.details.some(({ label, value }) => label === '대상' && value)) {
        problems.push(`'${card.title}' 카드에 '- 대상: 파일경로' 줄이 없습니다.`)
      }
    }
    card = undefined
    detail = undefined
  }

  for (const line of draft.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const text = line.trim()
    let match

    if ((match = /^#\s+작업:\s*(.+)$/.exec(text))) {
      closeCard()
      mode = undefined
      changes.push({ type: 'group', title: match[1] })
    } else if ((match = /^##\s+(.+)$/.exec(text))) {
      closeCard()
      mode = CARD_MODES[/^\[(.+)\]$/.exec(match[1])?.[1]]
      if (!mode) problems.push(`알 수 없는 종류입니다: '${text}'`)
    } else if ((match = /^###\s+(.+)$/.exec(text))) {
      closeCard()
      if (mode) card = { type: 'handoff', mode, title: match[1], details: [] }
      else problems.push(`'${text}' 위에 '## [종류]' 줄이 필요합니다.`)
    } else if (detail && (match = /^\s{2,}-\s+(.+)$/.exec(line))) {
      detail.value = [detail.value, match[1].trim()].filter(Boolean).join('\n')
    } else if (card && (match = /^-\s+([^:]+):\s*(.*)$/.exec(text))) {
      detail = { label: match[1].trim(), value: match[2].trim() }
      card.details.push(detail)
    } else if (!mode && (match = /^-\s+(.+)$/.exec(text))) {
      changes.push(match[1])
    }
  }

  closeCard()
  if (JSON.stringify(changes).includes('/commit/{')) problems.push('커밋 링크의 {커밋해시} 자리를 실제 값으로 바꾸세요.')
  return { changes, problems }
}
