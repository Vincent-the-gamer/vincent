<script setup lang="ts">
interface PageFrontmatter {
  title?: string
  description?: string
  image?: string
}

const DEFAULT_TITLE = '诡锋 Vincent'

const route = useRoute()
const frontmatter = computed<PageFrontmatter>(() => (route.meta.frontmatter as PageFrontmatter | undefined) ?? {})

useSeoMeta({
  title: () => frontmatter.value.title || DEFAULT_TITLE,
  description: () => frontmatter.value.description,
  ogTitle: () => frontmatter.value.title || DEFAULT_TITLE,
  ogDescription: () => frontmatter.value.description,
  ogImage: () => frontmatter.value.image,
  twitterTitle: () => frontmatter.value.title || DEFAULT_TITLE,
  twitterDescription: () => frontmatter.value.description,
  twitterImage: () => frontmatter.value.image,
  twitterCard: () => (frontmatter.value.image ? 'summary_large_image' : undefined),
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="#ef1889" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
