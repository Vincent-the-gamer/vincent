<script setup lang="ts">
const error = useError()

function goTo(path: string) {
  void clearError({ redirect: path })
}
</script>

<template>
  <NuxtLayout>
    <div class="prose m-auto slide-enter-content">
      <h1>{{ error?.statusCode ?? 404 }}</h1>
      <p>这个页面走丢了 🦆</p>
      <p>可能是链接失效了，也可能它还没被写出来。</p>
      <p><a href="/" @click.prevent="goTo('/')">← 回到首页</a></p>
      <p>
        或者去 <a href="/posts" @click.prevent="goTo('/posts')">博客</a>、<a
          href="/projects"
          @click.prevent="goTo('/projects')"
          >项目/工具</a
        >
        逛逛。
      </p>
    </div>
  </NuxtLayout>
</template>
