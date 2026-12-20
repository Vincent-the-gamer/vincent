---
title: macOS 27.3 锁屏时钟样式与开机登录界面壁纸问题解决记录
date: 2026-12-20
lang: zh
art: dots
type: note
---

## 现象

1. 之前设置过时钟样式，重新开机后锁屏界面没有显示所选的时钟样式。
2. 开机后的登录界面没有显示自定义桌面壁纸，而是显示系统默认壁纸。
3. 另一台更新到macOS 27.3的Mac电脑正常

---

## 一、锁屏时钟样式不正确

### 原因

macOS 把登录/锁屏时钟样式保存了两份：

| 配置文件                                            | `ClockFontIdentifier` | `ClockFontWeight` | 说明                               |
| --------------------------------------------------- | --------------------- | ----------------- | ---------------------------------- |
| `~/Library/Preferences/com.apple.loginwindow.plist` | `rail`                | 400               | 当前用户配置，12-19 17:49 写入     |
| `/Library/Preferences/com.apple.loginwindow.plist`  | `stencil`             | 410               | 系统级配置，12-20 12:28 开机后生成 |

锁屏与登录界面读取的是系统级配置。修改时钟外观时，系统需要管理员授权才能更新系统级 plist；但日志显示授权未完成：

```text
2026-12-19 17:49:39.423 E  Wallpaper[3125:fb1b]
[com.apple.wallpaper:authentication]
Failed to authenticate while changing clock font; proceeding without authentication:
NSOSStatusErrorDomain (-60007)
```

`-60007` 表示 `errAuthorizationCanceled`（授权被取消）。结果设置只写入了用户级 plist，系统级仍是默认值 `stencil`，因此锁屏界面没有显示所选的 `rail` 样式。

### 解决步骤

1. 打开“系统设置 → 墙纸 → 时钟外观…”。
2. 重新选择想要的时钟样式（`rail`）。
3. 出现管理员密码或 Touch ID 提示时，必须完整通过验证，不要取消或跳过。
4. 检查两个配置文件是否一致：

```bash
defaults read com.apple.loginwindow ClockFontIdentifier
defaults read /Library/Preferences/com.apple.loginwindow ClockFontIdentifier
```

两边都应输出同一个值，例如 `rail`。

如果图形界面反复写入失败，可用终端同步系统级配置后重启：

```bash
sudo defaults write /Library/Preferences/com.apple.loginwindow ClockFontIdentifier -string rail
sudo defaults write /Library/Preferences/com.apple.loginwindow ClockFontWeight -int 400
```

---

## 二、开机/登录界面不显示自定义壁纸

### 原因

桌面壁纸配置本身是正确的，登录用户会话中的 `WallpaperAgent` 和 `WallpaperImageExtension` 可以正常加载它，所以进入桌面后壁纸显示正常。

但开机登录界面不直接读取这个原图，而是由 `SecurityAgent` 读取系统导出的登录壁纸副本：

```text
/var/db/Wallpapers/<用户UUID>/Wallpaper.png
```

开机日志显示 `SecurityAgent` 依次尝试了 Data、Preboot、macOS 三个卷上的对应文件，全部不存在：

```text
2026-12-20 12:28:11.210 Df SecurityAgent[360:1321] [com.apple.wallpaper:access]
Attempting to load wallpaper image for user with UUID <用户UUID>
from /var/db/Wallpapers/<用户UUID>/Wallpaper.png

IIOImageSource:557: *** ERROR: can't open
'/var/db/Wallpapers/<用户UUID>/Wallpaper.png' (fileExists == false)

Attempting to load wallpaper image ... from
/System/Volumes/Preboot/<Preboot卷UUID>/var/db/Wallpapers/74DE.../Wallpaper.png
(fileExists == false)

Attempting to load wallpaper image ... from
/System/Volumes/macOS/var/db/Wallpapers/74DE.../Wallpaper.png
(fileExists == false)

Attempting to load default wallpaper image from
/System/Library/CoreServices/DefaultDesktop.heic
```

所以登录界面回退显示系统默认壁纸。

登录后，WallpaperAgent 读取导出元数据并认为内容仍然正确：

```text
Successfully read existing exported wallpaper
'<ChoiceDescriptor provider=com.apple.wallpaper.choice.image, configuration=D405878F>'

No update to exported wallpaper - current exported content is still correct
```

因此它不会主动补写缺失的 `Wallpaper.png`，导致问题持续。

补充：当前壁纸文件权限为 `-rw-------`（0600），而同目录其他图片为 `0644`。日志中直接失败原因是导出文件不存在，不是权限错误；但建议顺手改为 `0644`，避免预登录阶段其他辅助进程无权读取原图。

### 解决步骤

1. 修正源文件权限：

```bash
chmod 644 "壁纸路径"
```

2. 在“系统设置 → 墙纸”中先切换到另一张壁纸，等待几秒，再切回“原来的壁纸”，强制 WallpaperAgent 重新导出登录界面壁纸。

3. 确认导出文件已生成：

```bash
sudo ls -l "/var/db/Wallpapers/<用户UUID>/Wallpaper.png"
```

4. 重启系统，或注销到登录界面验证。登录界面应显示你的自定义壁纸，而不是系统默认壁纸。

---

## 三、与另一台正常 Mac 的对比项

另一台 Mac 正常，并不表示 macOS 版本不同，而是以下两份状态不同：

1. 系统级时钟字体配置与用户选择一致：

```bash
defaults read /Library/Preferences/com.apple.loginwindow ClockFontIdentifier
```

2. 对应用户的登录界面导出壁纸文件存在：

```bash
sudo ls -l "/var/db/Wallpapers/$(dscl . -read /Users/$USER GeneratedUID | awk '{print $2}')/Wallpaper.png"
```
