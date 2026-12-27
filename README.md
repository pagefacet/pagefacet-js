# pagefacet (TypeScript & JavaScript SDK)

Official zero-dependency native `fetch` TypeScript & JavaScript SDK for [PageFacet](https://pagefacet.dev) — Website Screenshot, Clean Markdown, ComputedDesign Tokens & Site Diagnostics API (`$0.50/1K` Reader Markdown & Site Check, `$3/1K` single Screenshot+Markdown+ComputedDesign, `$5/1K` dual PC+H5, `$1 = 10,000` non-expiring PAYG credits, `$0` all business failures & 24h cache).

Works in Node.js 18+, Bun, Deno, Cloudflare Workers, and edge runtimes.

## Installation

```bash
npm install github:pagefacet/pagefacet-js
```

## Quick Start

```ts
import { PageFacetClient } from 'pagefacet'

const client = new PageFacetClient({
  apiKey: process.env.PAGEFACET_API_KEY,
})

// 1. Capture desktop + mobile screenshots, Markdown, and ComputedDesign tokens
const shot = await client.screenshot({
  url: 'https://example.com',
  viewports: ['desktop', 'mobile'],
  cost_budget: '0.0050',
})
console.log(shot.design?.theme, shot.screenshots, shot.receipt.charged_usd)

// 2. Extract clean Markdown (Reader $0.50/1K, Browser $1.50/1K)
const md = await client.markdown({
  url: 'https://example.com',
  mode: 'auto',
  cost_budget: '0.0015',
})
console.log(md.verdict, md.markdown.slice(0, 200))

// 3. Check site reachability without launching a browser ($0.50/1K)
const check = await client.siteCheck({ url: 'https://example.com' })
console.log(check.verdict, check.httpStatus, check.dnsResolved)
```

## Endpoints Covered

- `client.markdown(input)` -> `POST /v1/markdown`
- `client.screenshot(input)` -> `POST /v1/screenshot`
- `client.siteCheck(input)` -> `POST /v1/site/check`
- `client.siteDossier(input)` -> `POST /v1/site/dossier`
- `client.getJob(jobId)` -> `GET /v1/jobs/{id}`
- `client.account()` -> `GET /v1/account`

## Links

- Documentation: <https://pagefacet.dev/docs>
- Pricing: <https://pagefacet.dev/pricing>
- Hosted MCP: `https://mcp.pagefacet.dev/mcp`
- Support: `support@pagefacet.dev`

## License

MIT — see [LICENSE](LICENSE).
