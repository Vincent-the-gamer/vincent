---
title: 使用Paseo实现多Agent协作以及聚合管理
date: 2026-11-29
lang: zh
art: dots
---

## 前言

在多Agent使用场景，如果对每个不同Agent都单独开远程连接方式，那管理起来简直就是一场灾难，所以我打算远程管理下。远程管理现在比较知名的工具是T3 Code, Paseo, Herdr等，我使用Paseo来管理。

Paseo不仅可以实现聚合管理，还可以让你连接的不同Agent之间进行跨会话协作。

## Paseo使用

下载方式：[下载Paseo](https://paseo.sh/) 

Paseo可以管理本地Agent，也可以管理远端Agent，它们的操作方法完全相同。

![1795939467873.png](https://pic.vincentthegamer.dpdns.org/i/2026/11/29/6b0bdcb35f566.png)

## 注册本地Agent

安装Paseo默认启动本地daemon（守护进程），你可以接入本地已有的Agent，内置支持的为下图的几个，DeepSeek Harness需要安装插件。

![1795939481343.png](https://pic.vincentthegamer.dpdns.org/i/2026/11/29/6b0bdcb5520bf.png)

DeepSeek Harness连接可以考虑安装这个插件：

> [!WARNING] 注意
> 本插件会启动一个新的profile: paseo，所以插件不能共用，需要重新用`dsh --profile paseo add <插件名>`来添加。
> 
> 之前web/desktop profile已有插件的配置你可以让Agent帮忙复制过来，连同配置文件一起，总之有问题让Agent修复即可。

![1795940044833.png](https://pic.vincentthegamer.dpdns.org/i/2026/11/29/6b0bdef44238f.png)

## 连接远端Paseo Daemon

> [!CAUTION] 网络安全注意
> 切勿将你的Paseo Daemon暴露至公网，这样任何人可以经由Agent控制你的电脑。请使用局域网或组网方式实现远程访问。

1. 手机可以用Paseo客户端扫码连接，也可以用Tailscale，EasyTier之类的组网方式连接，其中Tailscale在Paseo内置了。
2. 电脑就直接用上述组网方式连接即可。

连接后，你控制的就是远程那台设备的Paseo Daemon，功能与本地完全相同，且插件之类的东西也是安装到远端，可以实现完全控制。