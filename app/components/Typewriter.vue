<script lang="ts" setup>
import Typed from 'typed.js'

const props = defineProps<{
  strings: string[]
}>()

const typedEl = ref<HTMLElement>()

let typed: any = null

onMounted(() => {
  typed = new Typed(typedEl.value, {
    strings: props.strings,
    typeSpeed: 100,
    backSpeed: 60,
    startDelay: 500,
    backDelay: 500,
    loop: true,
  })
})

onUnmounted(() => {
  if (typed) {
    typed.destroy()
  }
})
</script>

<template>
  <div ref="typedEl" class="typewriter" inline-block />
</template>
