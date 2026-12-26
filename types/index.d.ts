export type ClawdAnim = { shift: number; poof: number }

export type ClawdRun = { pixels: number; color: string; mark?: string; markRows?: number; isMarkLow?: boolean }

export type ClawdPart = { glyph: string; color: string } | { cells: number; top: ClawdRun[]; bottom: ClawdRun[] }

declare module 'claude-code' {
  interface PluginState {
    'clawd-friends': { pick: number; anim: ClawdAnim; pickPrompt: number; animPrompt: ClawdAnim; bag: number[]; bagPrompt: number[]; recent: number[]; recentPrompt: number[] }
  }
}
