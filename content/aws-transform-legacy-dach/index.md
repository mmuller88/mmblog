---
title: "AWS Transform: Agents for Mainframe and Legacy .NET Modernization"
description: "AWS Transform adds a mainframe modernization build agent and third-party UI component porting for ASP.NET. Why legacy-heavy industries in DACH should look at it now."
image: "cover.jpg"
show: "no"
date: "2026-12-25"
tags: ["eng", "2026", "aws", "modernization", "ai", "dach", "reinvent"]
pruneLength: 50
audio: "audio.mp3"
audioProvider: google
---

Insurers, banks and public-sector IT in DACH still run a lot of mainframe COBOL and legacy .NET, and the people who know that code are retiring. Around re:Invent 2026, AWS Transform got two updates aimed at exactly that.

## Mainframe modernization build agent (preview)

From the [announcement](https://aws.amazon.com/about-aws/whats-new/2026/11/aws-transform-mainframe-build-agent/):

- After architects approve the requirements from the **assess and reimagine** workflow, the agent builds anything from a single business function to the **whole application in one automated build**.
- Agents build in parallel and test every change against **acceptance tests generated from the requirements, before any code is written**.
- Each build delivers code to your S3 bucket with a **coverage report**. Every requirement is either implemented and tested with links to its code, or routed to your team as a decision.
- You can start builds from the AWS Transform web app or from **Kiro, Claude Code, Codex, Cursor, Devin** or any MCP-capable coding agent.
- There is no additional charge during the preview.

Previously, teams built service by service and handed results over manually, which is where business rules got lost. The coverage report is what closes that gap.

## ASP.NET UI component porting (GA)

When AWS Transform modernizes a legacy ASP.NET site, it now [detects third-party UI component libraries](https://aws.amazon.com/about-aws/whats-new/2026/11/aws-transform-ui-windows/). You can replace them with license-free Microsoft-native or open-source components, or keep the vendor libraries.

## Why this matters in DACH

- **Legacy-heavy industries:** insurance, banking and public administration are where mainframe and .NET sites concentrate.
- **Skills shortage:** fewer developers know COBOL and Web Forms. Agents that keep the business rules traceable reduce that risk.
- **Audit trail:** a coverage report per requirement is the kind of evidence internal audit and supervisors want during a migration.
- **License costs:** replacing commercial UI components removes recurring license fees.

## Conclusion

Modernization in DACH usually fails on lost business rules and missing documentation, not on technology. Requirement-driven builds with coverage reports go after exactly that.

<!-- TODO Martin: region availability for Frankfurt, real-world example / partner view -->
