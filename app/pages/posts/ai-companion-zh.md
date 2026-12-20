---
title: 构建你的AI开发伙伴
date: 2026-12-06
lang: zh
art: dots
linkcopy: true
---

> [!TIP] 提示
> 英文版: 点 [这里](/posts/ai-companion)

> [!NOTE]
> 安装好Agent后，可以把本文档给Agent，让它帮你配置其它工具。

## 前置要求

- 一台24/7开机的小主机，Windows, macOS, Linux均可，推荐低功耗小主机，我使用的是Intel N100 CPU小主机，或者你也可以用Mac Mini
- 任意AI Agent(Codex, DeepSeek Harness, Pi Agent等)
- 任意模型提供商的API Key
- Git
- GitHub CLI（gh)
- GitHub小号，用于给主仓库提PR
- 可选：Paseo或Herdr等聚合工具，用于远程控制多设备的Agent干活（我采用Paseo方案）

## 操作

1. 首先确保你的小主机随时运行，并且可以远程运维。然后在该主机安装任意一款AI Agent并且配置好模型。
2. 在你的小主机安装Git, GitHub CLI(gh)，可以叫你的Agent帮你装，其它开发环境根据需求自选。至少要安装这两样。
3. 如果你除了GitHub主账号外没有其它账号，推荐注册一个，然后在小主机上使用该账号，让Agent给你的主仓库提PR，以达到提交代码前，自己人工审查一遍的目的。推荐在你的小主机中，配置好GitHub的SSH Key，然后使用`gh auth login`在GitHub CLI中登录你的账号，后续方便你的Agent进行fork, issue, pr的创建。
4. 为你的Agent配置远程连接方式，如dsh的dsh-pocket插件，以及其它Agent提供的原生Web远程访问方案（单Agent使用场景），或是使用Paseo，Herdr等工具来管理现有Agent，实现多Agent远程控制场景。我使用Paseo，通过手机端Paseo客户端连接，可实现手机端指挥AI开发。

至此，你就拥有一个可以随时随地命令它干活的AI开发伙伴了。
