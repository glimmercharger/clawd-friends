import type { ClientModule } from 'claude-code'

import type { ClawdPart, ClawdRun } from '../types'

type Cell = [text: string, color: string, bg: string, inverse: boolean]
type Props = { lines?: Cell[][]; solid?: ClawdPart[][]; shift: number; width: number }

const PromptClawd: ClientModule<Props, boolean> = (props, surface) => {
  if (surface.state === undefined) {
    surface.onPointer(e => {
      if (e.type === 'up' && e.button === 'left') surface.post({ swap: true })
    })
    surface.setState(true)
  }
  const { Box, Text } = surface.elements

  if (props.solid) {
    const half = (runs: ClawdRun[]) => (
      <Box flexDirection="row" height={0.5} flexShrink={0}>
        {runs.map(run => (
          <Box
            flexDirection="column"
            justifyContent={run.isMarkLow ? 'flex-end' : 'flex-start'}
            width={run.pixels / 2}
            height={0.5}
            flexShrink={0}
            backgroundColor={run.color || undefined}
          >
            {run.mark ? <Box width="100%" height={run.markRows} flexShrink={0} backgroundColor={run.mark} /> : null}
          </Box>
        ))}
      </Box>
    )
    return (
      <Box flexDirection="column" width={props.width} paddingLeft={props.shift}>
        {props.solid.map(parts => (
          <Box flexDirection="row" height={1} flexShrink={0}>
            {parts.map(part =>
              'glyph' in part ? (
                <Box width={1} height={1} flexShrink={0}>
                  <Text color={part.color}>{part.glyph}</Text>
                </Box>
              ) : (
                <Box flexDirection="column" width={part.cells} height={1} flexShrink={0}>
                  {half(part.top)}
                  {half(part.bottom)}
                </Box>
              ),
            )}
          </Box>
        ))}
      </Box>
    )
  }

  return (
    <Box flexDirection="column" width={props.width} paddingLeft={props.shift}>
      {(props.lines ?? []).map((cells, y) => (
        <Text key={`r${y}`}>
          {cells.map(([text, color, bg, inverse], i) => (
            <Text
              key={`s${i}`}
              color={color || undefined}
              backgroundColor={bg || undefined}
              inverse={inverse || undefined}
            >
              {text}
            </Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}

export default PromptClawd
