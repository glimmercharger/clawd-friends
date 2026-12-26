import { atom, read, update } from 'claude-code'
import type { ElementTable, EngineInterface, Register, Timer } from 'claude-code'

import type { ClawdAnim, ClawdPart, ClawdRun } from '../types'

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
  A: '#F28C28',
  I: '#5B5BD6',
  V: '#A45EE5',
  N: '#C8915A',
}

const B0 = '...OOOOOOOOOOOO...'
const B1 = '...OO.OOOOOO.OO...'
const B2 = '.OOOOOOOOOOOOOOOO.'
const B3 = '...OOOOOOOOOOOO...'
const B4 = '....O.O....O.O....'

type Friend = { name: string; art: string[]; plain?: boolean; colors?: Record<string, string>; pride?: boolean }

const FLAG_SHAPE = [
  '...OOOOOOOOOOOO...',
  '...OO.OOOOOO.OO...',
  'OOOOOOOOOOOOOOOOOO',
  '...OOOOOOOOOOOO...',
  '....O.O....O.O....',
]

const flag = (name: string, stripes: string[]): Friend => {
  const colors: Record<string, string> = {}
  stripes.forEach((color, i) => {
    colors[String(i + 1)] = color
  })
  const art = FLAG_SHAPE.map((row, r) =>
    [...row]
      .map((c, x) =>
        c === '.' ? '.' : String(Math.floor(((Math.floor(x / 2) + Math.floor(r / 2)) * stripes.length) / 11) + 1),
      )
      .join(''),
  )
  return { name, art, colors, pride: true }
}

const DARK = '#444444'

const PRIDE: Friend[] = [
  flag('MLM Clawd', ['#078D70', '#98E8C1', '#FFFFFF', '#7BADE2', '#3D1A78']),
  flag('Bi Clawd', ['#D60270', '#D60270', '#9B4F96', '#0038A8', '#0038A8']),
  flag('Lesbian Clawd', ['#D52D00', '#EF7627', '#FF9A56', '#FFFFFF', '#D162A4', '#B55690', '#A30262']),
  flag('Demiboy Clawd', ['#7F7F7F', '#C4C4C4', '#9AD9EB', '#FFFFFF', '#9AD9EB', '#C4C4C4', '#7F7F7F']),
  flag('Demigirl Clawd', ['#7F7F7F', '#C4C4C4', '#FFAEC9', '#FFFFFF', '#FFAEC9', '#C4C4C4', '#7F7F7F']),
  flag('Trans Clawd', ['#5BCEFA', '#F5A9B8', '#FFFFFF', '#F5A9B8', '#5BCEFA']),
  flag('Non-binary Clawd', ['#FCF434', '#FFFFFF', '#9C59D1', DARK]),
  flag('Pan Clawd', ['#FF218C', '#FFD800', '#21B1FF']),
  flag('Ace Clawd', [DARK, '#A3A3A3', '#FFFFFF', '#800080']),
  flag('Aro Clawd', ['#3DA542', '#A7D379', '#FFFFFF', '#A9A9A9', DARK]),
  flag('Genderfluid Clawd', ['#FF76A4', '#FFFFFF', '#C011D7', DARK, '#2F3CBE']),
]

