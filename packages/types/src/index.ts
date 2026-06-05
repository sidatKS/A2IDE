// ── Auth ──────────────────────────────────────────────────────────────────────
export interface A2IDEUser {
  id: string
  name: string
  email: string
  image?: string
  orgId: string
  role: 'org_admin' | 'project_admin' | 'developer' | 'viewer'
}

// ── Skill Registry ────────────────────────────────────────────────────────────
export type SkillScope = 'org' | 'project'
export type ModelId = 'claude-sonnet-4-6' | 'claude-opus-4-6' | 'gemini-3.5-flash'

export interface Skill {
  id: string
  name: string
  scope: SkillScope
  systemPrompt: string
  tools: ToolRef[]
  model: ModelId
  evals: EvalDataset[]
  version: number
  owner: string
  orgId: string
  projectId?: string
  createdAt: string
  updatedAt: string
}

export interface Tool {
  id: string
  name: string
  scope: SkillScope
  type: 'function' | 'mcp' | 'api'
  definition: Record<string, unknown>
  mcpServerUrl?: string
  version: number
  orgId: string
  projectId?: string
}

export interface ToolRef { id: string; name: string }

export interface EvalDataset {
  evalId: string
  skillId: string
  cases: EvalCase[]
}

export interface EvalCase {
  input: string
  expectedOutput: string
  metadata?: Record<string, unknown>
}

// ── Agent ─────────────────────────────────────────────────────────────────────
export type TaskType = 'skill_exec' | 'eval' | 'tool_invoke' | 'code_gen'

export interface AgentTask {
  taskType: TaskType
  payload: unknown
  context: Record<string, unknown>
  skillId?: string
  toolIds?: string[]
  sessionId: string
}

export interface AgentMessage {
  role: 'user' | 'assistant' | 'tool'
  content: string
  timestamp: Date
  model?: ModelId
}

// ── Workspace ─────────────────────────────────────────────────────────────────
export interface Workspace {
  id: string
  orgId: string
  projectId: string
  repoUrl: string
  branch: string
  userId: string
  status: 'provisioning' | 'ready' | 'stopped'
  containerUrl?: string
  createdAt: string
}

// ── MCP ───────────────────────────────────────────────────────────────────────
export interface MCPServer {
  id: string
  name: string
  scope: SkillScope
  url: string
  authType: 'none' | 'bearer' | 'oauth'
  orgId: string
  projectId?: string
  toolsCache: MCPTool[]
}

export interface MCPTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
}
