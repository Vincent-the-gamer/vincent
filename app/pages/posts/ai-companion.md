---
title: Build Your AI Development Companion
date: 2026-12-06
art: dots
linkcopy: true
---

> [!TIP] Tip
> Chinese version（中文版）: click [here](/posts/ai-companion-zh)

> [!NOTE]
> Once the Agent is installed, you can hand this document to the Agent and let it set up the other tools for you.

## Prerequisites

- A small always-on (24/7) machine. Windows, macOS, and Linux all work. A low-power mini PC is recommended — I use one with an Intel N100 CPU, and a Mac Mini is another good option.
- Any AI Agent (Codex, DeepSeek Harness, Pi Agent, etc.).
- An API key from any model provider.
- Git
- GitHub CLI (`gh`).
- A secondary GitHub account, used to open pull requests against your main repository.
- Optional: an aggregator such as Paseo or Herdr, for remotely controlling Agents across multiple devices (I use Paseo).

## Steps

1. First, make sure your mini PC runs at all times and can be operated remotely. Then install any AI Agent on it and configure a model.
2. Install Git and GitHub CLI (`gh`) on the mini PC — you can ask your Agent to do it. Install other development tools as needed; at minimum, these two are required.
3. If you don't have a second account besides your primary GitHub account, consider registering one, then use it on the mini PC and let the Agent open pull requests to your main repository, so you can review the code manually before it is committed. It is recommended to configure a GitHub SSH key on the mini PC, then log in to your account in GitHub CLI with `gh auth login`, so your Agent can easily create forks, issues, and PRs later.
4. Set up a remote connection method for your Agent — for example, the `dsh-pocket` plugin for dsh, or the native web remote access offered by other Agents (single-Agent scenario); or use tools like Paseo or Herdr to manage your existing Agents, enabling multi-Agent remote control. I use Paseo and connect through the Paseo mobile client, which lets me direct AI development from my phone.

At this point, you have an AI development companion you can command to work anytime, anywhere.
