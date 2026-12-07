---
title: "OpenNext + CDK: Next.js on AWS Without ECS Fargate"
description: "Shipping a Next.js MVP on AWS with OpenNext and CDK instead of ECS Fargate: one GitHub Actions deploy, lower run cost than always-on tasks."
show: "yes"
date: "2026-09-21"
image: "index.png"
audio: "audio.mp3"
audioTiming: "audio-timing.json"
tags:
  [
    "opennext",
    "cdk",
    "nextjs",
    "aws",
    "lambda",
    "github-actions",
    "openclaw",
    "eng",
    "2026",
  ]
gerUrl: https://martinmueller.dev/blog/opennext-cdk-de
pruneLength: 50
faq:
  - q: "What is OpenNext with AWS CDK?"
    a: "OpenNext packages a Next.js app for AWS Lambda and CloudFront. CDK defines the stacks. You get pay-per-request hosting without running next start on always-on ECS Fargate tasks."
  - q: "When is OpenNext + CDK better than ECS Fargate for Next.js?"
    a: "For MVPs and low traffic: no baseline of tasks, ALB, and VPC cost. Fargate still fits when you need always-on capacity or long-running work after product-market fit."
  - q: "What production app does the post use as an example?"
    a: "qr-plakat.de—a DACH SaaS for print-ready posters with changeable QR scan URLs, deployed in eu-central-1 with OpenNext 4.x and CDK."
---

