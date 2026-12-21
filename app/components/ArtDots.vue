<script setup lang="ts">
// Post-level particle layer.
//
// Uses Vue Bits' "Dot Field" (see ./DotField.vue): a fine grid of dots that
// bulges away from the cursor with a soft glow. Fixed at z-index -1 so the
// global ArtBackground shader shows through its transparent canvas.
//
// The palette flips with the theme: neon pink dots and a magenta cursor glow
// on the dark canvas, deep rose dots and a hot-pink glow on the light canvas
// (DotField resolves the *Light props via useDark).
</script>

<template>
  <div fixed inset-0 pointer-events-none class="print:hidden" style="z-index: -1" aria-hidden="true">
    <DotField
      :dot-radius="1"
      :dot-spacing="9"
      :bulge-strength="67"
      :cursor-radius="500"
      :cursor-force="0.1"
      :glow-radius="160"
      :sparkle="true"
      :wave-amplitude="0"
      bulge-only
      gradient-from="#ff7bd5"
      gradient-to="#fd6bfe"
      glow-color="#ff2fb4"
      gradient-from-light="#b0166f"
      gradient-to-light="#ef1889"
      glow-color-light="#ef4fa8"
    />
  </div>
</template>
