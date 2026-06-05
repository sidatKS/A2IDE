import type { ModelId } from '@a2ide/types'
export interface ClaudeMessage { role: 'user' | 'assistant'; content: string }
export interface ClaudeRequest { model: ModelId; system?: string; messages: ClaudeMessage[]; tools?: unknown[]; maxTokens?: number }
export async function claudeComplete(req: ClaudeRequest): Promise<string> {
  const res = await fetch('/api/claude/complete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) })
  if (!res.ok) throw new Error(`Claude API error: ${res.status}`)
  return (await res.json()).content ?? ''
}
