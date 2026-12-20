<script setup lang="ts">
import APlayerLib from 'aplayer'
import 'aplayer/dist/APlayer.min.css'

const container = ref<HTMLDivElement | null>(null)
let player: APlayerLib | null = null

watch(
  container,
  (el) => {
    if (!el || player) return
    player = new APlayerLib({
      container: el,
      fixed: true,
      audio: [
        {
          name: 'Still Kids(feat. Yosie)',
          artist: 'Virtual Riot,Yosie',
          url: '/music/still-kids.mp3',
          cover: '/music/cover/still-kids-cover.jpg',
        },
        {
          name: 'THE BADDEST',
          artist: 'KDA,田小娟,曺薇娟',
          url: '/music/the-baddest.mp3',
          cover: '/music/cover/the-baddest-cover.jpeg',
        },
      ],
    })
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  player?.destroy()
  player = null
})
</script>

<template>
  <div ref="container" />
</template>
