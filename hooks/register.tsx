import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { UsageWindow } from '../types'

const windows = atom({ plugin: 'usage-bar-for-vscode', key: 'windows' } as const, [] as UsageWindow[])

// Picks a circle symbol that fills up as the usage grows
const toCircle = (percent: number) => {
  if (percent < 12.5) return '○'
  if (percent < 37.5) return '◔'
  if (percent < 62.5) return '◑'
  if (percent < 87.5) return '◕'
  return '●'
}

// Says how long until a usage window resets, in hours and minutes
const toTimeLeft = (resetsAt: string | undefined, nowMs: number) => {
  if (!resetsAt) return ''
  const minutes = Math.max(0, Math.round((Date.parse(resetsAt) - nowMs) / 60000))
  const hours = Math.floor(minutes / 60)
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`
}

// Keeps only the fields of each usage window that the band draws
const toWindows = (rateLimits: readonly UsageWindow[]) =>
  rateLimits.map(({ kind, percentUsed, resetsAt }) => ({ kind, percentUsed, resetsAt }))

// Shows the 5-hour and weekly usage above the prompt in one short line
export const register: Register = on => {
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      await update($, windows, () => toWindows(e.rateLimits))
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const stored = await read($, windows)
    const all = stored.length > 0 ? stored : toWindows((await $.session.usage()).rateLimits)
    const fiveHour = all.find(({ kind }) => kind === 'five_hour')
    const week = all.find(({ kind }) => kind === 'seven_day')

    if (e.props.hasSurvey || (!fiveHour && !week)) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const nowMs = await $.clock.now()

    return (
      <Box flexDirection="row" gap={2}>
        {fiveHour && (
          <Text key="five_hour" color="secondaryText" size="footnote">
            5h {toCircle(fiveHour.percentUsed)} {Math.round(fiveHour.percentUsed)}% {toTimeLeft(fiveHour.resetsAt, nowMs)}
          </Text>
        )}
        {week && (
          <Text key="seven_day" color="secondaryText" size="footnote">
            W {toCircle(week.percentUsed)}
          </Text>
        )}
      </Box>
    )
  })
}
