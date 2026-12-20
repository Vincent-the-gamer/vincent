---
title: 国服Apple智能，如何检查是否已下载本地端侧模型(macOS)？
date: 2026-12-15
lang: zh
art: dots
---

## 前言

B站有人拿到iOS 27.3 Beta的系统镜像包，通过逆向分析发现，国行Apple智能的模型是特调模型，会将用户本地的隐私通过大模型悄悄上报出去。

**本人极度讨厌这样的行为**，并且合理推断macOS也是这样的，遂让大肥鱼检查了我的系统。

![5dcbecb7113b1](https://pic.vincentthegamer.dpdns.org/i/3KlZi3b1-mo-z-W4.png)

## 适用范围

适用于 macOS 上由系统资产服务管理的 Apple 智能端侧生成模型。以 macOS 27 的目录结构为准，其他 macOS 版本的路径或命名可能不同，检查思路相同。

核心原则：

- Apple 智能的运行时框架随系统提供，模型权重由系统按需下载和管理。
- 关闭功能只会停止使用并清理功能本身的运行时占用，已下载的模型、按地区下发的内容护栏模型以及视觉搜索产生的本地缓存不保证会被自动删除。
- 是否占用空间，以模型资产目录和实际文件为准，不以系统版本或功能开关单独判断。
- 检查过程只读；Apple 没有公开提供定向删除模型的入口，清理以系统回收、系统更新或联系 Apple 支持为主，不手动删除系统资产。

## 一、检查操作步骤

- 你的系统至少是macOS 27.3，国服才会有Apple智能

### 步骤 1：确认系统和功能状态

1. 打开“系统设置 → 通用 → 关于本机”，记录 macOS 版本。
2. 打开“系统设置 → Apple 智能与 Siri”。
   - 显示“打开 Apple 智能”等启用入口：Apple 智能未开启。
   - 显示开关或其他已启用状态：Apple 智能已开启。
3. Siri 是独立开关，不能用它单独判断 Apple 智能状态。如需查看 Siri 状态，可在终端运行：

```bash
defaults read com.apple.assistant.support 2>/dev/null | grep 'Assistant Enabled'
```

`Assistant Enabled = 0` 表示 Siri 关闭，`1` 表示 Siri 开启；该值只反映 Siri。

### 步骤 2：检查模型资产目录

在“终端”中运行：

```bash
du -sh /System/Library/AssetsV2/com_apple_MobileAsset_UAF_FM_* 2>/dev/null
```

重点看以下目录：

- `com_apple_MobileAsset_UAF_FM_GenerativeModels`：端侧生成模型
- `com_apple_MobileAsset_UAF_FM_Visual`：视觉相关模型
- `com_apple_MobileAsset_UAF_FM_Overrides`：模型覆盖配置

判定方式：

- 命令无输出，或目录占用为 `0`：模型未下载。
- 目录只有 `4K` 左右且没有文件：通常只是空目录，不含模型权重。
- 占用达到数百 MB 至数 GB：已下载模型或相关资产。

补充：按地区下发的内容护栏校验模型可能不在上述 `UAF_FM_*` 目录中，关闭功能后也可能继续保留。可用下面的只读命令查看 `AssetsV2` 下占用最大的资产目录，并查找视觉搜索照片缓存目录：

```bash
du -sh /System/Library/AssetsV2/* 2>/dev/null | sort -h | tail -20
find /System/Library/AssetsV2 "$HOME/Library" /private/var -maxdepth 5 \
  -iname '*VisualIntelligenceCamera*' -print 2>/dev/null
```

说明：

- 这两条命令只读取目录信息，不删除任何文件；扫描 `/private/var` 可能较慢。
- 找到的目录先确认归属，不要直接把不认识的资产当成 Apple 智能模型删除。
- 系统资产目录里的内容按第二部分处理。

继续确认目录里是否有实际文件：

```bash
find /System/Library/AssetsV2/com_apple_MobileAsset_UAF_FM_GenerativeModels \
  -maxdepth 6 -type f -print 2>/dev/null
```

没有输出表示目录内没有文件。

### 步骤 3：排查其他位置的大模型文件

运行以下只读命令，检查常见目录中大于 100 MB 的模型或词表文件：

```bash
find /System/Library/AssetsV2 /Library/Application\ Support "$HOME/Library" /private/var/db \
  -type f -size +100M \
  \( -name '*.bin' -o -name '*.safetensors' -o -name '*.gguf' \
     -o -name '*.mlmodelc' -o -name '*.mlpackage' -o -name '*.model' \
     -o -iname '*weights*' -o -iname '*tokenizer*' \) \
  -print 2>/dev/null
```

说明：

- 命令只读取文件信息，不修改或删除文件。
- 扫描 `~/Library` 可能需要一些时间。
- 没有输出表示在上述目录和常见模型文件格式中未发现大模型文件。
- 如果找到文件，用 `ls -lh <文件路径>` 查看大小和修改时间，再判断是否与 Apple 智能有关。

### 步骤 4：综合判断

| 功能状态 | 资产目录     | 大模型文件 | 判断                                                                                   |
| -------- | ------------ | ---------- | -------------------------------------------------------------------------------------- |
| 未开启   | 0 或空目录   | 未发现     | 模型未下载，无需清理                                                                   |
| 未开启   | 仍有大量文件 | 存在       | 有残留或缓存模型，按第二部分处理                                                       |
| 已开启   | 有大量文件   | 存在       | 已下载模型，按第二部分处理                                                             |
| 已开启   | 仍为空       | 未发现     | 可能尚未下载完成、当前不可用或路径随版本变化，先检查功能和网络状态，不要直接认定已清理 |

注意：`GenerativeModels.framework`、`ModelCatalog.framework`、`modelcatalogd`、`generativeexperiencesd` 等是系统运行时或服务，不是模型权重；不要把它们的大小当作模型占用。

## 二、不小心开启后的处理办法

### 1. 立即关闭功能

1. 打开“系统设置 → Apple 智能与 Siri”。
2. 关闭或退出 Apple 智能。
3. 如果不需要 Siri，一并关闭 Siri。
4. 保持 Apple 智能关闭，避免再次触发模型下载和使用。

不同 macOS 版本、语言和地区的按钮文字可能不同，以页面上的 Apple 智能开关或关闭入口为准。

### 2. 关闭后复查（关闭 ≠ 立即删除）

**注意：手动关闭 Apple 智能不等于删除模型。** 有用户实测，关闭后系统只会清理 Apple 智能本身的运行时占用；按地区下发的内容护栏校验模型不会自动清除，每次使用视觉搜索时拍摄的照片也会在本地 `VisualIntelligenceCamera` 目录中留存一份，使用次数越多占用越大，这部分空间会被归类为“系统数据”。

该实测来自 iOS 端。macOS 使用同一套系统资产机制，但目录结构和回收策略可能不同，下面以 Mac 上的实际复查结果为准。

先等待一段时间，必要时重启 Mac，再运行：

```bash
du -sh /System/Library/AssetsV2/com_apple_MobileAsset_UAF_FM_* 2>/dev/null
```

同时复查文件：

```bash
find /System/Library/AssetsV2/com_apple_MobileAsset_UAF_FM_GenerativeModels \
  -maxdepth 6 -type f -print 2>/dev/null
```

可以认为已回收的参考标志：

- 资产目录为 `0`、不存在，或只剩空的 `4K` 目录。
- `find` 没有输出，或没有大于 100 MB 的模型文件。
- “Apple 智能与 Siri”保持关闭状态。

如果关闭后目录仍有文件，尤其是内容护栏模型或 `VisualIntelligenceCamera` 缓存仍在，属于已知的“关闭不自动删除”现象，不代表前面的检查有误，按下一节处理。

### 3. 关闭后模型仍占空间：Mac 上有没有安全删除方案？

先说结论：截至本文写作时，Apple 没有公开提供只删除 Apple 智能模型的按钮或受支持的命令行工具。模型和护栏模型属于系统管理的资产，官方渠道没有一键定向删除方案，只能等待系统回收、安装系统更新或联系 Apple 支持，而不是定向删除某几个模型文件。

按推荐顺序处理：

1. **保持 Apple 智能关闭。** 即使资产暂时没有删除，功能也不会继续使用；系统会在后续存储压力或维护时决定是否回收。
2. **安装后续 macOS 更新。** Apple 官方说明，软件更新期间会下载新模型并移除旧模型；更新过程可能临时使用更多空间。
3. **联系 Apple 支持。** 如果空间紧张且模型长期未回收，向 Apple 支持说明需要清理 Apple 智能端侧模型资产，由官方渠道确认可执行的步骤。
4. **视觉搜索照片单独确认。** 如果用只读命令确认 `VisualIntelligenceCamera` 位于用户目录（例如 `~/Library`）且里面是视觉搜索拍摄的照片缓存，可以在确认内容后自行清理；如果它位于系统资产目录或系统保护目录，不要硬删，只能等待系统回收或后续系统更新。

> [!CAUTION] 危险操作
> 没有实践过，如果您确实想删除，可以尝试关闭SIP后让AI Agent试试，但是我也不知道会有什么后果，**请勿轻易尝试！！**

**不推荐的“定向删除”：** 网上常见做法是在恢复模式关闭 SIP，然后用 `sudo rm -rf` 删除 `com_apple_MobileAsset_UAF_FM_*` 等资产。这样做可能腾出空间，但不是安全方案：关闭 SIP 会降低系统安全性；系统资产数据库仍认为资产存在，可能导致状态异常或重新下载；误删 `/System/Library/AssetsV2` 下其他资产会影响语音、词典、字体、Siri 等功能；后续系统更新也可能恢复部分资产。因此本文不提供、也不推荐这套操作。网上还有“改系统时间触发清理”的说法，在 Mac 上会干扰证书校验、Time Machine、系统日志等时间相关功能，同样不推荐。

如果怀疑模型仍在下载：

- 不要通过强制结束系统进程或删除临时文件来中断。
- 关闭 Apple 智能后，系统会管理后续下载和已下载资产；是否立即停止下载、是否立即删除部分文件，由系统决定。

### 4. 不要做的事

- 不要以为关闭 Apple 智能就一定会删除模型资产；以目录复查为准。
- 不要运行 `sudo rm -rf /System/Library/AssetsV2/...`。
- 不要删除整个 `/System/Library/AssetsV2` 目录，其中还有语音、词典、字体、Siri 等其他系统资产。
- 不要为了删除模型关闭 SIP（系统完整性保护）。
- 不要使用第三方“清理工具”删除系统资产；系统可能重新下载，或导致资产状态异常。

## 三、存储占用参考

Apple 官方说明：Mac 上的 Apple 智能最多可能占用约 8 GB 或 14 GB 存储空间，具体取决于机型和硬件配置；更新期间新模型下载、旧模型移除时，占用可能暂时超过该范围。

以上为功能完整启用后的上限参考，不代表未启用或未下载时也会占用这部分空间。关闭 Apple 智能后，已下载的模型、内容护栏模型和视觉搜索缓存不保证自动释放，仍可能计入“系统数据”。

## 四、快速检查清单

- 在“系统设置 → Apple 智能与 Siri”确认 Apple 智能是否开启
- 运行 `du -sh /System/Library/AssetsV2/com_apple_MobileAsset_UAF_FM_* 2>/dev/null`
- 检查 `com_apple_MobileAsset_UAF_FM_GenerativeModels` 内是否有文件
- 如需进一步确认，排查大于 100 MB 的模型文件
- 误开启后先关闭 Apple 智能，但关闭不等于自动删除，仍需复查资产目录、护栏模型和 `VisualIntelligenceCamera` 缓存
- 没有官方定向删除模型的入口；空间紧张时优先系统更新，必要时联系 Apple 支持
- 不手删系统资产，不关闭 SIP

## 参考

- Apple 支持：Get started with the next generation of Apple Intelligence  
  https://support.apple.com/en-us/121115
- Apple 支持：Apple Intelligence and privacy on Mac  
  https://support.apple.com/guide/mac-help/apple-intelligence-and-privacy-mchlfc0d4779/mac
