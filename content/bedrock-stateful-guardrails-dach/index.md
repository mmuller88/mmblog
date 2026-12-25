---
title: "Stateful Bedrock Guardrails: Session-Aware Protection for AI Agents"
description: "Amazon Bedrock Guardrails can now judge each request against the system prompt and session history. Why multi-turn protection matters for AI Act readiness in DACH, and what the preview limits are."
image: "cover.jpg"
show: "no"
date: "2026-12-25"
tags: ["eng", "2026", "aws", "bedrock", "security", "ai", "dach", "reinvent"]
pruneLength: 50
audio: "audio.mp3"
audioProvider: google
---

Right before re:Invent 2026, AWS announced **stateful guardrails** for Amazon Bedrock Guardrails, in gated preview. Guardrails now judge each request in the context of the **system prompt and the session history**, not just the current message.

## What changed

From the [announcement](https://aws.amazon.com/about-aws/whats-new/2026/11/bedrock-guardrails-stateful-guardrails-preview/), the preview adds two checks to the `InvokeGuardrailChecks` API:

- **Stateful prompt attack:** catches attacks **spread across several turns** or **hidden in tool results**. It also reduces false positives on normal instructions that look like attacks, such as a coding agent told to ignore generated files.
- **Security threat check:** reviews user prompts and **agent tool calls**. It flags malicious domains and IPs from AWS threat intelligence, commands that expose credentials or escalate privileges, and tool calls that break a security principle given the session so far.

If your application runs the threat check before a tool call, it can **stop the call, ask the user to confirm, or log it**.

## Why this matters

Single-message filters miss how agents actually get attacked: a harmless first turn, a poisoned web page in a tool result, then a request that only looks harmful in context. Stateful checks close that gap.

## Why this matters in DACH

- **EU AI Act:** providers and deployers must put risk controls and logging in place. Checking tool calls before they run is a concrete, auditable control.
- **BaFin-supervised banks and insurers:** supervisors will ask how agent actions are controlled. "We check each tool call against the session and log the decision" is a good answer.
- **Human in the loop:** the "ask the user to confirm" option fits works-council expectations for agents that act on someone's behalf.

## The limits right now

- **Gated preview** for allowlisted customers only.
- **US East (N. Virginia) and US West (Oregon) only.** There is no EU Region yet, so DACH teams can test with synthetic data but shouldn't route production data through it yet.

## Conclusion

This is a building block DACH teams have been missing for agent governance. Worth requesting preview access now and testing with synthetic sessions, then moving to production once it is available in Frankfurt.

<!-- TODO Martin: preview access? test example with multi-turn injection -->
