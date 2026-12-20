import type { ClientModule } from 'claude-code'

type Cell = [text: string, color: string, bg: string, inverse: boolean]
type Props = { lines: Cell[][]; shift: number; width: number }

const PromptClawd: ClientModule<Props, boolean> = (props, surface) => {
  if (surface.state === undefined) {
    surface.onPointer(e => {
      if (e.type === 'up' && e.button === 'left') surface.post({ swap: true })
    })
    surface.setState(true)
  }
  const { Box, Text } = surface.elements
  return (
    <Box flexDirection="column" width={props.width} paddingLeft={props.shift}>
      {props.lines.map((cells, y) => (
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
