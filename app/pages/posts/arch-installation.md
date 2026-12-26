---
title: Arch Linux安装流程记录(现代版)
date: 2026-12-26
lang: zh
art: dots
---

> [!NOTE]
> 原本的手动安装流程我直接删了，太蠢了，都什么年代了（

## 前言

没有办法，AI大人实在太强大了。

## 全自动化安装Arch Linux

你先下载Arch Linux官方镜像，使用Rufus/Balena Etcher等工具写入安装U盘，插入目标机器，从U盘启动进入Live CD

archiso(Live CD)自带openssh，你先联网：

### 联网

网线直连就不用配置，可以跳过这一小节，若使用Wi-fi，请使用`iwctl`连接网络，不会用建议上网查或问AI。

连上网络后，检查本机局域网IP：

```bash
ip -br a
```

记下你的局域网IP。

### 设置root密码

Live 环境默认密码为空，SSH 密码登录需要设一个才能连接

```bash
passwd
```

### 配置openssh允许root登录

编辑`/etc/ssh/sshd_config`，确保

```
PermitRootLogin yes
```

也可以直接用公钥，把客户端公钥追加到 ~/.ssh/authorized_keys，这样不用改配置也能连。

### 启动SSH服务

```bash
# 启动sshd
systemctl start sshd

# 查看状态
systemctl status sshd 
```

至此，**你需要手动配置的部分就结束了**。

### 让你的AI Agent帮你装系统

直接给Agent说一句话：（将IP，用户名，密码替换成你Arch Linux安装设备的真实内容）

```
帮我ssh到<IP地址>，用户名: xxx，密码: yyy，这是一个Arch Linux的Live CD环境，帮我在这台设备安装下Arch Linux。
```

以上为最简提示词，如果你需要定制一些东西，如磁盘格式等，可以在提示词追加描述。如：我要用btrfs作为磁盘格式，如何分区，我想要KDE作为GUI，帮我预装oh-my-pi agent, zsh, oh-my-zsh......

最后，等你的Agent告诉你系统安装好了，你就可以重启机器进入Arch Linux了

## 后续配置

建议你在Live CD安装系统时，让你的Agent帮你在系统中安装一个AI Agent，如果可以的话，直接把模型API Key都配置好，这样，你甚至可以在系统安装好后直接自动化配置电脑。

你进入新安装的系统后，若有Agent，直接启动，告诉它配置archlinuxcn，安装yay等，然后有啥需求跟它说就完事了，完全自动化（笑