const FRIENDS: Friend[] = [
  { name: 'Classic Clawd', art: [B0, B1, 'OOOOOOOOOOOOOOOOOO', B3, B4] },
  {
    name: 'Santa Clawd',
    art: [
      '........RRRRWW....',
      '......RRRRRRRR....',
      '...WWWWWWWWWWWW...',
      '...WWWWWWWWWWWW...',
      B1,
      B0,
      B2,
      B3,
      B4,
    ],
  },
  {
    name: 'Rainbow Clawd',
    art: [
      '...AYYGGBBIIVVR...',
      '...AY.GGBBII.VR...',
      'AAYYGGBBIIVVRRAAYY',
      '...YGGBBIIVVRRA...',
      '....B.I....R.A....',
    ],
  },
  {
    name: 'Coffee Clawd',
    art: [
      '...OOOOOOOOOOOO.S.',
      '...OO.OOOOOO.OO..S',
      '.OOOOOOOOOOOOOOOWW',
      '...OOOOOOOOOOOO.WW',
      B4,
    ],
  },
  {
    name: 'Sleepy Clawd',
    art: ['..............z.Z.', '..................', B0, '...OOeOOOOOOeOO...', B2, B3, B4],
  },
  {
    name: 'Pool Clawd',
    art: [B0, B1, '.PPPPPWWPPWWPPPPP.', '.PPPPPWWPPWWPPPPP.', 'BBBBBBBBBBBBBBBBBB', 'BBBBBBBBBBBBBBBBBB'],
  },
  { name: 'Party Clawd', art: ['........PP........', '......PPPPPP......', B0, B1, B2, B3, B4] },
  { name: 'King Clawd', art: ['...YYYYYjjYYYYY...', '...YYYYYjjYYYYY...', B0, B1, B2, B3, B4] },
  {
    name: 'Cosy Clawd',
    art: [B0, B1, '.ORRGGRRGGRRGGRRO.', '..RRGGRRGGRRGGRR..', B4],
  },
  {
    name: 'Alien Clawd',
    art: [
      '.....G......G.....',
      '.....G......G.....',
      '...GGGGGGGGGGGG...',
      '...GG.GGGGGG.GG...',
      'GGGGGGGGGGGGGGGGGG',
      '...GGGGGGGGGGGG...',
      '....G.G....G.G....',
    ],
  },
  {
    name: 'Wizard Clawd',
    art: [
      '........BB......g.',
      '.......BBBB.......',
      '......BBBBBB....NN',
      '....BBBBBBBBBB..NN',
      '...OOOOOOOOOOOO.NN',
      '...OO.OOOOOO.OO.NN',
      '.OOOOOOOOOOOOOOONN',
      '...OOOOOOOOOOOO.NN',
      '....O.O....O.O..NN',
      '................NN',
    ],
  },
  ...PRIDE,
]

const POOF = [
  ['.......Y..Y.......', '....Y..........Y..', '..Y.....YY......Y.', '......Y....Y......', '...Y...........Y..', '.......Y...Y......'],
  ['..Y............Y..', '........Y.........', '.....Y......Y.....', '..........Y.......', '.Y......Y.......Y.', '....Y.......Y.....'],
]

const QUADRANT = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'

type Span = { text: string; color?: string; bg?: string; inverse?: boolean }
type Cell = { ink: string; bits: number; special?: string }

const SPECIAL: Record<string, { glyph: string; color: string; bg?: string; mark?: number }> = {
  e: { glyph: '─', color: '#1A1A1A', bg: '#D97757', mark: 0.15 },
  j: { glyph: '■', color: '#D7263D', bg: '#F2C14E', mark: 0.25 },
  g: { glyph: '■', color: '#F2C14E', mark: 0.25 },
  z: { glyph: 'z', color: '#9AA5B1' },
  Z: { glyph: 'Z', color: '#9AA5B1' },
}

const draw = (art: string[], plain = false, colors?: Record<string, string>): Span[][] => {
  const width = Math.max(...art.map(r => r.length))
  const rows = art.map(r => r.padEnd(width, '.'))
  if (rows.length % 2) rows.push('.'.repeat(width))
  const grid: Cell[][] = []
  for (let y = 0; y < rows.length; y += 2) {
    const line: Cell[] = []
    for (let x = 0; x < width; x += 2) {
      const px = [rows[y]![x], rows[y]![x + 1], rows[y + 1]![x], rows[y + 1]![x + 1]].map(c => c ?? '.')
      const special = Object.keys(SPECIAL).find(k => px.includes(k))
      if (special) {
        line.push({ ink: special, bits: 15, special })
        continue
      }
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
        const ry = y * 2 + (i >> 1)
        const row = rows[ry]!
        const px = x * 2 + (i & 1)
        const column = rows.map(r => r[px] ?? '.').join('')
        return (
          /[^.]/.test(row.slice(0, px)) &&
          /[^.]/.test(row.slice(px + 1)) &&
          /[^.]/.test(column.slice(0, ry)) &&
          /[^.]/.test(column.slice(ry + 1))
        )
      })
      const isFilled =
        !plain &&
        holesInside && bottom && (top || (below !== undefined && (below.bits & 3) !== 0))
      if (cell.special) {
        const sp = SPECIAL[cell.special]!
        spans.push({ text: sp.glyph, color: sp.color, bg: sp.bg })
        return
      }
      const color = cell.bits ? (colors?.[cell.ink] ?? PALETTE[cell.ink]) : undefined
      const glyph = QUADRANT[isFilled ? 15 - cell.bits : cell.bits] ?? ' '
      const inverse = isFilled || undefined
      const last = spans[spans.length - 1]
      if (last && !last.bg && last.color === color && last.inverse === inverse) last.text += glyph
      else spans.push({ text: glyph, color, inverse })
    })
    return spans
  })
}

