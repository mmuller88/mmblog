---
title: "AWS Continuum: Continuous Pentests and Supply-Chain Blocking for NIS2 and DORA"
description: "At re:Invent 2026, AWS made continuous penetration testing and threat modeling generally available and previewed supply-chain blocking for packages and MCP servers. What it means for security teams in DACH, and how it fits next to Prowler."
image: "cover.jpg"
show: "no"
date: "2026-12-25"
tags: ["eng", "2026", "aws", "security", "prowler", "mcp", "dach", "reinvent"]
pruneLength: 50
audio: "audio.mp3"
audioProvider: google
---

At re:Invent 2026, **AWS Security Agent** became **AWS Continuum**, and two parts of it are now relevant for every security team in DACH:

- **Continuum for penetration testing:** continuous pentests and threat modeling are now **generally available**.
- **Continuum for software supply chain:** blocking of malicious open-source packages and **MCP servers** is in **public preview**, including in **Europe (Frankfurt)**.

<!-- TODO Martin: personal intro, why this caught my attention -->

## Continuous penetration testing

From the [GA announcement](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-continuous-pentest-ga/):

- Automated pentests run **at deploy time from your CI/CD pipeline**.
- Findings and remediation guidance show up **directly in the pipeline output**.
- **Threat modeling** analyzes design documents or source code with the **STRIDE** framework.
- It is available in 15 AWS Regions. The new console is US East (N. Virginia) and US West (Oregon) only for now.

Pentests used to be a yearly project with a report. Now they run on every deploy.

## Supply-chain blocking for packages and MCP servers

From the [preview announcement](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-software-supply-chain-preview/):

- Packages and **MCP servers** are checked **before they are installed**, and malicious ones are blocked.
- A behavioral detection engine keeps the block list current. Amazon Inspector has contributed more than 195,000 malicious-package reports to the OpenSSF database.
- It connects to developer workstations, build pipelines and **AI coding agents**.
- Hardened container runtime images for Python, Node.js, Java and Go (based on Amazon Linux 2027) are in gated preview.
- Blocking is available in US East (N. Virginia), US West (Oregon) and **Europe (Frankfurt)**, priced per package evaluation.

The MCP part is new. Coding agents install packages and MCP servers on their own, so a human reviewing each one doesn't scale.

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

Together: Prowler shows whether the cloud is configured securely, Continuum shows whether the application can be broken into and whether your dependencies are safe.

<!-- TODO Martin:
- hands-on: run Continuum pentest in a CI pipeline (which repo?)
- compare findings with Prowler on the same account
- Prowler Lighthouse AI + Continuum findings in one workflow?
- pricing example per deploy / per package evaluation
- screenshots
-->

## Conclusion

Security testing in DACH has mostly been an annual pentest report plus quarterly compliance scans. Continuum turns pentests and supply-chain checks into part of the pipeline, and Prowler covers the configuration layer beside it.
