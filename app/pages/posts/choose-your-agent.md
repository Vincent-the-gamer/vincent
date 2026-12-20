---
title: 新手向AI Agent选型
date: 2026-12-14
lang: zh
art: dots
---

> [!WARNING] 注意
> 本篇文章不写Claude + Claude Code，因为Claude注册使用门槛非常高，还有封号风险，而且Claude Code有遥测。
>
> **完全不推荐**新手折腾Claude。

## 基本概念

Agent(智能体) = Model(模型) + Harness(原意马具，这里意思是对模型进行控制的工具)

## 能否接受收费

### 不能 - 不收费的（入门档）

- [WorkBuddy](https://www.workbuddy.cn/) - 腾讯出品办公Harness，**主打全能办公，不为开发特化能力**，**含有免费使用额度，无需手动配置模型**。
- [豆包工作](https://www.doubao.com/work/) - 字节跳动出品，能力同上，**含有免费使用额度，无需手动配置模型**
- [千问办公](https://qwenwork.cn/) - 阿里出品，类似上面这两个。
- [DeepSeek Harness 但是不绑官方API Key](https://www.deepseek.com/harness/) - DeepSeek Harness是**拼好Harness**，一切皆插件，选好插件上限很高。**有插件可以使用免费白嫖模型，让你不用花钱，但是额度有限**。安装配置**以及白嫖**可以看我 [这篇文章](/posts/deepseek-harness-setup)。
- 任意Harness + freiheit - freiheit是我开发的Node.js命令行程序，其实就是从dsh-our-free-model拆出来的免费模型API，和上面这一条原理完全相同，但不同的是我是把它作为一个单独的模型Provider暴露出来，因此你可以配合**任何你喜欢的Harness**用

### 可以 - 模型选择 + Harness选择

#### 模型

首先是模型，新手优先推荐便宜又方便的

- [DeepSeek官方API](https://platform.deepseek.com/) - 选择DeepSeek V4.1 Flash就行，多模态模型，API支持**支付宝**，**微信**充值
- [OpenCode Go](https://opencode.ai/) - 可以订阅OpenCode Go方案，每月$10，支持**支付宝**，**微信** 订阅，这个固定每月扣这么多钱，所以每月把额度蹬满也非常划算。还是推荐使用**DeepSeek V4.1 Flash**模型，非常划算，其它模型可以不用，因为要么能力不行，要么太贵你用不久。

**以上这两种方案我都在用**

另外还有一些国内厂商出的订阅方案：

- [千问Token Plan](https://platform.qianwenai.com/pricing/token-plan)
- [智谱BigModel](https://open.bigmodel.cn/)
- [火山引擎方舟](https://www.volcengine.com/product/ark)
- [阿里云百炼](https://bailian.console.aliyun.com/)

其它模型要么太贵，要么订阅/购买API非常麻烦，不推荐给新手

#### Harness

推荐优先选择开源Harness:

- [DeepSeek Harness](https://www.deepseek.com/harness/) - DeepSeek官方开源的Harness，一切皆插件，上限较高，你可以把它打造成自己想要的样子。默认集成官方API，如果你买了DeepSeek官方API，可以直接填API Key用，没有的话，也可以通过设置绑定其它Provider，[安装配置教程](/posts/deepseek-harness-setup)。
- [Hermes Agent](https://hermesagent.com/) - 为**长期记忆**特化能力的Harness，不是注重开发。如果你不是为了软件开发或者工程能力，而是注重长期记忆，就用它。

闭源：

- [Codex](https://openai.com/zh-Hans-CN/codex/) - **稍微有门槛**，OpenAI出品，**主打软件开发**，需要有OpenAI账号和API Key, free账号也行，但是不输Key进不去，输了Key可以不用，接自己的模型Provider。 **注意Codex CLI开源，而GUI版不开源**

其它Harness暂时没啥推荐新手的。

#### 进阶版Harness，度过新手期后若喜欢可以尝试

- [Pi Agent](https://omp.sh/) - **开源**，**主打软件开发**，纯终端TUI界面，极客专用，轻量级Harness，只有读、写、编辑、bash四种能力。支持插件，可扩展能力
- [Oh My Pi](https://pi.dev/) - **开源**，简称omp，是Pi Agent的Fork分支，默认集成了MCP，Skills，等20多种工具，但是保留了纯终端TUI的界面。**PS: 我用的就是这个**
- [Codex CLI](https://github.com/openai/codex) - OpenAI开源的**纯命令行**版Codex，**主打软件开发**
