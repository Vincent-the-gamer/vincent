---
title: 如何屏蔽企业微信「大圆」智能助理（macOS）
date: 2026-12-18
lang: zh
art: dots
---

# 背景

企业微信从 5.0.9 开始内置了 AI 助理「大圆」，macOS 端会在后台运行 `WeComAgentAssistant.app`，并持续写入 `~/.wecom-dayuan`（调查时约 64MB），里面有 `config.json`、`memory`、`sessions`、`skills`、`mcp` 等数据。

如果想彻底停用这个助手，客户端界面里并没有「关闭大圆」的开关；它的灰度由服务端 `getDaYuanGrayStatus` 控制。更麻烦的是，企业微信更新通过 Sparkle 整体替换 `/Applications/企业微信.app`，更新后内置的助手会被重新带回。

这篇记录一下 macOS 下的屏蔽思路、脚本和恢复方法，方便企业微信升级后快速处理。

# 为什么只删一处不够

大圆助手可能出现在三个位置：

1. App Group 已下载版本：`~/Library/Group Containers/88L2Q4487U.WeComAgent/AgentVersions/<version>/WeComAgentAssistant.app`
2. 主程序内置副本：`/Applications/企业微信.app/Contents/MacOS/WeComAgentAssistant.app`
3. 沙箱 staging 回退目录：`~/Library/Containers/com.tencent.WeWorkMac/Data/Library/Application Support/WeComAgentStaging/AgentVersions/<version>/WeComAgentAssistant.app`

只移走第一处不够：企业微信会回退到内置副本；内置副本也没了以后，还会重新下载到 staging 路径并拉起助手。因此脚本会同时清空两个 `AgentVersions` 目录并用 `uchg` 锁住，再删除主程序里的内置助手。

另外，调查时 `~/.wecom-dayuan` 的写入进程是 `wecom-agent`，它会持有 `state/.writer.lock`。屏蔽完成后，这个数据目录不再生成即可；如果它还存在，脚本会递归加 `uchg`，不存在则跳过，不会主动创建。

# 操作步骤

1. 完全退出企业微信（`Cmd+Q`）。
2. 给终端开启「完全磁盘访问权限」：系统设置 → 隐私与安全性 → 完全磁盘访问权限。
3. 在终端运行下面的脚本。
4. 重新打开企业微信。

脚本会做这些事：

- 企业微信仍在运行时直接报错退出，不会强行操作。
- 结束残留的 `WeComAgentAssistant` 进程。
- 删除主程序内置的 `WeComAgentAssistant.app`。
- 清空并锁住 App Group 与 staging 的两个 `AgentVersions` 目录。
- 如果 `~/.wecom-dayuan` 存在，则递归加 `uchg`。
- 最后检查没有助手进程残留。

