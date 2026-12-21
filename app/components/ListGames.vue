<script setup lang="ts">
import type { GameHistory } from '~/types'
import { scrollIntoView } from '~/logics/scrollIntoView'

defineProps<{ games: GameHistory[] }>()
</script>

<template>
  <div class="max-w-300 mx-auto">
    <div
      v-for="game of games"
      :id="game.id"
      :key="game.id"
      class="game-card border-rd-9px hover:cursor-pointer m-10px p-15px border-1px border-solid border-gray"
    >
      <span class="border-0 m-0 position-relative top-5px left-5px font-size-16px">
        {{ game.date }}
      </span>
      <h3 class="m-0 m-l-5px">
        {{ game.name }}
      </h3>
      <img
        v-if="game.image"
        :src="game.image"
        :width="game.width"
        :height="game.height"
        class="game-image p-20px"
        loading="lazy"
        decoding="async"
        fetchpriority="low"
      />
    </div>
  </div>
  <div>
    <div class="table-of-contents">
      <div class="table-of-contents-anchor">
        <div class="i-ri-menu-2-fill" />
      </div>
      <ul>
        <li v-for="game of games" :key="game.id" class="hover:cursor-pointer" @click="() => scrollIntoView(game.id)">
          {{ game.name }}
        </li>
      </ul>
    </div>
  </div>
</template>
