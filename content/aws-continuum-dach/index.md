---
title: "AWS Continuum: Continuous Pentests and Supply-Chain Blocking for NIS2 and DORA"
description: "At re:Invent 2026, AWS made continuous penetration testing and threat modeling generally available and previewed supply-chain blocking for packages and MCP servers. What it means for security teams in DACH, and how it fits next to Prowler."
image: "cover.jpg"
show: "no"
date: "2026-12-25"
tags: ["eng", "2026", "aws", "security", "prowler", "mcp", "dach", "reinvent"]
gerUrl: https://martinmueller.dev/blog/aws-continuum-dach-de
pruneLength: 50
audio: "audio.mp3"
audioProvider: google
faq:
  - q: "What is AWS Continuum?"
    a: "AWS Continuum is AWS’s application security service (formerly AWS Security Agent). It includes continuous penetration testing with AI agents, threat modeling, code vulnerability workflows, and—in preview—software supply-chain blocking for packages and MCP servers."
  - q: "How is AWS Continuum different from Prowler?"
    a: "Prowler runs deterministic checks on cloud configuration (IAM, S3, logging, encryption) across AWS, Azure, GCP, and more for compliance frameworks. Continuum tests running applications for exploitable vulnerabilities at deploy time and can block malicious packages or MCP servers before install. They complement each other."
  - q: "Is AWS Continuum multi-cloud?"
    a: "Continuum is an AWS service—you need an AWS account and the control plane runs in AWS. Penetration tests can still target apps on AWS (public or VPC), on premises, hybrid setups, or other clouds such as Azure and GCP once you verify the domain and URLs are reachable from the test. It does not audit cloud account posture in non-AWS providers; use Prowler for that layer."
  - q: "How does Continuum fit into CI/CD?"
    a: "After you deploy to staging, a pipeline step such as aws-actions/aws-continuum-run-pentest starts a scoped penetration test, waits for results, and can block promotion to production when findings meet your severity threshold (for example HIGH)."
  - q: "Is a penetration test in CI/CD actually new?"
    a: "Security steps in pipelines are not new—SAST, SCA, and DAST have been there for years. What is new in 2026 is AWS wiring AI-validated, scoped pentests into GitHub Actions, GitLab, Bitbucket, and Azure DevOps so a deploy can fail on proven exploitability, not only on a pattern match. Expect setup work, runs of tens of minutes, and a sensible rollout (report-only first, then block)."
  - q: "Why use AWS Continuum if we already run DAST or security scanners in CI/CD?"
    a: "Scanners catch known patterns and misconfigurations; Continuum focuses on validated exploitability on the deployed staging target, scoped to changes since the last pass. You get a managed test engine in AWS (less custom runner glue), pipeline steps that can fail promotion on HIGH findings, IAM/CloudTrail-friendly audit evidence, and per-release testing that complements annual sign-off pentests. Mature teams with strict gates and manual pentest SLAs may treat it as consolidation rather than a must-have—weigh cost, AWS coupling, and run time against your stack."
  - q: "What appears in the pipeline when the gate runs?"
    a: "GitHub Actions writes a job summary with the scope decision (IN_SCOPE, SCOPED_OUT, or SCOPE_CONFLICT), your severity threshold, finding counts, and whether promotion was blocked. Step outputs include scope-decision, blocking-findings-count, and total-findings-count."
  - q: "Is Continuum software supply-chain blocking available in Germany?"
    a: "The supply-chain blocking preview is available in Europe (Frankfurt) as well as US East and US West. Continuous penetration testing GA runs in 15 Regions; the Continuum console for new workloads is US East and US West only for now."
  - q: "Does Continuum help with NIS2 or DORA?"
    a: "Continuous pentests and threat models support evidence for regular security testing under NIS2 and resilience testing under DORA, but they do not replace regulated tests such as TLPT or your full compliance program."
  - q: "Why does MCP supply-chain blocking matter for coding agents?"
    a: "AI coding agents install npm packages and MCP servers without a human reviewing each one. Continuum can block known-malicious packages and MCP servers before installation on developer machines, in CI, or in agent workflows."
---

At re:Invent 2026, **AWS Security Agent** became **AWS Continuum**, and two parts of it are now relevant for every security team in DACH:

- **Continuum for penetration testing:** continuous pentests and threat modeling are now **generally available**.
- **Continuum for software supply chain:** blocking of malicious open-source packages and **MCP servers** is in **public preview**, including in **Europe (Frankfurt)**.

