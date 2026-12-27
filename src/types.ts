export type PrivacyMode = 'standard' | 'private'
export type StealthMode = false | 'auto' | true
export type CostBudget = number | string
export type Viewport = 'desktop' | 'mobile'
export type PageVerdict = 'live' | 'moved' | 'parked' | 'blocked' | 'error_page' | 'unreachable' | 'login'

export interface ExecutionReceipt {
  pricing_version: 'v1.2'
  endpoint: string
  mode_used: string
  stealth_used: boolean
  hop_bytes: number
  delivered_viewports: string[]
  cache_hit: boolean
  budget_credits: number | null
  reserved_credits: number
  charged_credits: number
  released_credits: number
  charged_usd: string
  reserved_usd: string
  budget_usd: string | null
  released_usd: string
  qualified_pages?: number
  hop_delivered_pages?: number
  skipped_pages?: Array<Record<string, unknown>>
  stop_reason: string | null
}

export interface PageFacetMetadata {
  title: string | null
  description: string | null
  canonicalUrl: string | null
  language: string | null
  ogTitle: string | null
  ogDescription: string | null
  ogImage: string | null
  ogType: string | null
  favicon: string | null
}

export interface PageLinkGroups {
  internal: string[]
  external: string[]
  social: string[]
}

export interface ComputedDesign {
  theme: 'light' | 'dark' | 'unknown'
  fonts: Record<string, unknown>
  colors: Record<string, unknown>
  radii: Record<string, unknown>
  layout: Record<string, unknown>
}

export interface ScreenshotArtifact {
  viewport: string
  width: number
  height: number
  scope: string
  url: string
  sha256: string
  contentType: string
  expiresAt: string | null
  truncated?: boolean
}

export interface MarkdownRequest {
  url: string
  mode?: 'reader' | 'auto' | 'browser'
  includeLinks?: boolean
  includeMetadata?: boolean
  fresh?: boolean
  privacy?: PrivacyMode
  stealth?: StealthMode
  cost_budget?: CostBudget
  max_credits?: number
  webhook_url?: string
}

export interface MarkdownResponse {
  url: string
  finalUrl: string
  canonicalUrl: string
  markdown: string
  text: string
  metadata: PageFacetMetadata
  links: PageLinkGroups
  contentSha256: string
  verdict: PageVerdict
  renderMode: 'reader' | 'browser' | 'stealth'
  stealthEscalated: boolean
  cacheHit: boolean
  privacyMode: PrivacyMode
  creditsUsed: number
  creditsRemaining: number | null
  requestId: string
  fetchedAt: string
  receipt: ExecutionReceipt
}

export interface ScreenshotRequest {
  url: string
  viewports?: Viewport[]
  full_page?: boolean
  includeMarkdown?: boolean
  includeMetadata?: boolean
  includeDesign?: boolean
  fresh?: boolean
  privacy?: PrivacyMode
  stealth?: StealthMode
  cost_budget?: CostBudget
  max_credits?: number
  webhook_url?: string
}

export interface ScreenshotResponse {
  url: string
  finalUrl: string
  canonicalUrl: string
  screenshots: ScreenshotArtifact[]
  markdown: string | null
  metadata: PageFacetMetadata | null
  design: ComputedDesign | null
  contentSha256: string | null
  verdict: PageVerdict
  stealthEscalated: boolean
  cacheHit: boolean
  privacyMode: PrivacyMode
  creditsUsed: number
  creditsRemaining: number | null
  requestId: string
  fetchedAt: string
  receipt: ExecutionReceipt
}

export interface SiteCheckRequest {
  url: string
  fresh?: boolean
  cost_budget?: CostBudget
  max_credits?: number
}

export interface SiteCheckResponse {
  url: string
  finalUrl: string
  canonicalUrl: string
  verdict: PageVerdict
  httpStatus: number | null
  dnsResolved: boolean
  tlsValid: boolean | null
  tlsIssuer: string | null
  tlsExpiresAt: string | null
  redirects: Array<{ url: string; statusCode: number }>
  signals: string[]
  cacheHit: boolean
  creditsUsed: number
  creditsRemaining: number | null
  requestId: string
  checkedAt: string
  receipt: ExecutionReceipt
}

export interface SiteDossierRequest {
  url: string
  depth?: 'basic' | 'deep'
  includeScreenshots?: boolean
  fresh?: boolean
  privacy?: PrivacyMode
  stealth?: StealthMode
  cost_budget?: CostBudget
  max_credits?: number
  webhook_url?: string
}

export interface SiteDossierPage {
  kind: 'home' | 'pricing' | 'features' | 'about' | 'docs' | 'other'
  url: string
  title: string | null
  markdown: string
  contentSha256: string
  hopUsed?: boolean
  hopBytes?: number
}

export interface SiteDossierResponse {
  url: string
  finalUrl: string
  canonicalUrl: string
  depth: 'basic' | 'deep'
  pages: SiteDossierPage[]
  screenshots: ScreenshotArtifact[]
  design: ComputedDesign | null
  verification: {
    socialLinks: Record<string, unknown>
    emails: string[]
    appStores: string[]
    affiliateSignals: string[]
    copyrightOwner: string | null
  } | null
  pricingAnnualDetected: boolean
  verdict: PageVerdict
  cacheHit: boolean
  privacyMode: PrivacyMode
  creditsUsed: number
  creditsRemaining: number | null
  requestId: string
  fetchedAt: string
  receipt: ExecutionReceipt
}

export interface JobStatusResponse {
  job_id: string
  endpoint: string
  status: string
  poll_url?: string
  cache?: 'HIT' | 'MISS' | 'SKIP'
  credits_used?: number
  credits_remaining?: number | null
  reserved_credits?: number
  receipt?: ExecutionReceipt | null
  result?: unknown
  error?: string | null
  created_at: string
  finished_at: string | null
}

export interface AccountResponse {
  authenticated: boolean
  access: 'ready' | 'credits_exhausted' | 'frozen' | 'suspended'
  asOf: string
  creditsRemaining: number
  reservedCredits: number
  balanceUsd: string
  tier: string
  trial: boolean
  trialExpiresAt: string | null
  trialStealthRemaining: number | null
  trialBasicRemaining: number | null
  stealthEnabled: boolean
  concurrency: number
  rpm: number
  lanes: { light: number; browser: number; hard: number }
  lowBalance: boolean
  today: {
    usageDate: string
    totalCalls: number
    cacheHitCalls: number
    directFailures: number
    stealthFailures: number
    creditsCharged: number
  }
  dashboardUrl: string
  billingUrl: string
}
