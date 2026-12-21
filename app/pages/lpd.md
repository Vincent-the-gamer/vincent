---
title: Launchpad专区
description: 诡锋的博客
art: dots
lpds:
  - id: 1
    name: Signal
    date: '2025-12-23'
    image: /images/lpd/signal.webp
    link: /lpd-detail/1
    artist: Rezz/Grabbitz
    difficulty: 3.5
    video: https://www.bilibili.com/video/BV14MqCB4EEh
    baiduLink: https://pan.baidu.com/s/1xGtjBUcffx0NiuSCJawYiQ?pwd=0721
    minAbletonLiveVersion: 12.2.6
    googleDriveLink: https://drive.google.com/file/d/1_z1-bs_p-_LqipYnrcv781jD_uAKPo3O/view?usp=drive_link

  - id: 2
    name: The Baddest
    date: '2026-01-18'
    image: /images/lpd/the-baddest.webp
    link: /lpd-detail/2
    artist: K/DA
    difficulty: 7.5
    video: https://www.bilibili.com/video/BV19rrQB6EkW
    minAbletonLiveVersion: 12.2.6
    baiduLink: https://pan.baidu.com/s/1uNhcgdLp5sJ46p22ZseV5g?pwd=0721
    googleDriveLink: https://drive.google.com/file/d/11465F57UIyheZTCy2Ok2DK9H5Y0XKyZ1/view?usp=drive_link
---

<Launchpad :lpds="frontmatter.lpds.reverse()"/>