```bash
#!/bin/bash
# 屏蔽企业微信“大圆/智能助理”助手（WeComAgentAssistant）
# 用法：先完全退出企业微信（Cmd+Q），然后在终端运行：
#   bash ~/Downloads/wecom-block-dayuan.sh
# 运行环境需要“完全磁盘访问权限”（系统设置 -> 隐私与安全性 -> 完全磁盘访问权限）。

set -u

APP="/Applications/企业微信.app"
BUNDLE="$APP/Contents/MacOS/WeComAgentAssistant.app"
GROUP="$HOME/Library/Group Containers/88L2Q4487U.WeComAgent"
GROUP_VERSIONS="$GROUP/AgentVersions"
STAGING="$HOME/Library/Containers/com.tencent.WeWorkMac/Data/Library/Application Support/WeComAgentStaging"
STAGING_VERSIONS="$STAGING/AgentVersions"
DATA="$HOME/.wecom-dayuan"

fail() {
  echo "错误: $*" >&2
  exit 1
}

[ -d "$APP" ] || fail "找不到企业微信: $APP"
ls "$GROUP" >/dev/null 2>&1 || fail "无法访问 $GROUP。请给当前终端开启“完全磁盘访问权限”后重试。"

if pgrep -f '/Applications/企业微信.app/Contents/MacOS/企业微信' >/dev/null 2>&1; then
  fail "企业微信正在运行，请先完全退出企业微信（Cmd+Q）再运行。"
fi

# 结束残留助手进程
pkill -f 'WeComAgentAssistant.app/Contents/MacOS' 2>/dev/null || true
sleep 1

# 删除主程序内置助手（WeCom 更新会把它带回来）
if [ -d "$BUNDLE" ]; then
  rm -rf "$BUNDLE" || fail "无法删除内置助手: $BUNDLE"
  echo "已删除内置助手: $BUNDLE"
else
  echo "内置助手不存在，跳过"
fi

lock_versions() {
  dir="$1"
  mkdir -p "$dir" 2>/dev/null || fail "无法创建目录: $dir"
  chflags -R nouchg "$dir" 2>/dev/null || true
  find "$dir" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true
  if [ -n "$(ls -A "$dir" 2>/dev/null)" ]; then
    fail "目录未能清空: $dir"
  fi
  chflags uchg "$dir" || fail "无法锁定目录: $dir"
  echo "已清空并锁住: $dir"
}

lock_versions "$GROUP_VERSIONS"
lock_versions "$STAGING_VERSIONS"

# 数据目录存在才加锁，不主动创建空目录
if [ -d "$DATA" ]; then
  chflags -R uchg "$DATA" || fail "无法锁住数据目录: $DATA"
  echo "已锁住数据目录: $DATA"
else
  echo "数据目录不存在，跳过: $DATA"
fi

if pgrep -f '[W]eComAgentAssistant|[w]ecom-agent' >/dev/null 2>&1; then
  fail "仍有助手进程在运行: $(pgrep -lf '[W]eComAgentAssistant|[w]ecom-agent')"
fi

echo "完成。现在可以重新打开企业微信。"
```

# 验证结果

运行完成后可以检查：

```bash
# 应不存在
ls "/Applications/企业微信.app/Contents/MacOS/WeComAgentAssistant.app"

# 应无输出
pgrep -fl '[W]eComAgentAssistant|[w]ecom-agent'

# 两个目录应为空，并带有 uchg 锁定标记
ls -ldO "$HOME/Library/Group Containers/88L2Q4487U.WeComAgent/AgentVersions" \
         "$HOME/Library/Containers/com.tencent.WeWorkMac/Data/Library/Application Support/WeComAgentStaging/AgentVersions"
```

如果 `~/.wecom-dayuan` 还存在，也可以手动锁住：

```bash
mkdir -p ~/.wecom-dayuan
chflags -R uchg ~/.wecom-dayuan
```

# 恢复与风险

- 屏蔽后「问大圆 / 智能助理 / 在电脑工作」等功能不可用。
- 修改了企业微信应用包内容，`codesign --verify /Applications/企业微信.app` 会报 `a sealed resource is missing or invalid`。这是移除内置文件的副作用，通常不影响主程序启动，但可能影响后续自动更新或修复。
- 调查阶段备份的助手副本和旧版本已经按要求删除，无法通过备份还原。如需恢复大圆或修复应用，直接从企业微信官网重新下载安装即可。
- 企业微信更新或修复后会重新带回内置助手，需要再次运行脚本。
- 如果之后想恢复旧数据目录的可写状态，可以先解除锁定：

```bash
chflags -R nouchg ~/.wecom-dayuan 2>/dev/null || true
chflags nouchg "$HOME/Library/Group Containers/88L2Q4487U.WeComAgent/AgentVersions" 2>/dev/null || true
chflags nouchg "$HOME/Library/Containers/com.tencent.WeWorkMac/Data/Library/Application Support/WeComAgentStaging/AgentVersions" 2>/dev/null || true
```

# 小结

屏蔽大圆的关键不是删一个目录，而是同时处理内置副本、App Group 下载目录和 staging 回退目录，并在升级后重新执行。脚本把这几步串起来，运行前记得退出企业微信并给终端开启完全磁盘访问权限。