// The desktop app is not a terminal: its font may lack the block characters
// `draw` uses, and it has no terminal background for `inverse` to swap with.
// So there the Clawd is drawn as filled boxes, one for each run of pixels.
// A special with a `mark` is a small bar on its pixel, towards the middle of
// its cell (where the terminal draws its glyph); one without is a letter.
const solid = (art: string[], colors?: Record<string, string>): ClawdPart[][] => {
  const longest = Math.max(...art.map(r => r.length))
  const width = longest + (longest % 2)
  const rows = art.map(r => r.padEnd(width, '.'))
  if (rows.length % 2) rows.push('.'.repeat(width))
  const add = (runs: ClawdRun[], c: string, isBottom: boolean) => {
    const sp = SPECIAL[c]
    const run: ClawdRun = sp?.mark
      ? { pixels: 1, color: sp.bg ?? '', mark: sp.color, markRows: sp.mark, isMarkLow: !isBottom }
      : { pixels: 1, color: c === '.' ? '' : (colors?.[c] ?? PALETTE[c] ?? '') }
    const last = runs[runs.length - 1]
    if (last && last.color === run.color && last.mark === run.mark && last.isMarkLow === run.isMarkLow)
      last.pixels += 1
    else runs.push(run)
  }
  const lines: ClawdPart[][] = []
  for (let y = 0; y < rows.length; y += 2) {
    const parts: ClawdPart[] = []
    let open: { cells: number; top: ClawdRun[]; bottom: ClawdRun[] } | undefined
    for (let x = 0; x < width; x += 2) {
      const px = [rows[y]![x]!, rows[y]![x + 1]!, rows[y + 1]![x]!, rows[y + 1]![x + 1]!]
      const letter = px.map(c => SPECIAL[c]).find(sp => sp && !sp.mark)
      if (letter) {
        parts.push({ glyph: letter.glyph, color: letter.color })
        open = undefined
        continue
      }
      if (!open) {
        open = { cells: 0, top: [], bottom: [] }
        parts.push(open)
      }
      open.cells += 1
      add(open.top, px[0]!, false)
      add(open.top, px[1]!, false)
      add(open.bottom, px[2]!, true)
      add(open.bottom, px[3]!, true)
    }
    lines.push(parts)
  }
  return lines
}

const ALL = [...FRIENDS.map(f => f.art), ...POOF]
const WIDTH = Math.max(...ALL.map(a => Math.ceil(Math.max(...a.map(r => r.length)) / 2))) + 1

const pick = atom({ plugin: 'clawd-friends', key: 'pick' } as const, 0)
const anim = atom({ plugin: 'clawd-friends', key: 'anim' } as const, { shift: 0, poof: 0 } as ClawdAnim)
const pickPrompt = atom({ plugin: 'clawd-friends', key: 'pickPrompt' } as const, 0)
const animPrompt = atom({ plugin: 'clawd-friends', key: 'animPrompt' } as const, { shift: 0, poof: 0 } as ClawdAnim)
const bag = atom({ plugin: 'clawd-friends', key: 'bag' } as const, [] as number[])
const bagPrompt = atom({ plugin: 'clawd-friends', key: 'bagPrompt' } as const, [] as number[])
const recent = atom({ plugin: 'clawd-friends', key: 'recent' } as const, [] as number[])
const recentPrompt = atom({ plugin: 'clawd-friends', key: 'recentPrompt' } as const, [] as number[])

type Slot = 'banner' | 'prompt'

async function getPick($: EngineInterface, slot: Slot) {
  return slot === 'banner' ? read($, pick) : read($, pickPrompt)
}

async function setPick($: EngineInterface, slot: Slot, value: number) {
  if (slot === 'banner') await update($, pick, () => value)
  else await update($, pickPrompt, () => value)
}

async function getBag($: EngineInterface, slot: Slot) {
  return slot === 'banner' ? read($, bag) : read($, bagPrompt)
}

async function setBag($: EngineInterface, slot: Slot, value: number[]) {
  if (slot === 'banner') await update($, bag, () => value)
  else await update($, bagPrompt, () => value)
}

async function getRecent($: EngineInterface, slot: Slot) {
  return slot === 'banner' ? read($, recent) : read($, recentPrompt)
}

async function setRecent($: EngineInterface, slot: Slot, value: number[]) {
  if (slot === 'banner') await update($, recent, () => value)
  else await update($, recentPrompt, () => value)
}

const randomFrom = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const shuffled = (items: number[], seed: number) => {
  const random = randomFrom(seed)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const swapWith = out[j]!
    out[j] = out[i]!
    out[i] = swapWith
  }
  return out
}

