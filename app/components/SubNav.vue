<script setup lang="ts">
import { englishOnly, showNoteOnly, showToolsOnly } from '../logics'

const route = useRoute()

function toggleShowNote() {
  showToolsOnly.value = false
  showNoteOnly.value = !showNoteOnly.value
}

function toggleShowTools() {
  showNoteOnly.value = false
  showToolsOnly.value = !showToolsOnly.value
}
</script>

<template>
  <div class="prose m-auto mb-8 select-none animate-none! op100!">
    <button class="subnav-filter" @click="englishOnly = !englishOnly">
      <div :i="englishOnly ? 'carbon-checkbox-checked' : 'carbon-checkbox'" />
      English Only
    </button>

    <button class="subnav-filter" @click="toggleShowNote">
      <div :i="showNoteOnly ? 'carbon-checkbox-checked' : 'carbon-checkbox'" />
      Show Only Notes/仅展示笔记
    </button>

    <button class="subnav-filter" @click="toggleShowTools">
      <div :i="showToolsOnly ? 'carbon-checkbox-checked' : 'carbon-checkbox'" />
      Show Only Tools/仅展示工具
    </button>

    <div class="subnav-links" mb-0 flex="~ col gap-1 sm:row sm:gap-3 wrap" text-3xl>
      <NuxtLink to="/posts" class="subnav-link !border-none" :class="route.path === `/posts` ? 'is-active' : ''">
        Blogs/博客
      </NuxtLink>
      <NuxtLink to="/projects" class="subnav-link !border-none" :class="route.path === `/projects` ? 'is-active' : ''">
        Tools/工具合集
      </NuxtLink>
      <NuxtLink to="/lpd" class="subnav-link !border-none" :class="route.path === `/lpd` ? 'is-active' : ''">
        <span class="gradient-text">Launchpad</span>
      </NuxtLink>
      <NuxtLink to="/games" class="subnav-link !border-none" :class="route.path === `/games` ? 'is-active' : ''">
        Game History/游戏历程
      </NuxtLink>
      <NuxtLink to="/waifus" class="subnav-link !border-none" :class="route.path === `/waifus` ? 'is-active' : ''">
        Waifus/老婆列表
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
/* gradient text */
.gradient-text {
  background: linear-gradient(120deg, #ef1889, #fd6bfe 55%, #83104f);
  color: transparent;
  background-clip: text;
}

:global(html.dark .gradient-text) {
  background: linear-gradient(120deg, #fd6bfe, #ff3fb4 50%, #fff1fb);
  color: transparent;
  background-clip: text;
}
</style>
