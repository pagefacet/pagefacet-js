import assert from 'node:assert/strict'
import test from 'node:test'

import { PageFacetClient, PageFacetError, PageFacetJobAcceptedError } from '../dist/index.js'

test('PageFacetClient covers core endpoints and errors', async () => {
  const seen = []
  const mockFetch = async (url, init) => {
    seen.push({ url: String(url), method: init.method, auth: init.headers.Authorization })
    if (String(url).endsWith('/v1/markdown')) {
      return new Response(
        JSON.stringify({
          url: 'https://example.com',
          markdown: '# Example',
          verdict: 'live',
          creditsUsed: 5,
          receipt: { pricing_version: 'v1.2', charged_usd: '0.0005', charged_credits: 5 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }
    if (String(url).endsWith('/v1/screenshot')) {
      return new Response(
        JSON.stringify({
          url: 'https://example.com',
          screenshots: [{ viewport: 'desktop', width: 1440, height: 900, url: 'https://api.pagefacet.dev/v1/artifacts/1' }],
          design: { theme: 'dark' },
          verdict: 'live',
          creditsUsed: 30,
          receipt: { pricing_version: 'v1.2', charged_usd: '0.0030', charged_credits: 30 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }
    if (String(url).endsWith('/v1/site/dossier')) {
      return new Response(
        JSON.stringify({ job_id: 'job_99', status: 'queued', endpoint: 'site_dossier', poll_url: '/v1/jobs/job_99', request_id: 'r1' }),
        { status: 202, headers: { 'Content-Type': 'application/json' } },
      )
    }
    if (String(url).endsWith('/v1/account')) {
      return new Response(JSON.stringify({ authenticated: true, tier: 'starter', creditsRemaining: 100000 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return new Response(JSON.stringify({ error: 'Budget exceeded', code: 'budget_exceeded' }), {
      status: 422,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const client = new PageFacetClient({ apiKey: 'pgf_test', fetch: mockFetch })
  const md = await client.markdown({ url: 'https://example.com', mode: 'reader', cost_budget: '0.0010' })
  assert.equal(md.markdown, '# Example')
  assert.equal(seen[0].auth, 'Bearer pgf_test')

  const shot = await client.screenshot({ url: 'https://example.com', viewports: ['desktop'] })
  assert.equal(shot.design?.theme, 'dark')

  await assert.rejects(() => client.siteDossier({ url: 'https://example.com', depth: 'basic' }), (err) => {
    assert.ok(err instanceof PageFacetJobAcceptedError)
    assert.equal(err.jobId, 'job_99')
    return true
  })

  const acct = await client.account()
  assert.equal(acct.tier, 'starter')

  await assert.rejects(() => client.siteCheck({ url: 'https://example.com' }), (err) => {
    assert.ok(err instanceof PageFacetError)
    assert.equal(err.status, 422)
    assert.equal(err.code, 'budget_exceeded')
    return true
  })
})
