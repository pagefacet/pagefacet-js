export class PageFacetError extends Error {
  readonly status: number
  readonly code: string | undefined
  readonly body: unknown

  constructor(message: string, status: number, code?: string, body?: unknown) {
    super(message)
    this.name = 'PageFacetError'
    this.status = status
    this.code = code
    this.body = body
  }
}

export class PageFacetJobAcceptedError extends Error {
  readonly jobId: string
  readonly status: string
  readonly endpoint: string
  readonly pollUrl: string
  readonly requestId: string
  readonly payload: Record<string, unknown>

  constructor(payload: Record<string, unknown>) {
    const jobId = String(payload.job_id ?? '')
    const status = String(payload.status ?? 'queued')
    const pollUrl = String(payload.poll_url ?? '')
    super(`Async job ${jobId} accepted (${status}); poll ${pollUrl}`)
    this.name = 'PageFacetJobAcceptedError'
    this.jobId = jobId
    this.status = status
    this.endpoint = String(payload.endpoint ?? '')
    this.pollUrl = pollUrl
    this.requestId = String(payload.request_id ?? '')
    this.payload = payload
  }
}