async function nextPick($: EngineInterface, slot: Slot, current: number) {
  if (allowed.length === 1) return allowed[0]!
  let left = (await getBag($, slot)).filter(n => n !== current && allowed.includes(n))
  if (left.length === 0) {
    const seed = Math.floor((await $.clock.now()) * 1000 + Math.random() * 1e9)
    const seen = await getRecent($, slot)
    const order = shuffled(
      allowed.filter(n => n !== current),
      seed,
    )
    left = [...order.filter(n => !seen.includes(n)), ...order.filter(n => seen.includes(n))]
  }
  const [next, ...rest] = left
  await setBag($, slot, rest)
  const chosen = next ?? 0
  await setRecent($, slot, [chosen, ...(await getRecent($, slot)).filter(n => n !== chosen)].slice(0, 5))
  return chosen
}

async function getAnim($: EngineInterface, slot: Slot) {
  return slot === 'banner' ? read($, anim) : read($, animPrompt)
}

async function setAnim($: EngineInterface, slot: Slot, value: ClawdAnim) {
  if (slot === 'banner') await update($, anim, () => value)
  else await update($, animPrompt, () => value)
}


const MINUTES: Record<string, number> = {
  '1 minute': 1,
  '5 minutes': 5,
  '15 minutes': 15,
  '30 minutes': 30,
  '1 hour': 60,
}

const HELP = [
  '/clawd: swap the Clawd for another one (or click it, in the banner or beside the prompt)',
  '/clawd help: show this',
  '/config, under clawd-friends, has the settings:',
  '  Auto-change: swap it by itself on a timer, on or off',
  '  Auto-change every: how often, from 1 minute to 1 hour, or Custom',
  '  Custom auto-change minutes: your own time in minutes, used when Auto-change every is Custom',
  '  Clawd beside the prompt: the one next to the prompt, on or off',
  '  Keep both Clawds the same: off lets the banner and prompt Clawds change on their own',
  '  Your flag: pick a pride flag to get a Clawd in its colours',
  '  Mix in the other Clawds: with a flag picked, also go through the other Clawds',
  '  Auto-update: update clawd-friends by itself when a new version is out, on or off',
].join('\n')

const VERSION = '0.2.11'
const LATEST_URL = 'https://raw.githubusercontent.com/glimmercharger/clawd-friends/main/.claude-plugin/plugin.json'

const isNewer = (latest: string, current: string) => {
  const a = latest.split('.').map(Number)
  const b = current.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0)
  }
  return false
}

async function checkForUpdate($: EngineInterface, autoUpdate: boolean) {
  try {
    const res = await $.http.fetch(LATEST_URL, { timeoutMs: 8000 })
    if (!res.ok) return
    const latest = JSON.parse(res.text).version
    if (typeof latest !== 'string' || !isNewer(latest, VERSION)) return
    if (autoUpdate) {
      const market = await $.process.run(['claude', 'plugin', 'marketplace', 'update', 'will-mods'], {
        timeoutMs: 120000,
      })
      const plugin =
        market.exitCode === 0
          ? await $.process.run(['claude', 'plugin', 'update', 'clawd-friends@will-mods'], { timeoutMs: 120000 })
          : market
      if (plugin.exitCode === 0) {
        $.ui.toast(`Clawd friends updated to v${latest}. Restart Claude Code to see the new Clawds!`, {
          timeoutMs: 15000,
        })
        return
      }
    }
    $.ui.toast(
      `New Clawds are out (v${latest})! Update with: claude plugin marketplace update will-mods && claude plugin update clawd-friends@will-mods`,
      { timeoutMs: 15000 },
    )
  } catch {
    return
  }
}

let autoChange: Timer | undefined

let allowed: number[] = FRIENDS.map((_, i) => i)

const busy = new Set<Slot>()

async function swap($: EngineInterface, slots: Slot[]) {
  if (allowed.length === 1) {
    for (const slot of slots) await setPick($, slot, allowed[0]!)
    return
  }
  const free = slots.filter(slot => !busy.has(slot))
  if (free.length === 0) return
  for (const slot of free) busy.add(slot)
  try {
    const frames: ClawdAnim[] = [
      { shift: 1, poof: 0 },
      { shift: 0, poof: 0 },
      { shift: 1, poof: 0 },
      { shift: 0, poof: 1 },
      { shift: 0, poof: 2 },
    ]
    for (const frame of frames) {
      for (const slot of free) await setAnim($, slot, frame)
      await $.clock.sleep(110)
    }
    for (const slot of free) {
      await setPick($, slot, await nextPick($, slot, await getPick($, slot)))
      await setAnim($, slot, { shift: 0, poof: 0 })
    }
  } finally {
    for (const slot of free) busy.delete(slot)
  }
}

