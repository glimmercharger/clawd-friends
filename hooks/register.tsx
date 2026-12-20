import { atom, read, update } from 'claude-code'
import type { ElementTable, EngineInterface, Register } from 'claude-code'

import type { ClawdAnim } from '../types'

const PALETTE: Record<string, string> = {
  O: '#D97757',
  K: '#1A1A1A',
  R: '#D7263D',
  W: '#F5F5F5',
  Y: '#F2C14E',
  B: '#4EA5D9',
  G: '#3BB273',
  P: '#F28DB2',
  S: '#9AA5B1',
}

const B0 = '...OOOOOOOOOOOO...'
const B1 = '...OO.OOOOOO.OO...'
const B2 = '.OOOOOOOOOOOOOOOO.'
const B3 = '...OOOOOOOOOOOO...'
const B4 = '....O.O....O.O....'

const FRIENDS: { name: string; art: string[] }[] = [
  { name: 'Classic Clawd', art: [B0, B1, B2, B3, B4] },
  { name: 'Santa Clawd', art: ['......RRRRRRWW....', '......RRRRRRRR....', B0, B1, B2, B3, B4] },
  {
    name: 'Cool Clawd',
    art: [B0, B0, '..KKKKKKKKKKKKKK..', '...KKKK....KKKK...', B2, B3, B4],
  },
  {
    name: 'Coffee Clawd',
    art: [
      '...OOOOOOOOOOOO.S.',
      '...OO.OOOOOO.OO.S.',
      '.OOOOOOOOOOOO.WWWW',
      '...OOOOOOOOOO.WWW.',
      B4,
    ],
  },
  {
    name: 'Sleepy Clawd',
    art: ['..............SS..', '...............S..', B0, '...OO..OOOO..OO...', B2, B3, B4],
  },
  {
    name: 'Pool Clawd',
    art: [B0, B1, '.PPPPPWWPPWWPPPPP.', '.PPPPPWWPPWWPPPPP.', 'BBBBBBBBBBBBBBBBBB', '.BB..BB..BB..BB...'],
  },
  { name: 'Party Clawd', art: ['........PP........', '......PPPPPP......', B0, B1, B2, B3, B4] },
  { name: 'King Clawd', art: ['...YY.YYYYYY.YY...', '...YYYYYYYYYYYY...', B0, B1, B2, B3, B4] },
  {
    name: 'Cosy Clawd',
    art: [B0, B1, '..RRGGRRGGRRGGRR..', '..RRGGRRGGRRGGRR..', B2, B3, B4],
  },
  {
    name: 'Waving Clawd',
    art: [
      '.O................',
      '..O...............',
      '..OOOOOOOOOOOOO...',
      '...OO.OOOOOO.OO...',
      '...OOOOOOOOOOOOOO.',
      B3,
      B4,
    ],
  },
  { name: 'Wizard Clawd', art: ['.......BBBB.....Y.', '....BBBBBBBBBB....', B0, B1, B2, B3, B4] },
]

const POOF = [
  ['.......Y..Y.......', '....Y..........Y..', '..Y.....YY......Y.', '......Y....Y......', '...Y...........Y..', '.......Y...Y......'],
  ['..Y............Y..', '........Y.........', '.....Y......Y.....', '..........Y.......', '.Y......Y.......Y.', '....Y.......Y.....'],
]

const QUADRANT = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'

type Span = { text: string; color?: string; inverse?: boolean }
type Cell = { ink: string; bits: number }

const draw = (art: string[]): Span[][] => {
  const width = Math.max(...art.map(r => r.length))
  const rows = art.map(r => r.padEnd(width, '.'))
  if (rows.length % 2) rows.push('.'.repeat(width))
  const grid: Cell[][] = []
  for (let y = 0; y < rows.length; y += 2) {
    const line: Cell[] = []
    for (let x = 0; x < width; x += 2) {
      const px = [rows[y]![x], rows[y]![x + 1], rows[y + 1]![x], rows[y + 1]![x + 1]].map(c => c ?? '.')
      const counts = new Map<string, number>()
      for (const c of px) if (c !== '.') counts.set(c, (counts.get(c) ?? 0) + 1)
      let ink = '.'
      for (const [c, n] of counts) {
        const best = counts.get(ink) ?? 0
        if (n > best || (n === best && ink === 'O')) ink = c
      }
      const bits = px.reduce((acc, c, i) => (c === ink && ink !== '.' ? acc | (1 << i) : acc), 0)
      line.push({ ink, bits })
    }
    grid.push(line)
  }
  return grid.map((line, y) => {
    const spans: Span[] = []
    line.forEach((cell, x) => {
      const top = (cell.bits & 3) !== 0
      const bottom = (cell.bits & 12) !== 0
      const below = grid[y + 1]?.[x]
      const holesInside = [0, 1, 2, 3].every(i => {
        if (cell.bits & (1 << i)) return true
        const row = rows[y * 2 + (i >> 1)]!
        const px = x * 2 + (i & 1)
        return /[^.]/.test(row.slice(0, px)) && /[^.]/.test(row.slice(px + 1))
      })
      const isFilled =
        holesInside && bottom && (top || (below !== undefined && (below.bits & 3) !== 0))
      const color = cell.bits ? PALETTE[cell.ink] : undefined
      const glyph = QUADRANT[isFilled ? 15 - cell.bits : cell.bits] ?? ' '
      const inverse = isFilled || undefined
      const last = spans[spans.length - 1]
      if (last && last.color === color && last.inverse === inverse) last.text += glyph
      else spans.push({ text: glyph, color, inverse })
    })
    return spans
  })
}

