---
title: "OpenClaw Security: API Keys, Inbox, and Shell on the VPS"
description: "Self-hosted OpenClaw: API keys, inbox, and shell on a VPS. What I restricted, and what GDPR means in this setup."
show: "yes"
date: "2026-09-26"
tags: ["eng", "2026", "openclaw", "security", "gdpr", "vps"]
gerUrl: https://martinmueller.dev/blog/openclaw-sicherheit-de
pruneLength: 50
audio: "audio.mp3"
audioTiming: "audio-timing.json"
audioProvider: elevenlabs
faq:
  - q: "What is OpenClaw and how do you host it securely?"
    a: "OpenClaw is an open-source AI agent platform on infrastructure you control. Secure hosting means moving keys out of plaintext config, requiring explicit approval before outbound email, and not running the shell wide open on the host. Gateway port 18789 stays localhost-only."
  - q: "OpenClaw security and GDPR"
    a: "Here I mean self-hosting: inbox, calendar, and repos sit on a VPS I administer, not in a third-party agent product cloud. This is not legal advice and not a certification."
---

OpenClaw is an open-source AI agent platform that runs on your own infrastructure. Secure hosting, for me, is not explaining the head term “OpenClaw.” It is limiting three accesses the agent would otherwise have: API keys, the inbox, and a shell on the VPS. I am [Martin Mueller](https://martinmueller.dev). My agent runs in Docker on a Hostinger VPS; Telegram is the interface. The longer story is in [OpenClaw as a personal operating system](/openclaw-eng/) and [three months later](/openclaw-three-months-later/).

GDPR here means: inbox, calendar, and repos live on a machine I administer. Not in an agent product whose cloud I cannot see. That is not legal advice and not a certification.

To set up the gateway yourself: **[OpenClaw: Personal AI OS](/trainings/openclaw-personal-ai-os/)**. To move a prototype into a named production environment: **[Vibe Coding to production](/one-man-agency/vibe-coding/)**.

## Keys

My early setup had API keys in config files. OpenClaw can read credentials from environment variables and secret refs instead. Keys belong out of plaintext config.

## Inbox

The agent once sent an email without my OK. After that, a hard rule in the agent config: always ask before mail goes out. It shows a draft and waits for “OK.” The same rule applies to anything that leaves the machine—email, social posts, webhooks.

Email and web pages can influence the agent via prompt injection. That is a different threat model than a normal app. Approval before send is the control I actually use, not a doc-only option.

## Shell on the VPS

OpenClaw can sandbox tool execution (shell, read/write files) in a Docker container instead of directly on the host. Three levels:

- `"off"` — everything runs on the host. That is my current setup. I am the only user and trust the agent boundary. Maximum convenience, larger blast radius.
- `"non-main"` — only side sessions (group chats, webhooks) run in the sandbox.
- `"all"` — every session runs in the sandbox.

On a shared machine or with group chats, sandboxing is required. You can also allowlist or denylist tools per agent. `exec` (shell) can be off so only `read` and `write` remain, or individual commands can be restricted. Dangerous commands go through an elevated-exec model, like `sudo`, and need explicit approval.

## Do not expose the gateway

Gateway port 18789 must not be public. Mine is bound to localhost only in Docker. Remote access goes through Tailscale or an authenticated reverse proxy with TLS.

## What I am not claiming

I did not set the sandbox to `"all"`. The shell still runs on the host for me because I am alone on the machine. Keys started in config. The step away from that is environment variables and secret refs, not another product. And “GDPR” on this page is the choice to self-host the agent—not an audit opinion.

Setup and use cases: [OpenClaw as a personal operating system](/openclaw-eng/). What survived after three months: [OpenClaw three months later](/openclaw-three-months-later/).

**[OpenClaw: Personal AI OS](/trainings/openclaw-personal-ai-os/)** — two-day team training, each person on their own VPS. **[Vibe Coding to production](/one-man-agency/vibe-coding/)** — security, deploy, EU hosting when the prototype must go live.
