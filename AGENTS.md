# AGENTS.md - AI Assistant Guide

Personal tech blog by Martin Mueller. Gatsby 5 + React 18 + Tailwind CSS. Hosted on AWS (CDK) in account `981237193288` / `us-east-1`. Built and deployed by GitHub Actions.

**Site:** https://martinmueller.dev

## Quick Commands

```bash
npm run dev             # local dev server (localhost:8000)
npm run build           # generate-audio (S3 cache, else skip without GCP creds) + gatsby build
npm run generate-audio  # all posts with audio: — Google unless audioProvider: elevenlabs
npm run generate-audio:elevenlabs-priority  # local: SEO top posts only (ElevenLabs)
# npm run generate-audio -- content/openclaw-eng  # single folder
npm run serve           # serve production build
npm run format          # prettier formatting
npm run typecheck       # infra tsc (also pre-commit + pre-push)
npm run test:smoke      # after build: key HTML/RSS files
npm run video:aws       # 30s AWS promo → static/one-man-agency/ (Node >= 23.6)
npm run video:vibe      # 30s vibe-coding promo → static/one-man-agency/ (Node >= 23.6)
npm run video:security  # 30s security-audit promo → static/one-man-agency/ (Node >= 23.6)
npm run video:devops    # 30s DevOps-audit promo → static/one-man-agency/ (Node >= 23.6)
npm run video:local-ai  # 30s local/EU AI promo → static/one-man-agency/ (Node >= 23.6)
npm run video:upwork    # ~55s Upwork intro → misc/videos/upwork-intro/out/ (Node >= 23.6, Google TTS)
npm --prefix infra run synth   # CDK synth
npm --prefix infra run deploy  # CDK deploy (needs AWS creds)
pre-commit install      # once: brew install pre-commit && pre-commit install
```

## Architecture

```
content/           # Blog posts (markdown + images per folder)
src/
├── components/    # React components (Layout, Header, Metatags, etc.)
├── pages/         # Static pages (index, tags, 404)
├── templates/     # Dynamic page templates (blog-post, tag-template)
├── utils/         # Utilities (seo.js)
└── images/        # Static images
infra/             # AWS CDK (TypeScript) + Lambda (TypeScript)
gatsby-config.js   # Plugins, site metadata, RSS feeds
gatsby-node.js     # Page creation, GraphQL schema
```

## Content Structure

Posts live in `content/{slug}/index.md` with frontmatter. Public URL is **`/blog/{slug}/`** except legal/resume folders (`impressum`, `datenschutz`, `resume`, `resume-de`) which stay at `/{slug}/`. Old root post URLs 301 to `/blog/...` via CloudFront viewer function.

```yaml
---
title: "Post Title"
show: "yes"           # "no" to hide from listings; homepage only lists posts with tag `eng`
date: "YYYY-MM-DD"
image: "image.png"    # relative path, in same folder
tags: ["aws", "eng"]  # "eng" for English, "de" for German
engUrl: /path         # optional: link to English version
gerUrl: /path         # optional: link to German version
showContact: "no"     # optional: hide contact form
pruneLength: 50       # optional: excerpt length
audio: "audio.mp3"    # optional: show player; MP3 generated in CI (gitignored)
audioProvider: elevenlabs # optional: cloned voice; default is Google Neural2
---
```

**Audio:** `audio: "audio.mp3"`. Default voices: `en-US-Neural2-D` (eng), `de-DE-Neural2-B` (de), via `GOOGLE_TTS_CREDENTIALS` or `GOOGLE_APPLICATION_CREDENTIALS`. `audioProvider: elevenlabs` uses the cloned voice in `scripts/tts/elevenlabs.js` (Eleven v4). Auth: `ELEVENLABS_API_KEY` or a logged-in `elevenlabs` CLI. Low CLI quota: `ELEVENLABS_MAX_CHARS=2400` (credits ≈ chars per request). CI: optional GH secret `ELEVENLABS_API_KEY`. Hash is provider + voice + paragraphs + pipeline version (`scripts/audio-cache.js`). CI reads stack output `AudioCacheBucketName` into `AUDIO_CACHE_BUCKET` and reuses `s3://<bucket>/<folder>/<hash>/`. A hit needs no TTS creds. `--force` regenerates. Local: `AUDIO_CACHE_BUCKET=…` plus SSO credentials. `npm run test:audio`.

**Key tags:**
- `eng` - English posts (included in /rss.xml)
- `de` - German posts (included in /rss-ger.xml)
- `nofeed` - exclude from RSS

## Styling

Use Tailwind CSS classes. **Never use inline styles or CSS/SCSS.**