const ALL = [...FRIENDS.map(f => f.art), ...POOF]
const WIDTH = Math.max(...ALL.map(a => Math.ceil(Math.max(...a.map(r => r.length)) / 2))) + 1

const pick = atom({ plugin: 'clawd-friends', key: 'pick' } as const, 0)
const anim = atom({ plugin: 'clawd-friends', key: 'anim' } as const, { shift: 0, poof: 0 } as ClawdAnim)

const randomOther = (current: number) => {
  const n = Math.floor(Math.random() * (FRIENDS.length - 1))
  return n >= current ? n + 1 : n
}

const MINUTES: Record<string, number> = {
  '1 minute': 1,
  '5 minutes': 5,
  '15 minutes': 15,
  '30 minutes': 30,
  '1 hour': 60,
}

const HELP = [
  '/clawd: swap the Clawd for another one (or click the one in the banner)',
  '/clawd help: show this',
  '/config, under clawd-friends, has the settings:',
  '  Auto-change: swap it by itself on a timer, on or off',
  '  Auto-change every: how often, from 1 minute to 1 hour',
  '  Clawd beside the prompt: the one next to the prompt, on or off',
].join('\n')

let isBusy = false

async function swap($: EngineInterface) {
  if (isBusy) return
  isBusy = true
  try {
    const frames: ClawdAnim[] = [
      { shift: 1, poof: 0 },
      { shift: 0, poof: 0 },
      { shift: 1, poof: 0 },
      { shift: 0, poof: 1 },
      { shift: 0, poof: 2 },
    ]
    for (const frame of frames) {
      await update($, anim, () => frame)
      await $.clock.sleep(110)
    }
    const current = await read($, pick)
    await update($, pick, () => randomOther(current))
    await update($, anim, () => ({ shift: 0, poof: 0 }))
  } finally {
    isBusy = false
  }
}

const sprite = ({ Box, Text }: Pick<ElementTable, 'Box' | 'Text'>, art: string[], shift: number) => (
  <Box mono flexDirection="column" width={WIDTH} paddingLeft={shift}>
    {draw(art).map((spans, y) => (
      <Text key={`r${y}`}>
        {spans.map((s, i) => (
          <Text key={`s${i}`} color={s.color} inverse={s.inverse}>
            {s.text}
          </Text>
        ))}
      </Text>
    ))}
  </Box>
)

export const register: Register = (on, options) => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'clawd',
      description: 'Swap the Clawd for another one; /clawd help lists the settings',
      argumentHint: '[help]',
    })
    const current = await read($, pick)
    await update($, pick, () => randomOther(current))
    await update($, anim, () => ({ shift: 0, poof: 0 }))
    if (options.auto_change) {
      const minutes = MINUTES[String(options.auto_change_every)] ?? 5
      $.clock.every(minutes * 60_000, () => void swap($))
    }
    return next(e)
  })

  on('command.run', { command: 'clawd' }, async ($, e) => {
    if (e.args.trim().toLowerCase() === 'help') return { text: HELP }
    await swap($)
    const friend = FRIENDS[await read($, pick)] ?? FRIENDS[0]!
    return { text: `${friend.name} says hi!` }
  })

  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    if (!e.props.isLive) return next(e)

    const { Box, Button, Text } = $.ui.resolve(e)
    const friend = FRIENDS[(await read($, pick)) % FRIENDS.length] ?? FRIENDS[0]!
    const { shift, poof } = await read($, anim)
    const art = poof ? (POOF[poof - 1] ?? friend.art) : friend.art
    const { version, model, plan, cwd } = e.props

    return (
      <Box flexDirection="row" gap={1} alignItems="flex-start">
        <Button key="clawd" plain label={friend.name} onPress={() => swap($)}>
          {sprite({ Box, Text }, art, shift)}
        </Button>
        <Box flexDirection="column">
          <Text>
            <Text bold>Claude Code</Text>
            <Text dimColor> v{version}</Text>
          </Text>
          <Text dimColor>{[model, plan].filter(Boolean).join(' · ')}</Text>
          {cwd ? <Text dimColor>{cwd}</Text> : null}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (options.beside_prompt === false || e.props.maxColumns < WIDTH) return next(e)

    const friend = FRIENDS[(await read($, pick)) % FRIENDS.length] ?? FRIENDS[0]!
    const { shift, poof } = await read($, anim)
    const art = poof ? (POOF[poof - 1] ?? friend.art) : friend.art

    return sprite($.ui.resolve(e), art, shift)
  })
}
