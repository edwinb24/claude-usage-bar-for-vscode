import type { SessionRateLimit, SessionUsage } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'usage-bar-for-vscode',
  surface: 'vscode',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { bodyRows: 9, offset: 0 },
    view: {},
  },
} as const

const NOW = Date.parse('2026-01-15T10:00:00Z')

const CONTEXT = { window: 200000 }

// Gives the reset time that is this many minutes and seconds after NOW
const resetsIn = (minutes: number, seconds: number) =>
  new Date(NOW + (minutes * 60 + seconds) * 1000).toISOString()

// Builds the host's usage answer around the given limits
const toUsage = (rateLimits: SessionRateLimit[]): SessionUsage => ({
  startedAt: NOW,
  context: CONTEXT,
  rateLimits,
})

test('the band leaves the row to the host before the first usage reading', async ($, on) => {
  mock.clock(on, { now: NOW })
  on('session.usage', () => ({ value: toUsage([]) }))

  const ui = await $.ui.mount({ ...BAND })

  expect(await ui.findAll({ type: 'Text' })).toEqual([])
  expect(await ui.keepsBeneath()).toBe(true)
  await ui.unmount()
})

test('the band shows the 5-hour usage with time left and the weekly circle only', async ($, on) => {
  mock.clock(on, { now: NOW })
  on('session.usage', () => ({
    value: toUsage([
      { kind: 'five_hour', percentUsed: 42.4, resetsAt: resetsIn(130, 20) },
      { kind: 'seven_day', percentUsed: 18, resetsAt: resetsIn(4 * 24 * 60, 0) },
    ]),
  }))

  const ui = await $.ui.mount({ ...BAND })

  const texts = (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  expect(texts).toEqual(['5h ◑ 42% 2h 10m', 'W ◔'])
  await ui.unmount()
})

test('the band follows each usage update of the session', async ($, on) => {
  mock.clock(on, { now: NOW })
  on('session.usage', () => ({ value: toUsage([]) }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  const ui = await $.ui.mount({ ...BAND })

  await $.session.measure({
    context: CONTEXT,
    rateLimits: [
      { kind: 'five_hour', percentUsed: 63.5, resetsAt: resetsIn(45, 10) },
      { kind: 'seven_day', percentUsed: 30, resetsAt: resetsIn(2 * 24 * 60, 0) },
    ],
    changed: ['rateLimits'],
  })
  const firstTexts = (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  await $.session.measure({
    context: CONTEXT,
    rateLimits: [
      { kind: 'five_hour', percentUsed: 91.2, resetsAt: resetsIn(20, 10) },
      { kind: 'seven_day', percentUsed: 40, resetsAt: resetsIn(2 * 24 * 60, 0) },
    ],
    changed: ['rateLimits'],
  })
  const secondTexts = (await ui.findAll({ type: 'Text' })).map(({ text }) => text)

  expect(firstTexts).toEqual(['5h ◕ 64% 45m', 'W ◔'])
  expect(secondTexts).toEqual(['5h ● 91% 20m', 'W ◑'])
  await ui.unmount()
})
