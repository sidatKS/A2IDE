import type { AgentTask } from '@a2ide/types'

export class AgentClient {
  private baseUrl: string
  constructor(baseUrl = '/api/agents') { this.baseUrl = baseUrl }

  async chat(message: string, sessionId: string, onChunk: (c: string) => void, skillId?: string): Promise<void> {
    const task: AgentTask = { taskType: 'skill_exec', payload: { message }, context: {}, skillId, sessionId }
    const res = await fetch(`${this.baseUrl}/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(task),
    })
    if (!res.ok || !res.body) throw new Error('Agent request failed')
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      for (const line of decoder.decode(value).split('\n').filter(l => l.startsWith('data: '))) {
        try { const j = JSON.parse(line.slice(6)); if (j.text) onChunk(j.text) } catch { /* skip */ }
      }
    }
  }
}
export const agentClient = new AgentClient()