I usually ship Next.js as Docker `standalone` on **ECS Fargate** — ALB, VPC, always-on tasks. For an MVP like [qr-plakat.de](https://qr-plakat.de) I went **OpenNext 4.x + AWS CDK** instead. Cheaper to run, faster to iterate. If the product works, I might switch to Fargate.

Three things made this feel better than the Fargate path. Deploys are **one GitHub Actions job** from lint to CloudFront invalidation. Infra is **CDK I already know** — explicit stacks, no extra deploy product. And I can ship from **Telegram → OpenClaw → Cursor** while watching Netflix or training outside: a PR lands, Actions deploys, I check prod from the phone.

---

## The product: qr-plakat.de

[qr-plakat.de](https://qr-plakat.de) is a DACH SaaS for posters with QR codes. You design in a wizard, overlay one to eight codes, and export 300 dpi PDF or JPG. Each poster gets hosted scan URLs like `qr-plakat.de/p/{slug}` that you can change without reprinting. Everything runs in **eu-central-1**.

The first real poster is the Brasil shop-window plakat — eight products, eight QR codes, print-ready from the editor.

[![Brasil QR-Plakat](brasil-plakat.jpg)](https://qr-plakat.de/#galerie)

Subscriptions are **mocked**. I am the only user, so there is no Stripe checkout. If someone wants a higher tier, they request it in the **support chat** and I set the plan by hand. Real billing comes when I convince the first business to use the product.

---

## Why OpenNext + CDK for an MVP

**OpenNext + CDK is the best choice for MVPs** — low cost, fast iteration. If the product works, I might switch to ECS Fargate.

Fargate wants a baseline of tasks, a VPC, and an ALB even when almost nobody is hitting the site. OpenNext maps the Next.js app to **pay-per-request Lambda**, with CloudFront and S3 in front. I still get App Router, RSC, and Server Actions. I do not run `next start` in a container.

I stayed on **CDK** — explicit stacks, same IaC I already use elsewhere. DynamoDB, S3, and Cognito mean **no VPC** for the data plane.

The ECS Fargate path I used on [listings-mcp](/aws-mcp-listings) is the later-stage option: always-on, long jobs, when traffic and product-market fit justify it.

---

## Stack

<table class="stack-table">
<thead>
<tr><th>Layer</th><th>Tools</th></tr>
</thead>
<tbody>
<tr><th>Frontend</th><td><span class="tool-item"><img class="tool-logo-on-dark" src="/opennext-cdk/icons/nextjs.svg" alt="" /> <a href="https://nextjs.org">Next.js</a> 16</span> App Router · <span class="tool-item"><img src="/opennext-cdk/icons/react.svg" alt="" /> <a href="https://react.dev">React</a> 19</span> · <span class="tool-item"><img class="tool-logo-on-dark" src="/opennext-cdk/icons/shadcnui.svg" alt="" /> <a href="https://ui.shadcn.com">shadcn/ui</a></span> · <span class="tool-item"><img src="/opennext-cdk/icons/tailwindcss.svg" alt="" /> <a href="https://tailwindcss.com">Tailwind</a> 4</span></td></tr>
<tr><th>Hosting</th><td><span class="tool-item"><img class="tool-logo-on-dark" src="/opennext-cdk/icons/opennext.png" alt="" /> <a href="https://github.com/opennextjs/opennextjs-aws"><code>@opennextjs/aws</code></a></span> → <span class="tool-item"><img src="/opennext-cdk/icons/lambda.svg" alt="" /> <a href="https://aws.amazon.com/lambda/">Lambda</a></span> ARM64 (2048 MB, 60s) · <span class="tool-item"><img src="/opennext-cdk/icons/cloudfront.svg" alt="" /> <a href="https://aws.amazon.com/cloudfront/">CloudFront</a></span> · <span class="tool-item"><img src="/opennext-cdk/icons/s3.svg" alt="" /> <a href="https://aws.amazon.com/s3/">S3</a></span></td></tr>
<tr><th>IaC</th><td><span class="tool-item"><img src="/opennext-cdk/icons/cdk.svg" alt="" /> <a href="https://aws.amazon.com/cdk/">AWS CDK</a></span> stacks: Data → Auth → Web → Observability (+ CI/CD OIDC) · <span class="tool-item"><img src="/opennext-cdk/icons/cdk.svg" alt="" /> <a href="https://github.com/berenddeboer/cdk-opennext">cdk-opennext</a></span> <code>NextjsSite</code></td></tr>
<tr><th>Auth</th><td><span class="tool-item"><img src="/opennext-cdk/icons/cognito.svg" alt="" /> <a href="https://aws.amazon.com/cognito/">Cognito</a></span> ×2 (creators / admins)</td></tr>
<tr><th>Data</th><td><span class="tool-item"><img src="/opennext-cdk/icons/dynamodb.svg" alt="" /> <a href="https://electrodb.dev">ElectroDB</a></span> on DynamoDB single-table</td></tr>
<tr><th>DNS</th><td><span class="tool-item"><img src="/opennext-cdk/icons/route53.svg" alt="" /> <a href="https://aws.amazon.com/route53/">Route 53</a></span> <code>qr-plakat.de</code></td></tr>
</tbody>
</table>

---

## GitHub Actions — the part I love

One job. No artifact hop between build and deploy. The runner lints, typechecks, and tests, then runs `next build`, `open-next build`, and `cdk synth`. After that it assumes an IAM role with OIDC, runs `cdk deploy --all`, and invalidates CloudFront `/*`.

PRs to `main` ship prod. That is intentional. Dependabot runs CI only.

That loop is why Telegram shipping works. The agent opens a PR, Actions deploys, I hit the live site from the phone.

---

## Agentic loop

I already wrote about [OpenClaw](/openclaw-eng) and [what shipped after three months](/openclaw-three-months-later). On this project the loop is the same, just pointed at qr-plakat.

I send a voice note or a short text on Telegram while watching Netflix or training outside. OpenClaw on the VPS hands the work to Cursor in the real repo. Cursor does a `git pull`, reads [AGENTS.md](https://github.com/mmuller88/qr-plakat) and `docs/`, implements the change, and opens a PR. Product decisions stay in `docs/` and ADRs — not buried in chat.

---

## MCPs I actually used

Cursor talked to a small set of MCPs on this repo. **shadcn** for component discovery and install. **aws-knowledge-mcp** for AWS docs while writing CDK. **playwright** for browser checks. **firecrawl** when I needed to scrape or research a page. **sistrix** for DACH SEO. **pdf-reader** for print and export PDFs.

---

## Skills that helped

The useful skills were the ones I already had: `aws-cdk-development` and `aws-serverless` for infra, `vercel-react-best-practices`, `shadcn-ui`, and `tailwind-patterns` for the app, `ci-cd-pipeline-builder` for Actions, `seo-audit` and `seo-meta` for the landing pages, plus `playwright-cli`, `diagnosing-bugs`, and `code-review`.

There is no OpenNext-specific skill. CDK and serverless skills were enough.

---

## Would I do it again

For an MVP: **OpenNext + CDK + one Actions job + Telegram agents**. Cheap to run, fast to ship. If qr-plakat takes off, I might move the Next.js app to ECS Fargate. Until then, stay serverless.

Live: [qr-plakat.de](https://qr-plakat.de).

[office@martinmueller.dev](mailto:office@martinmueller.dev) · [calendly.com/martinmueller_dev](https://calendly.com/martinmueller_dev) · [LinkedIn](https://www.linkedin.com/in/martinmueller88)

---

## Further reading

- [OpenClaw](/openclaw-eng)
- [OpenClaw, three months later](/openclaw-three-months-later)
- [Next.js on ECS Fargate + CDK](/aws-mcp-listings)
- [OpenNext AWS](https://github.com/opennextjs/opennextjs-aws)
- [cdk-opennext](https://github.com/berenddeboer/cdk-opennext)

---

## Course: Next.js MVP on OpenNext + CDK

This post is the walkthrough. The course is the build — the same path as [qr-plakat.de](https://qr-plakat.de).

You ship a Next.js SaaS on **OpenNext 4.x + CDK**: Lambda and CloudFront, no Fargate. CDK stacks for Data, Auth, Web, and CI/CD. DynamoDB single-table with ElectroDB. Cognito with your own login UI. One GitHub Actions job from lint to CloudFront invalidation, Route 53, **eu-central-1**.

**[Next.js MVP: OpenNext + CDK](/trainings/opennext-cdk-mvp/)** — three-day team training, on-site or remote, price on request.
