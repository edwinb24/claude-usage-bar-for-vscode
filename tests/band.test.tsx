import { expect, test } from 'claude-code/testing'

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

test('the band shows nothing before the first usage reading', async ($, on) => {
  on('clock.now', () => ({ value: 0 }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { percent: 0 }, rateLimits: [] } }) as never)

  const ui = await $.ui.mount({ ...BAND })

  expect(await ui.find({ type: 'Text' })).toBeUndefined()
  await ui.unmount()
})

test('the band shows the 5-hour usage with time left and the weekly circle only', async ($, on) => {
  on('clock.now', () => ({ value: 0 }))
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { percent: 0 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 42, resetsAt: new Date(130 * 60000).toISOString() },
        { kind: 'seven_day', percentUsed: 18, resetsAt: new Date(4 * 86400000).toISOString() },
      ],
    },
  }) as never)
  const ui = await $.ui.mount({ ...BAND })

  expect(await ui.find({ type: 'Text', text: '5h ◑ 42% 2h 10m' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'W ◔' })).toBeDefined()
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})