Brand colors defined in `tailwind.config.js`:
- `brand` (#06aced), `brand-dark`, `brand-light`

## Key Files

| File | Purpose |
|------|---------|
| `gatsby-config.js` | Site metadata, plugins, RSS feed config |
| `gatsby-node.js` | Creates pages from markdown, defines GraphQL schema |
| `src/templates/blog-post.js` | Blog post template with SEO, breadcrumbs, sharing |
| `src/components/Metatags.js` | SEO meta tags, Open Graph, JSON-LD structured data |
| `src/utils/seo.js` | SEO utilities (keywords, reading time, structured data) |
| `src/pages/index.js` | Homepage with post listings |
| `infra/lib/mmblog-stack.ts` | S3, CloudFront, HTTP API, SES, EventBridge, OIDC role |

## GraphQL Queries

Posts are queried via `allMarkdownRemark`. Key fields:
- `frontmatter`: title, date, tags, image, show, engUrl, gerUrl
- `fields.slug`: URL path (`/blog/{folder}/` or root for legal/resume)
- `fields.contentFolder`: content directory name
- `excerpt`, `html`: content

## Adding a New Post

1. Create folder: `content/my-post/`
2. Add `index.md` with frontmatter
3. Add images to same folder (reference as `image.png`)
4. Tag with `eng` or `de` for language

## ChatGPT Ads conversion tracking

OpenAI pixel on agency pages (`src/utils/oaiq.js`, `OaiqPixel.js`).

- `page_viewed` on load; `lead_created` on agency contact form submit only
- `appointment_scheduled` via Calendly popup `event_scheduled` (pixel, has oppref) and webhook → CAPI (not on link click)
- Calendly links append `utm_source=chatgpt_ads&utm_medium=cpc&utm_content=<oppref>`; `oppref` from `?oppref=` URL param → sessionStorage

**Intent landings (DE ads):**
- `/one-man-agency-de/aws/` — AWS Services ad group
- `/one-man-agency-de/seo-geo/` — SEO/GEO
- `/one-man-agency-de/gpt/` — ChatGPT Ads
- `/one-man-agency-de/vibe-coding/` — Vibe Coding/DevOps

**AWS Secrets Manager JSON (put after first CDK deploy):** `OPENAI_ADS_CAPI_KEY`, `CALENDLY_WEBHOOK_SIGNING_KEY`, optional `CONVERSION_HEALTH_ALERT_URL`

After deploy: `CALENDLY_PAT=… CALENDLY_WEBHOOK_SIGNING_KEY=… ./scripts/setup-calendly-webhook.sh`

**Daily health check:** EventBridge `cron(0 7 * * ? *)` UTC → `infra/lambda/conversion-health.ts`. Signed synthetic `invitee.created` with `healthcheck-*` invitee id → webhook uses CAPI `validate_only: true`. Manual: `npm run test:conversion-health` (needs AWS creds + secret values). Failure email via SES to `office+netlify@martinmueller.dev`. Optional `CONVERSION_HEALTH_ALERT_URL` webhook (Slack/ntfy).

**Ads Manager:** primary conversion = `appointment_scheduled` only; switch to Maximize Conversions after verified bookings.

## Talks

- Catalog: `/talks`, `/talks-de` (nav label DE: **Vorträge** on catalog page)
- Detail: `/talks/:slug`, `/talks-de/:slug` — data in `src/data/talksCatalog.json` + `src/data/talksContent.js`
- Slide decks: `deckSlug` → `presentations/<slug>/`; or `deckExternalUrl` for other `mmuller88.github.io` repos (e.g. Athens training deck). UTM `utm_source=martinmueller&utm_medium=talks`
- **Upcoming talks** (e.g. Milan): detail page OK, **no deck URL** until after event
- JSON feed: `static/talks/feed.json` (regenerated via `npm run generate-talks-feed`)
- Validate: `npm run validate:talks`
- Issue: https://github.com/mmuller88/mmblog/issues/112

**Add a talk:** edit `src/data/talksCatalog.json` → add page stubs under `src/pages/talks/` + `talks-de/` → run `npm run generate-talks-feed`

## Trainings

- Catalog: `/trainings`, `/trainings-de`
- Detail: `/trainings/:slug`, `/trainings-de/:slug` — data in `src/data/coursesContent.js`
- Request: `POST /api/forms` with `form-name=training-request` (SES to `office@martinmueller.dev`). Price on request. Old `/courses` URLs 301 in the CloudFront viewer function.
- Issue: https://github.com/mmuller88/mmblog/issues/65

## Deployment

- GitHub Actions `.github/workflows/deploy.yml` on push to `master` (OIDC → `AWS_DEPLOY_ROLE_ARN`)
- Order: infra `tsc`, then site build + `test:smoke` if site paths changed, then CDK synth/deploy if `infra/**` changed, then S3 sync. Site-only pushes skip CDK and read stack outputs (`DescribeStacks`). Infra-only pushes skip the Gatsby build.
- CDK stack `MmblogStack` in `981237193288` / `us-east-1`: CloudFront+S3, `/api/*` HTTP API, SES, EventBridge
- Site build: `npm run build` then `scripts/sync-site.sh`
- Hooks: `.pre-commit-config.yaml` — hygiene on commit; `npm run typecheck` on staged `.ts` and again on push
- Forms POST `/api/forms` (SES to `office@martinmueller.dev`)
- Likes: DynamoDB via `GET|POST /api/likes`
- DNS: Route53 zone already in this account. First deploy uses `manageDns=false`. Cutover: delete Netlify apex/www records, `cdk deploy -c manageDns=true`

## SEO scorecard (GSC → CloudWatch)

- Lambda `infra/lambda/seo-scorecard.ts`, daily **06:15 UTC** → SES `SEO_EMAIL` + namespace `Mmblog/Seo`
- CloudWatch dashboard **`MmblogSeo`**: DACH keyword scorecard (DE, 28d) + **top 10 `/blog/*` posts** (global GSC: 7d / 28d / 365d clicks + impressions)
- Keywords: `infra/lambda/seo-keywords.ts`; tests: `npm run test:seo-report` (in `infra/`)

**First-time (laptop):**

```bash
unset AWS_*
source aws_access_keys.sh
cd infra
npx cdk bootstrap aws://981237193288/us-east-1
./scripts/ensure-github-oidc.sh
npx cdk deploy
# put JSON into SecretsArn output
# GH var AWS_DEPLOY_ROLE_ARN = DeployRoleArn output
# GH secrets: GOOGLE_TTS_CREDENTIALS
# verify SES (sandbox: verify office@ or request production)
```

**Cutover:** freeze Netlify auto-deploy → deploy this stack to CloudFront → flip apex/www to CF (`manageDns=true`) → keep a single Calendly webhook URL `https://martinmueller.dev/api/calendly-webhook`.

## Common Patterns

**Image in post:**
```markdown
![Alt text](image.png)
```

**Bilingual posts:** Create two folders (e.g., `my-post/` and `my-post-eng/`), link via `engUrl`/`gerUrl` frontmatter.

**Hide post:** Set `show: "no"` in frontmatter.

## Videos

Promo renders live in `misc/videos/` (Remotion). They are outside the CI site path filter, so editing them does not build the site.

- `misc/videos/aws-promo` — 30s English AWS promo for `/one-man-agency/aws/`
- `misc/videos/vibe-promo` — 30s English vibe-coding promo for `/one-man-agency/vibe-coding/`
- `misc/videos/security-promo` — 30s English cyberpunk security-audit promo for `/one-man-agency/security-audit/` (EN + DE)
- `misc/videos/devops-promo` — 30s English cyberpunk DevOps-audit promo for `/one-man-agency/devops-audit/` (EN + DE), same series as security
- `misc/videos/local-ai-promo` — 30s English cyberpunk local/EU AI promo for `/one-man-agency/local-ai/` (EN + DE), same series as security
- `misc/videos/upwork-intro` — ~55s Upwork profile intro (Google TTS + Remotion). Output stays in `out/` (gitignored). No URLs or contact details. Not valid for Boosted Profile.
- `npm run video:aws` writes `static/one-man-agency/aws-promo.mp4` and `aws-promo.jpg`
- `npm run video:vibe` writes `static/one-man-agency/vibe-promo.mp4` and `vibe-promo.jpg`
- `npm run video:security` writes `static/one-man-agency/security-promo.mp4` and `security-promo.jpg`
- `npm run video:devops` writes `static/one-man-agency/devops-promo.mp4` and `devops-promo.jpg`
- `npm run video:local-ai` writes `static/one-man-agency/local-ai-promo.mp4` and `local-ai-promo.jpg`
- `npm run video:upwork` writes `misc/videos/upwork-intro/out/upwork-intro.mp4` and `upwork-intro.jpg`
- `scripts/sync-site.sh` caches those MP4s for a year, so bump `?v=` on `hero.video.src` in `src/data/agencyLandingContent.js` after every re-render

## Constraints

- Don't use inline styles - use Tailwind classes
- Don't do git checkout
- Be extremely concise in commits/communication
- CDK/Lambda: TypeScript. CloudFront Function stays JS (runtime limit)
