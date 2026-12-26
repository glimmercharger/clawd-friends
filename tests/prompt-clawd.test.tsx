import { expect, mock, test } from 'claude-code/testing'

// The Clawd beside the prompt, on the two places that draw it: the terminal
// and the desktop app's Code tab. Run with: claude plugin test .

const CELL = {
  plugin: 'clawd-friends',
  component: 'BesidePrompt',
  props: { maxColumns: 30, floatRows: 0, floatColumns: 0, isWorking: false, view: {} },
} as const

const BLOCKS = /[▘▝▀▖▌▞▛▗▚▐▜▄▙▟█■─]/

type Node = { type?: string; props?: Record<string, unknown>; children?: unknown[] }

const walk = (node: unknown, visit: (node: Node) => void) => {
  if (typeof node !== 'object' || node === null) return
  const one = node as Node
  visit(one)
  for (const child of one.children ?? []) walk(child, visit)
}

const texts = (node: unknown) => {
  const found: string[] = []
  walk(node, one => {
    for (const child of one.children ?? []) if (typeof child === 'string') found.push(child)
  })
  return found
}

test('the terminal draws the Clawd in block characters', async $ => {
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  const drawn = await ui.drawn({ in: 'clawd' })

  expect(texts(drawn).join('')).toMatch(BLOCKS)
  await ui.unmount()
})

test('the desktop app draws the Clawd as filled boxes, with no block characters', async $ => {
  const ui = await $.ui.mount({ ...CELL, surface: 'desktop' })
  const drawn = await ui.drawn({ in: 'clawd' })

  expect(texts(drawn).join('')).not.toMatch(BLOCKS)

  const fills: string[] = []
  let isInverse = false
  walk(drawn, one => {
    if (one.props?.inverse) isInverse = true
    if (typeof one.props?.backgroundColor === 'string') fills.push(one.props.backgroundColor)
  })
  expect(isInverse).toBe(false)
  expect(fills).toContain('#D97757')
  await ui.unmount()
})

test('every row of the desktop drawing is as wide as the Clawd', async $ => {
  const ui = await $.ui.mount({ ...CELL, surface: 'desktop' })
  const drawn = (await ui.drawn({ in: 'clawd' })) as Node
  const rows = (drawn.children ?? []) as Node[]

  expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) {
    let cells = 0
    for (const part of (row.children ?? []) as Node[]) {
      cells += Number(part.props?.width)
      for (const half of (part.children ?? []) as Node[]) {
        if (half.type !== 'Box') continue
        const pixels = ((half.children ?? []) as Node[]).reduce((sum, run) => sum + Number(run.props?.width), 0)
        expect(pixels).toBe(Number(part.props?.width))
      }
    }
    expect(cells).toBe(9)
  }
  await ui.unmount()
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(`every Clawd and both sparkle frames draw on the ${surface}`, async ($, on) => {
    let pick = 0
    let poof = 0
    on('state.get', (_, e, next) => {
      if (e.key === 'pick') return { value: { value: pick, version: 1 } }
      if (e.key === 'anim') return { value: { value: { shift: poof ? 0 : 1, poof }, version: 1 } }
      return next(e)
    })

    const heights = new Set<number>()
    for (pick = 0; pick < 22; pick++) {
      for (poof = 0; poof <= 2; poof++) {
        const ui = await $.ui.mount({ ...CELL, surface })
        const client = await ui.find({ type: 'Client', key: 'clawd' })
        expect(client).toBeDefined()
        heights.add(Number(client?.props.height))
        expect(await ui.drawn({ in: 'clawd' })).toMatchObject({ type: 'Box' })
        await ui.unmount()
      }
    }
    // Classic is 3 rows tall and the wizard 5: a seeded pick reached the drawing.
    expect(heights.has(3)).toBe(true)
    expect(heights.has(5)).toBe(true)
  })

  test(`a click on the ${surface} swaps the Clawd for another`, async ($, on) => {
    const clock = mock.clock(on)
    const ui = await $.ui.mount({ ...CELL, surface })
    const before = JSON.stringify(await ui.drawn({ in: 'clawd' }))

    await ui.pointer({ type: 'up', button: 'left', x: 4, y: 1, in: 'clawd' })
    for (let i = 0; i < 8; i++) await clock.advance(110)
    await clock.settle()

    expect(JSON.stringify(await ui.drawn({ in: 'clawd' }))).not.toBe(before)
    await ui.unmount()
  })
}

test('a narrow gutter leaves the Clawd out', async $ => {
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...CELL, surface, props: { ...CELL.props, maxColumns: 4 } })

    expect(await ui.find({ type: 'Client', key: 'clawd' })).toBeUndefined()
    await ui.unmount()
  }
})
