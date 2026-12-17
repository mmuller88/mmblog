---
title: "Prowler Academy: What I Learned Finishing the Course"
description: "My experience completing the Prowler Academy course: deterministic checks in Prowler Cloud, Lighthouse AI, MCP integrations with Slack and Jira, and why human in the loop matters."
show: "yes"
date: "2026-12-16"
image: "cover.jpg"
tags: ["eng", "2026", "prowler", "security", "ai", "mcp"]
gerUrl: https://martinmueller.dev/blog/prowler-academy-de
pruneLength: 50
audio: "audio.mp3"
audioTiming: "audio-timing.json"
audioProvider: elevenlabs
faq:
  - q: "What is Prowler Academy?"
    a: "Prowler Academy (academy.prowler.com) is Prowler's learning platform. The course walks through Prowler and Prowler Cloud, from the basics up to agentic setups with Lighthouse AI, and ends each lesson with a short quiz."
  - q: "How do Prowler Cloud and Lighthouse AI work together?"
    a: "Prowler Cloud runs deterministic security checks, so the same configuration always produces the same findings. Lighthouse AI works on top of those findings to explain, prioritize and act on them, while a human stays in control of decisions."
---

I just finished the course on [Prowler Academy](https://academy.prowler.com). I'm a **Prowler community member** and use Prowler often, so I expected a refresher. I ended up learning a lot, and liking Prowler even more than before.

## The more lessons, the more I liked it

My appreciation grew the further I got through the course. I paced myself at **two or three lessons a day** — enough to spread the material over several sessions without rushing, but still steady enough that each block felt focused and the ideas stuck.

I knew the core of Prowler well, but seeing everything laid out lesson by lesson made it obvious how many features have been added. Things I had only heard about in passing suddenly fit into one picture.

## Highlight: agentic Prowler Cloud

The best part for me came at the end. The later lessons cover the agentic setup of Prowler Cloud: how to set it up, how to use it day to day, and the best practices around it.

The split that clicked for me:

- **Prowler Cloud for deterministic security checks.** Same configuration in, same findings out. That's what you want for audits and compliance evidence.
- **Lighthouse AI on top.** It works with those findings to explain, prioritize and help you act on them. That's where it gets really powerful.

You get reproducible results from the checks plus AI help on top, without the AI guessing what's wrong in your account.

## Slack and Jira via MCP

The integrations with **Slack** and **Jira** through MCP were the most interesting part for my own work. Findings can go where teams already talk and track work, instead of living in yet another dashboard.

What I especially like is that it keeps the MCP setup to a minimum. Anyone who has wired up several MCP servers knows how fast that turns into a maintenance job. Fewer moving parts means it's more likely to still work in six months.

## Human in the loop ❤️

Prowler Cloud keeps a human in the loop. The AI can suggest and prepare, but a person decides. For security tooling, I think that's the right call. Nobody wants an agent closing security groups in production on its own.

## The quizzes were fun

Each lesson ends with a short questionnaire. Many of the wrong answer options are really funny distractors. It sounds like a small detail, but it kept me motivated through the whole course and made me actually read the questions.

## What's next: PCSC certification

Next up for me is the **PCSC** (Prowler Cloud Security Champion) practitioner exam. Finishing the Academy track already comes with a course badge — here's mine:

[![PCSC Course Completed — Prowler Cloud Security Champion](pcsc-course.png)](https://academy.prowler.com/verify/PCSC-2026-K6QK-S1WB)

[Verify the badge on Prowler Academy →](https://academy.prowler.com/verify/PCSC-2026-K6QK-S1WB)

Once I pass the practitioner exam, I'll add that badge here too.

## Conclusion

If you work in cloud security, or you're thinking about using Prowler, I recommend the course. Even as someone who uses Prowler often, I came out with a clearer picture of where it's headed: deterministic checks as the foundation, Lighthouse AI on top, integrations into the tools teams already use, and a human making the final call.

Have you done the course too, or are you thinking about it? After the lessons, **[Prowler Cloud](https://prowler.com/prowler-cloud/?utm_source=martinmueller&utm_medium=blog)** is the natural next step to run the same checks in a managed setup (Lighthouse AI, ThreatScore, MCP, and the rest).

Drop a note here, or ask in the **[Prowler community on Slack](https://goto.prowler.com/slack)** — that's where I hang out with other users, and it's a good place for Prowler Cloud, Lighthouse AI, or MCP questions.
