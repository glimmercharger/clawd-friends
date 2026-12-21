export type ClawdAnim = { shift: number; poof: number }

declare module 'claude-code' {
  interface PluginState {
    'clawd-friends': { pick: number; anim: ClawdAnim; pickPrompt: number; animPrompt: ClawdAnim; bag: number[]; bagPrompt: number[]; recent: number[]; recentPrompt: number[] }
  }
}
