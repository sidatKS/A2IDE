import type { Skill, Tool, SkillScope } from '@a2ide/types'

export interface RegistryContext { orgId: string; projectId?: string }

export class RegistryClient {
  private baseUrl: string
  constructor(baseUrl = '/api') { this.baseUrl = baseUrl }

  async resolveSkill(name: string, ctx: RegistryContext): Promise<Skill | null> {
    if (ctx.projectId) {
      const p = await this._getSkill(name, 'project', ctx)
      if (p) return p
    }
    return this._getSkill(name, 'org', ctx)
  }

  private async _getSkill(name: string, scope: SkillScope, ctx: RegistryContext): Promise<Skill | null> {
    const p = new URLSearchParams({ name, scope, orgId: ctx.orgId })
    if (ctx.projectId) p.set('projectId', ctx.projectId)
    const res = await fetch(`${this.baseUrl}/skills?${p}`)
    if (!res.ok) return null
    return (await res.json()).skill ?? null
  }

  async listSkills(ctx: RegistryContext): Promise<Skill[]> {
    const p = new URLSearchParams({ orgId: ctx.orgId })
    if (ctx.projectId) p.set('projectId', ctx.projectId)
    const res = await fetch(`${this.baseUrl}/skills?${p}`)
    if (!res.ok) return []
    return (await res.json()).skills ?? []
  }

  async listTools(ctx: RegistryContext): Promise<Tool[]> {
    const p = new URLSearchParams({ orgId: ctx.orgId })
    if (ctx.projectId) p.set('projectId', ctx.projectId)
    const res = await fetch(`${this.baseUrl}/tools?${p}`)
    if (!res.ok) return []
    return (await res.json()).tools ?? []
  }
}
export const registryClient = new RegistryClient()