const sprite = (
  { Box, Text }: Pick<ElementTable, 'Box' | 'Text'>,
  art: string[],
  shift: number,
  plain = false,
  colors?: Record<string, string>,
) => (
  <Box mono flexDirection="column" width={WIDTH} paddingLeft={shift}>
    {draw(art, plain, colors).map((spans, y) => (
      <Text key={`r${y}`}>
        {spans.map((s, i) => (
          <Text key={`s${i}`} color={s.color} backgroundColor={s.bg} inverse={s.inverse}>
            {s.text}
          </Text>
        ))}
      </Text>
    ))}
  </Box>
)

export const register: Register = (on, options) => {
  const isSynced = options.sync_clawds !== false
  const everyday = FRIENDS.map((_, i) => i).filter(i => !FRIENDS[i]!.pride)
  const yourFlag = FRIENDS.findIndex(f => f.pride && f.name === `${String(options.your_flag)} Clawd`)
  allowed = yourFlag < 0 ? everyday : options.mix_flag === true ? [...everyday, yourFlag] : [yourFlag]
  const everywhere: Slot[] = isSynced ? ['banner'] : ['banner', 'prompt']
  const promptSlot: Slot = isSynced ? 'banner' : 'prompt'

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'clawd',
      description: 'Swap the Clawd for another one; /clawd help lists the settings',
      argumentHint: '[help]',
    })
    const current = await read($, pick)
    const first = await nextPick($, 'banner', current)
    await update($, pick, () => first)
    await update($, anim, () => ({ shift: 0, poof: 0 }))
    if (!isSynced) {
      const firstPrompt = await nextPick($, 'prompt', first)
      await update($, pickPrompt, () => firstPrompt)
      await update($, animPrompt, () => ({ shift: 0, poof: 0 }))
    }
    autoChange?.cancel()
    autoChange = undefined
    if (options.auto_change) {
      const custom = Number.parseFloat(String(options.auto_change_custom ?? ''))
      const minutes =
        options.auto_change_every === 'Custom'
          ? Number.isFinite(custom) && custom > 0
            ? Math.max(custom, 0.1)
            : 5
          : (MINUTES[String(options.auto_change_every)] ?? 5)
      autoChange = $.clock.every(minutes * 60_000, () => void swap($, everywhere))
    }
    void checkForUpdate($, options.auto_update !== false)
    return next(e)
  })

  on('command.run', { command: 'clawd' }, async ($, e) => {
    if (e.args.trim().toLowerCase() === 'help') return { text: HELP }
    await swap($, everywhere)
    const surfaces: readonly string[] = await $.session.surfaces().catch(() => [])
    const shown: Slot = surfaces.length > 0 && !surfaces.includes('terminal') ? promptSlot : 'banner'
    const friend = FRIENDS[await getPick($, shown)] ?? FRIENDS[0]!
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
        <Button key="clawd" plain label={friend.name} onPress={() => swap($, ['banner'])}>
          {sprite({ Box, Text }, art, shift, !poof && friend.plain, poof ? undefined : friend.colors)}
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

    const friend = FRIENDS[(await getPick($, promptSlot)) % FRIENDS.length] ?? FRIENDS[0]!
    const { shift, poof } = await getAnim($, promptSlot)
    const art = poof ? (POOF[poof - 1] ?? friend.art) : friend.art

    const plain = !poof && friend.plain
    const colors = poof ? undefined : friend.colors
    const elements = $.ui.resolve(e)
    if (!('Client' in elements)) return sprite(elements, art, shift, plain, colors)
    const { Client } = elements
    if (e.surface !== 'terminal') {
      const parts = solid(art, colors)
      return (
        <Client
          key="clawd"
          module="./prompt-clawd.tsx"
          props={{ solid: parts, shift, width: WIDTH }}
          width={WIDTH}
          height={parts.length}
        />
      )
    }
    const lines = draw(art, plain, colors).map(spans =>
      spans.map(sp => [sp.text, sp.color ?? '', sp.bg ?? '', sp.inverse === true] as const),
    )
    return (
      <Client
        key="clawd"
        module="./prompt-clawd.tsx"
        props={{ lines, shift, width: WIDTH }}
        width={WIDTH}
        height={lines.length}
      />
    )
  })

  on('ui.message', async ($, e, next) => {
    const data = e.data as { swap?: boolean } | null
    if (e.module.endsWith('prompt-clawd.tsx') && data?.swap) void swap($, [promptSlot])
    return next(e)
  })
}
