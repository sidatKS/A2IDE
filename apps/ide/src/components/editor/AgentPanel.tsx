'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Bot, User, Zap, ChevronDown, Square } from 'lucide-react'
import { Spinner } from '@a2ide/ui'
import type { AgentMessage, ModelId } from '@a2ide/types'

const MODELS: ModelId[] = ['claude-sonnet-4-6', 'claude-opus-4-6', 'gemini-3.5-flash']

export function AgentPanel() {
  const [messages, setMessages] = useState<AgentMessage[]>([{
    role: 'assistant',
    content: 'A2IDE agent ready. I can help you scaffold code, run evals, invoke tools, and manage skills.',
    timestamp: new Date(),
  }])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [model, setModel] = useState<ModelId>('claude-sonnet-4-6')
  const sessionId = useRef(`session-${Date.now()}`)
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = useCallback(async () => {
    if (!input.trim() || streaming) return
    const userMsg: AgentMessage = { role: 'user', content: input, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setStreaming(true)

    // Placeholder assistant message that we'll stream into
    const assistantMsg: AgentMessage = { role: 'assistant', content: '', timestamp: new Date(), model }
    setMessages(prev => [...prev, assistantMsg])

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'skill_exec',
          payload: { message: userMsg.content },
          context: { model },
          sessionId: sessionId.current,
        }),
        signal: abortRef.current.signal,
      })

      if (!res.ok || !res.body) throw new Error('Stream failed')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        for (const line of chunk.split('\n').filter(l => l.startsWith('data: '))) {
          try {
            const json = JSON.parse(line.slice(6))
            if (json.text) {
              setMessages(prev => {
                const updated = [...prev]
                const last = { ...updated[updated.length - 1] }
                last.content += json.text
                updated[updated.length - 1] = last
                return updated
              })
            }
          } catch { /* skip */ }
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setMessages(prev => {
          const updated = [...prev]
          const last = { ...updated[updated.length - 1] }
          last.content = `Error: ${(e as Error).message}`
          updated[updated.length - 1] = last
          return updated
        })
      }
    } finally {
      setStreaming(false)
    }
  }, [input, streaming, model])

  const stop = () => {
    abortRef.current?.abort()
    setStreaming(false)
  }

  return (
    <div className="h-full flex flex-col bg-ide-surface border-l border-ide-border">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-ide-border shrink-0">
        <div className="flex items-center gap-2">
          <Zap size={13} className="text-brand-green" />
          <span className="text-xs font-medium text-ide-text">Agent</span>
          {streaming && <span className="text-[10px] text-brand-green animate-pulse">streaming…</span>}
        </div>
        <div className="relative">
          <select
            value={model}
            onChange={e => setModel(e.target.value as ModelId)}
            className="appearance-none text-[11px] bg-ide-bg border border-ide-border text-ide-muted rounded px-2 py-1 pr-5 cursor-pointer hover:border-brand-green/40 transition-colors"
          >
            {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <ChevronDown size={9} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-ide-muted pointer-events-none" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5
              ${msg.role === 'assistant' ? 'bg-brand-green/10' : 'bg-brand-teal/10'}`}>
              {msg.role === 'assistant'
                ? <Bot size={12} className="text-brand-green" />
                : <User size={12} className="text-brand-teal" />}
            </div>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed
              ${msg.role === 'assistant'
                ? 'bg-ide-bg text-ide-text border border-ide-border'
                : 'bg-brand-green/10 text-ide-text border border-brand-green/20'}`}>
              <pre className="whitespace-pre-wrap font-sans">{msg.content}
                {streaming && i === messages.length - 1 && msg.role === 'assistant' && (
                  <span className="inline-block w-1.5 h-3.5 bg-brand-green ml-0.5 animate-pulse align-middle" />
                )}
              </pre>
              <span className="text-ide-muted text-[10px] mt-1 block">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {msg.model && <span className="ml-1 opacity-60">· {msg.model}</span>}
              </span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-ide-border shrink-0">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }}}
            placeholder="Ask agent to scaffold, eval, or invoke tools… (Enter to send)"
            rows={2}
            disabled={streaming}
            className="flex-1 bg-ide-bg border border-ide-border rounded-lg px-3 py-2 text-xs text-ide-text placeholder:text-ide-muted resize-none focus:outline-none focus:border-brand-green/50 transition-colors disabled:opacity-60"
          />
          {streaming ? (
            <button onClick={stop}
              className="px-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors">
              <Square size={14} />
            </button>
          ) : (
            <button onClick={send} disabled={!input.trim()}
              className="px-3 bg-brand-green/10 border border-brand-green/30 text-brand-green rounded-lg hover:bg-brand-green/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              <Send size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
