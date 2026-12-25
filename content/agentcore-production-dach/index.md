---
title: "AgentCore After re:Invent 2026: From Agent Pilot to Production"
description: "The next-generation AgentCore Runtime is now the default, and AgentCore adds cost visibility per agent and fleet. What it means for companies in DACH that want to move AI agents into production."
image: "cover.jpg"
show: "no"
date: "2026-12-25"
tags: ["eng", "2026", "aws", "agentcore", "bedrock", "ai", "dach", "reinvent"]
pruneLength: 50
audio: "audio.mp3"
audioProvider: google
---

Most companies in DACH have an AI agent pilot. Few have one in production. Two AgentCore updates around re:Invent 2026 address the two usual blockers: **runtime cost and isolation**, and **cost transparency**.

## Next-generation runtime is the default

Since November 12, 2026, new AgentCore runtimes use the [next generation by default](https://aws.amazon.com/about-aws/whats-new/2026/11/new-agentcore-runtime-default/):

- sessions restore from a **snapshot** of the initialized agent
- compute and memory **scale with the workload**
- idle agents **scale to zero**
- each session runs in its own **hardware-isolated Firecracker microVM**

Existing runtimes stay on V1 until you move them by setting `platformVersion` to `V2`.

AgentCore **runtime instances** on EC2 (GPU, memory- or compute-optimized, sessions up to 14 days) now also run in London, Paris and Stockholm, next to Frankfurt and Ireland.

## Cost visibility per agent and fleet

Announced [at re:Invent](https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-agent-fleet-cost-visibility/):

- near-real-time cost estimates per **agent, session and AWS account**
- **AgentCore Observability** breaks costs down by session, trace and span: model inference, compute, memory, gateway and tools
- **AWS Agent Registry** shows cost and usage for the whole fleet across accounts
- CloudWatch alarms on cost thresholds
- built-in evaluators are **10x cheaper**, custom evaluators **3x cheaper**

The catch: both cost-visibility features are **in preview and only in US Regions** (N. Virginia, Ohio, Oregon) for now.

## Why this matters in DACH

- **Budget approval:** Mittelstand decision-makers want a cost per process before they scale. Cost per session and per tool call gives them that number.
- **Isolation:** a microVM per session makes it easier to argue tenant and data separation in security reviews.
- **Scale to zero:** agents that only run a few times a day no longer burn money while they wait.
- **EU runtime:** agents can run in Frankfurt. Cost visibility has to be tested in a US Region until it arrives in the EU.

## Conclusion

AgentCore now covers what most pilots lacked: cheap idle time, strong isolation and cost transparency. Once cost visibility reaches Frankfurt, moving DACH pilots into production will be much easier to justify.

<!-- TODO Martin: own numbers from ai-secure.dev on AgentCore, V1→V2 migration notes -->
