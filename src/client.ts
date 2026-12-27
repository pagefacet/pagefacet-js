import { PageFacetError, PageFacetJobAcceptedError } from './errors.js'
import type {
  AccountResponse,
  JobStatusResponse,
  MarkdownRequest,
  MarkdownResponse,
  ScreenshotRequest,
  ScreenshotResponse,
  SiteCheckRequest,
  SiteCheckResponse,
  SiteDossierRequest,
  SiteDossierResponse,
} from './types.js'

export const DEFAULT_BASE_URL = 'https://api.pagefacet.dev'
export const VERSION = '0.1.0'

export interface PageFacetClientOptions {
  apiKey?: string
  baseUrl?: string
  timeoutMs?: number
  fetch?: typeof globalThis.fetch
}

export class PageFacetClient {
  private readonly apiKey: string
  private readonly baseUrl: string
  private readonly timeoutMs: number
  private readonly fetchImpl: typeof globalThis.fetch

  constructor(options: PageFacetClientOptions = {}) {
    this.apiKey = (options.apiKey ?? '').trim()
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '')
    this.timeoutMs = options.timeoutMs ?? 60_000
    this.fetchImpl = options.fetch ?? globalThis.fetch
  }

  async markdown(input: MarkdownRequest): Promise<MarkdownResponse> {
    return await this.request<MarkdownResponse>('POST', '/v1/markdown', input)
  }

  async screenshot(input: ScreenshotRequest): Promise<ScreenshotResponse> {
    return await this.request<ScreenshotResponse>('POST', '/v1/screenshot', input)
  }

  async siteCheck(input: SiteCheckRequest): Promise<SiteCheckResponse> {
    return await this.request<SiteCheckResponse>('POST', '/v1/site/check', input)
  }

  async siteDossier(input: SiteDossierRequest): Promise<SiteDossierResponse> {
    return await this.request<SiteDossierResponse>('POST', '/v1/site/dossier', input)
  }

  async getJob(jobId: string): Promise<JobStatusResponse> {
    return await this.request<JobStatusResponse>('GET', `/v1/jobs/${encodeURIComponent(jobId)}`)
  }

  async account(): Promise<AccountResponse> {
    return await this.request<AccountResponse>('GET', '/v1/account')
  }

  private async request<T>(method: 'GET' | 'POST', path: string, body?: object): Promise<T> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)
    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'User-Agent': `pagefacet-js/${VERSION}`,
      }
      if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`
      if (body !== undefined) headers['Content-Type'] = 'application/json'

      const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })

      const text = await response.text()
      let payload: unknown = null
      try {
        payload = text ? JSON.parse(text) : null
      } catch {
        payload = { error: text }
      }

      if (response.status === 202 && payload && typeof payload === 'object' && 'job_id' in payload) {
        throw new PageFacetJobAcceptedError(payload as Record<string, unknown>)
      }

      if (!response.ok) {
        const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
        const msg = typeof record.error === 'string' ? record.error : `PageFacet API returned HTTP ${response.status}`
        const code = typeof record.code === 'string' ? record.code : undefined
        throw new PageFacetError(msg, response.status, code, payload)
      }

      return payload as T
    } finally {
      clearTimeout(timer)
    }
  }
}