I track AWS security launches as a **Prowler community member** and through production work such as **[HDI Cyquins](/one-man-agency/aws/#hdi-cyquins)** (cloud posture for cyber-insurance assessments). Continuum closes the gap between quarterly scans and daily deploys — and the **MCP supply-chain** preview matters now that coding agents install packages and servers without someone reviewing each one.

## Continuous penetration testing

From the [GA announcement](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-continuous-pentest-ga/):

- Automated pentests run **at deploy time from your CI/CD pipeline**.
- Findings and remediation guidance show up **directly in the pipeline output**.
- **Threat modeling** analyzes design documents or source code with the **STRIDE** framework.
- It is available in 15 AWS Regions. The new console is US East (N. Virginia) and US West (Oregon) only for now.

Pentests used to be a yearly project with a report. Now they run on every deploy.

The usual pattern is **deploy to staging → `aws-continuum-run-pentest` gate → promote to prod only if the gate passes**. AWS documents the full [GitHub Actions walkthrough](https://docs.aws.amazon.com/securityagent/latest/userguide/sample-cicd-github.html) with an intentional SQL injection sample app; the [Security Blog](https://aws.amazon.com/blogs/security/penetration-testing-every-deployment-with-aws-continuum/) explains scoping (`IN_SCOPE`, `SCOPED_OUT`, `SCOPE_CONFLICT`).

### What shows up in GitHub Actions

Each gate run writes a **job summary** on the `security-pentest` step (tens of minutes on a scoped test is normal). The step also exposes outputs such as `scope-decision`, `status`, `blocking-findings-count` (at/above your threshold), and `total-findings-count` (all severities). With `severity-threshold: HIGH`, a confirmed SQL injection fails the job and **skips** the production deploy job.

**Blocked** (vulnerable deploy still in staging):

![GitHub Actions job summary when the Continuum pentest gate blocks promotion — example from the AWS Security Agent CI/CD tutorial](continuum-pipeline-gate-blocked.png)

**Passed** (same gate after the fix):

![GitHub Actions job summary when the Continuum pentest gate passes — example from the AWS Security Agent CI/CD tutorial](continuum-pipeline-gate-pass.png)

*Screenshots from the [official AWS CI/CD tutorial](https://docs.aws.amazon.com/securityagent/latest/userguide/sample-cicd-github.html) (deliberately vulnerable sample app). Optional: `upload-sarif: true` sends findings to GitHub code scanning; the Continuum console still holds full proof, risk score, and remediation detail per finding.*

### How new is this—and what it is not

Yes: **a scoped, validated pentest as a deploy gate is a real shift**, not marketing fluff. AWS moved this from on-demand testing into **CI/CD integrations** in **2026** ([preview](https://aws.amazon.com/about-aws/whats-new/2026/10/aws-continuum-penetration-testing/), [pentest GA](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-continuous-pentest-ga/)). You paste a workflow step, authenticate with **OIDC**, and the service tests **only what changed** since the last passing gate—not a full annual retest of every endpoint.

But it helps to **turn the hype down a notch**:

- **Pipelines already had security.** SAST, dependency scanners, and DAST are familiar. Continuum adds **“can an attacker actually exploit this?”** after deploy—not another linter.
- **It is operationally heavy at first.** Agent space, domain verification, IAM role, pipeline permissions, and **tens of minutes per scoped run** are normal. AWS explicitly tells teams to start **`severity-threshold: NONE`** (report-only), watch findings for a release or two, then tighten to `HIGH`—otherwise you block prod on noise.
- **It does not retire your compliance program.** For DACH, this **supports** NIS2/DORA evidence; it does **not** replace **TLPT**, sign-off pentests for regulators, or **Prowler-style cloud posture** on every account.
- **Supply-chain blocking in CI** is a **separate preview** (packages/MCP before install). Exciting for agentic dev, but not the same job as the pentest gate.

Think **evolution, not magic**: periodic PDF pentest → continuous, deploy-scoped validation. Worth piloting on one staging app—not a reason to rip out everything else on day one.

## Supply-chain blocking for packages and MCP servers

From the [preview announcement](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-software-supply-chain-preview/):

- Packages and **MCP servers** are checked **before they are installed**, and malicious ones are blocked.
- A behavioral detection engine keeps the block list current. Amazon Inspector has contributed more than 195,000 malicious-package reports to the OpenSSF database.
- It connects to developer workstations, build pipelines and **AI coding agents**.
- Hardened container runtime images for Python, Node.js, Java and Go (based on Amazon Linux 2027) are in gated preview.
- Blocking is available in US East (N. Virginia), US West (Oregon) and **Europe (Frankfurt)**, priced per package evaluation.

The MCP part is new. Coding agents install packages and MCP servers on their own, so a human reviewing each one doesn't scale.

## Multicloud apps, AWS control plane

A question I hear a lot in DACH: *“We run on Azure or GCP — is Continuum even relevant?”* **Yes for the application; no as a cross-cloud posture scanner.**

- **Continuum is an AWS service.** You need an AWS account. CI/CD gates authenticate with **OIDC into your AWS account**; the pentest runs server-side in AWS ([Security Blog](https://aws.amazon.com/blogs/security/penetration-testing-every-deployment-with-aws-continuum/)).
- **Your app does not have to live on AWS.** AWS states you can point tests at applications on **AWS (public or private VPC endpoints), on premises, hybrid, or other cloud environments** once you **verify the target domain** ([FAQ](https://aws.amazon.com/continuum/faqs/), [features](https://aws.amazon.com/continuum/features/)).
- **That is not the same as Prowler multi-cloud.** **[Prowler](https://prowler.com)** checks **account and resource configuration** (IAM, storage, logging, encryption) across **AWS, Azure, GCP, Kubernetes, M365**, and more. Continuum **attacks the running web app or API** and proves exploitability. Typical split: Prowler on every cloud account; Continuum on the product URL you ship—wherever that stack is hosted.

Supply-chain blocking and dev-machine hooks are **hosting-agnostic** (packages and MCP servers on laptops and in CI). **Continuum for agents** (preview) can discover agents across **AWS, Azure, and GCP**—a separate lens from pentesting.

## Why this matters in DACH

- **NIS2:** essential and important entities must show risk management and regular security testing. A pentest on every deploy produces that evidence continuously.
- **DORA:** financial entities need ICT resilience testing. Continuous pentests and threat models are a useful building block, but they don't replace TLPT.
- **Cyber Resilience Act:** manufacturers must manage vulnerabilities in their components. Blocking packages before install is preventive supply-chain control.
- **Frankfurt availability** for the blocking preview keeps the evaluation in the EU.

<!-- TODO Martin: verify NIS2/DORA/CRA mapping wording, add concrete control references -->

## How this fits with Prowler

Continuum and [Prowler](/blog/prowler-academy-eng) cover different layers:

- **Prowler:** deterministic checks of your **cloud configuration** (IAM, S3, logging, encryption), mapped to compliance frameworks such as ISO 27001, NIST, SOC 2 and BSI C5.
- **Continuum for penetration testing:** attacks your **running application** at deploy time.
- **Continuum for software supply chain:** guards **what you install**.

Together: Prowler shows whether each **cloud account** is configured securely (including multicloud estates), Continuum shows whether the **application** can be broken into and whether your dependencies are safe—even when that app runs outside AWS.

## Try Continuum with Prowler — hands-on

I help DACH teams with **cloud and application security**, usually starting with **[Prowler](https://prowler.com)** (open source or Prowler Cloud) for configuration and compliance evidence, then adding controls that match how you ship.

If you want to **pilot Continuum** on a sandbox account or non-production pipeline, I can run a bounded engagement:

- **Baseline** the environment with Prowler (IAM, logging, encryption, ISO/NIST/SOC 2/BSI C5 mapping where it applies)
- **Turn on** Continuum for penetration testing and/or supply-chain blocking on a CI path you choose (Frankfurt where the preview is available)
- **Compare** Prowler posture findings with Continuum exploit-path and dependency findings so you know which layer to invest in first

Same delivery model as my **[Security Audit](https://martinmueller.dev/one-man-agency/security-audit/)** offer — senior hands-on work, scope in a Statement of Work. [Book a 30-minute call](https://calendly.com/martinmueller_dev/30min) or send a message from that page. German overview: [Security Audit (DE)](https://martinmueller.dev/one-man-agency-de/security-audit/).

## Why Continuum when you already run security in CI/CD?

Many teams already ship **DAST** (OWASP ZAP, Burp in CI), dependency scanners, or a manual pentest checklist on a schedule. That is useful — and different from **managed, deploy-scoped penetration testing** with a first-class gate.

**Strong reasons to add Continuum (or consolidate onto it):**

- **Exploit validation, not pattern matching.** SAST/SCA/DAST catch known issues and misconfigurations. Continuum is built around **“can an attacker actually break this?”** on the deployed staging URL, with findings scoped to what changed since the last pass.
- **A real gate, not chat noise.** A common anti-pattern: scan runs, Slack lights up, production still ships. The documented GitHub/GitLab steps can **fail the pipeline** on proven HIGH findings — policy becomes part of release, not a side channel.
- **Less glue and maintenance.** DIY pentest-in-CI means runner images, secrets, scope rules, tool upgrades, and tuning false positives yourself. Continuum runs the test engine in AWS; you wire OIDC, domain verification, and severity thresholds (often **report-only first**, then block).
- **Audit trail in AWS.** Who triggered a run, what blocked promotion, and when — tied to **IAM and CloudTrail**, which auditors often prefer over “somewhere in Action logs.”
- **Continuous evidence.** Annual PDF pentests are still valuable for sign-off; **per-release scoped runs** match teams that deploy daily and need to show testing keeps pace with change — a practical NIS2/DORA narrative (not a TLPT replacement).
- **Native fit if AWS is already your delivery plane.** CodePipeline/CodeBuild, Security Hub, SARIF upload — fewer bespoke VMs and VPN hops than rolling your own attack runner.

**When DIY may be enough:** mature AppSec (SAST + DAST + ownership), strict gates you already enforce, and periodic manual pentest with fix SLAs. Then Continuum is mainly **convenience and consolidation**, not a miracle. Weigh **cost, AWS coupling, and run time** (tens of minutes per scoped test) against your current stack.

The punch line is not “nobody does pentest in CI.” It is “most pipelines run **scans**; Continuum adds **repeatable, managed pentest with governance** — less scripting, harder gates, clearer audit story.”

## Conclusion

Security testing in DACH has mostly been an annual pentest report plus quarterly compliance scans. Continuum turns pentests and supply-chain checks into part of the pipeline, and Prowler covers the configuration layer beside it. If you want help running that combination once before you buy licenses at scale, the pilot above is the fastest path.
