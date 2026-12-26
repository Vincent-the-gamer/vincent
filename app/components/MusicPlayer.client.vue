<script setup lang="ts">
const TRACK = {
  src: '/audio/meguro-masayoshi-ramu-game.mp3',
  title: '♂と♀のラムゲーム',
  artist: '目黒将司',
}

const audioRef = ref<HTMLAudioElement | null>(null)
const playing = ref(false)
const muted = ref(false)
// Always starts tucked away on the left edge; every load defaults to off & collapsed.
const collapsed = ref(true)
const currentTime = ref(0)
const duration = ref(0)
const loadError = ref(false)

const progress = computed(() => {
  if (!duration.value) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

async function togglePlay() {
  const audio = audioRef.value
  if (!audio) return
  try {
    if (audio.paused) await audio.play()
    else audio.pause()
  } catch {
    loadError.value = true
  }
}

function onTimeUpdate() {
  const audio = audioRef.value
  if (audio) currentTime.value = audio.currentTime
}

function onLoadedMetadata() {
  const audio = audioRef.value
  if (!audio) return
  duration.value = Number.isFinite(audio.duration) ? audio.duration : 0
  loadError.value = false
}

function onSeek(event: Event) {
  const audio = audioRef.value
  const input = event.target as HTMLInputElement
  if (!audio) return
  const next = Number(input.value)
  if (Number.isFinite(next)) {
    audio.currentTime = next
    currentTime.value = next
  }
}

function toggleMute() {
  const audio = audioRef.value
  if (!audio) return
  audio.muted = !audio.muted
  muted.value = audio.muted
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
}

function onAudioError() {
  loadError.value = true
  playing.value = false
}

function syncMediaSession() {
  if (!('mediaSession' in navigator)) return
  navigator.mediaSession.metadata = new MediaMetadata({
    title: TRACK.title,
    artist: TRACK.artist,
    album: 'Catherine',
  })
  navigator.mediaSession.setActionHandler('play', () => void togglePlay())
  navigator.mediaSession.setActionHandler('pause', () => void togglePlay())
}

onMounted(() => {
  const audio = audioRef.value
  if (audio) {
    audio.volume = 0.7
    // Never autoplay on page entry; the audio only starts from the play button.
    audio.autoplay = false
    audio.pause()
  }
  playing.value = false
  syncMediaSession()
})
</script>

<template>
  <aside
    class="music-player"
    :class="{ 'is-playing': playing, 'has-error': loadError, 'is-collapsed': collapsed }"
    :inert="collapsed || undefined"
    :aria-hidden="collapsed"
    aria-label="音乐播放器"
    data-tilt
  >
    <audio
      ref="audioRef"
      :src="TRACK.src"
      preload="metadata"
      loop
      @play="playing = true"
      @pause="playing = false"
      @ended="playing = false"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      @durationchange="onLoadedMetadata"
      @error="onAudioError"
    />

    <button
      class="mp-toggle"
      type="button"
      :aria-label="playing ? '暂停音乐' : '播放音乐'"
      :aria-pressed="playing"
      :title="loadError ? '音频加载失败' : playing ? '暂停' : '播放'"
      @click="togglePlay"
    >
      <span v-if="!playing" class="i-carbon-play-filled-alt" aria-hidden="true" />
      <span v-else class="i-carbon-pause-filled" aria-hidden="true" />
    </button>

    <div class="mp-disc" aria-hidden="true">
      <div class="mp-disc__ring" />
      <span class="mp-disc__heart">♥</span>
    </div>

    <div class="mp-info">
      <div class="mp-kicker">
        <span class="mp-kicker__dot" aria-hidden="true" />
        {{ loadError ? 'AUDIO ERROR' : playing ? 'NOW PLAYING' : 'READY' }}
      </div>
      <div class="mp-title" :title="`${TRACK.artist} - ${TRACK.title}`">{{ TRACK.title }}</div>
      <div class="mp-artist">{{ TRACK.artist }}</div>
      <div class="mp-progress-row">
        <input
          class="mp-range"
          type="range"
          min="0"
          :max="duration || 1"
          step="0.1"
          :value="currentTime"
          :style="{ '--progress': `${progress}%` }"
          aria-label="播放进度"
          @input="onSeek"
        />
        <span class="mp-time">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
      </div>
    </div>

    <div class="mp-actions">
      <button
        class="mp-mute"
        type="button"
        :aria-label="muted ? '取消静音' : '静音'"
        :title="muted ? '取消静音' : '静音'"
        @click="toggleMute"
      >
        <span :class="muted ? 'i-carbon-volume-mute' : 'i-carbon-volume-up'" aria-hidden="true" />
      </button>
      <button
        class="mp-mute mp-collapse"
        type="button"
        aria-label="收起播放器"
        title="收到左边"
        @click="toggleCollapsed"
      >
        <span class="i-carbon-chevron-left" aria-hidden="true" />
      </button>
    </div>
  </aside>

  <button
    v-show="collapsed"
    class="mp-reopen"
    :class="{ 'is-playing': playing }"
    type="button"
    aria-label="展开播放器"
    title="展开播放器"
    @click="toggleCollapsed"
  >
    <span class="mp-reopen__heart" aria-hidden="true">♥</span>
    <span class="mp-reopen__label">MUSIC</span>
  </button>
</template>

<style scoped>
.music-player {
  --mp-bg: var(--c-surface-solid, #fff7fd);
  --mp-border: var(--c-ink, #17020f);
  --mp-shadow: var(--c-accent-shadow, #ef1889);
  --rx: 0deg;
  --ry: 0deg;
  position: fixed;
  left: 1.25rem;
  bottom: 1.25rem;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: min(22rem, calc(100vw - 2.5rem));
  padding: 0.65rem 0.75rem 0.65rem 0.7rem;
  border: 2px solid var(--mp-border);
  border-radius: 16px;
  background: var(--mp-bg);
  color: var(--c-ink, #17020f);
  box-shadow: 5px 5px 0 var(--mp-shadow);
  transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition:
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s ease,
    background-color 0.25s ease;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.music-player:hover {
  box-shadow: 8px 8px 0 var(--mp-shadow);
}

.music-player.is-collapsed {
  opacity: 0;
  pointer-events: none;
  transform: translateX(calc(-100% - 2rem));
}

html.dark .music-player {
  --mp-bg: rgb(24 4 20 / 0.92);
  --mp-border: var(--c-accent, #ff3fb4);
  --mp-shadow: #000;
  color: var(--c-ink, #fff2fb);
}

.mp-toggle {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.6rem;
  height: 2.6rem;
  border: 2px solid var(--c-ink, #17020f);
  border-radius: 50%;
  background: var(--c-accent, #ef1889);
  color: #fff;
  font-size: 1.25rem;
  cursor: pointer;
  box-shadow: 2px 2px 0 var(--c-ink, #17020f);
  transition:
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

html.dark .mp-toggle {
  border-color: var(--c-accent, #ff3fb4);
  box-shadow: 2px 2px 0 #000;
}

.mp-toggle:hover {
  transform: translateY(-2px) scale(1.05);
  background: var(--c-accent-2, #fd6bfe);
}

.mp-toggle:active {
  transform: translateY(1px) scale(0.96);
  box-shadow: none;
}

.mp-toggle:focus-visible,
.mp-mute:focus-visible {
  outline: 2px solid var(--c-accent, #ef1889);
  outline-offset: 2px;
}

.mp-disc {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 50%;
  background: #12020d;
  border: 2px solid var(--c-ink, #17020f);
  box-shadow: inset 0 0 0 3px #2b0a21;
  overflow: hidden;
}

html.dark .mp-disc {
  border-color: var(--c-accent, #ff3fb4);
}

.mp-disc__ring {
  position: absolute;
  inset: 5px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    transparent 0 18%,
    rgb(255 107 254 / 0.65) 18% 26%,
    transparent 26% 55%,
    rgb(239 24 137 / 0.75) 55% 66%,
    transparent 66% 100%
  );
  animation: mp-spin 3.2s linear infinite;
  animation-play-state: paused;
}

.is-playing .mp-disc__ring {
  animation-play-state: running;
}

.mp-disc__heart {
  position: relative;
  z-index: 1;
  color: var(--c-accent-2, #fd6bfe);
  font-size: 0.95rem;
  line-height: 1;
  filter: drop-shadow(0 0 5px rgb(253 107 254 / 0.9));
}

.is-playing .mp-disc__heart {
  animation: mp-heartbeat 1.15s ease-in-out infinite;
}

.mp-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
}

.mp-kicker {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-family: 'Bangers', Impact, sans-serif;
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  line-height: 1;
  color: var(--c-accent, #ef1889);
}

.mp-kicker__dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
  opacity: 0.55;
}

.is-playing .mp-kicker__dot {
  opacity: 1;
  animation: mp-blink 1.1s steps(2, end) infinite;
}

.mp-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 800;
  font-size: 0.82rem;
  line-height: 1.25;
}

.mp-artist {
  font-size: 0.68rem;
  line-height: 1.2;
  opacity: 0.62;
}

.mp-progress-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.12rem;
}

.mp-range {
  --progress: 0%;
  flex: 1;
  min-width: 0;
  height: 0.55rem;
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  border: 1.5px solid var(--c-ink, #17020f);
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--c-accent, #ef1889) 0 var(--progress),
    color-mix(in srgb, var(--c-ink, #17020f) 12%, transparent) var(--progress) 100%
  );
  cursor: pointer;
  outline: none;
}

html.dark .mp-range {
  border-color: var(--c-accent, #ff3fb4);
  background: linear-gradient(
    to right,
    var(--c-accent, #ff3fb4) 0 var(--progress),
    rgb(255 255 255 / 0.14) var(--progress) 100%
  );
}

.mp-range::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 0.72rem;
  height: 0.72rem;
  border: 1.5px solid var(--c-ink, #17020f);
  border-radius: 50%;
  background: #fff;
  box-shadow: 1px 1px 0 var(--c-ink, #17020f);
}

html.dark .mp-range::-webkit-slider-thumb {
  border-color: var(--c-accent, #ff3fb4);
  background: #ffe9fa;
  box-shadow: 1px 1px 0 #000;
}

.mp-range::-moz-range-thumb {
  width: 0.72rem;
  height: 0.72rem;
  border: 1.5px solid var(--c-ink, #17020f);
  border-radius: 50%;
  background: #fff;
}

.mp-range:focus-visible {
  outline: 2px solid var(--c-accent, #ef1889);
  outline-offset: 2px;
}

.mp-time {
  flex: none;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 0.58rem;
  line-height: 1;
  opacity: 0.62;
  white-space: nowrap;
}

.mp-actions {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.1rem;
}

.mp-mute {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.55rem;
  height: 1.35rem;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font-size: 0.95rem;
  cursor: pointer;
  opacity: 0.65;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    color 0.2s ease,
    background-color 0.2s ease;
}

.mp-mute:hover {
  opacity: 1;
  color: var(--c-accent, #ef1889);
  background: color-mix(in srgb, var(--c-accent) 14%, transparent);
  transform: scale(1.12);
}

/* Left-edge tab shown while the player is tucked away. */
.mp-reopen {
  position: fixed;
  left: 0;
  bottom: 1.75rem;
  z-index: 60;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.18rem;
  padding: 0.55rem 0.42rem 0.55rem 0.36rem;
  border: 2px solid var(--c-border, #17020f);
  border-left: 0;
  border-radius: 0 14px 14px 0;
  background: var(--c-surface-solid, #fff8fd);
  color: var(--c-ink, #17020f);
  box-shadow: 3px 3px 0 var(--c-accent-shadow, #ef1889);
  cursor: pointer;
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s ease,
    background-color 0.25s ease;
}

html.dark .mp-reopen {
  border-color: var(--c-accent, #ff3fb4);
  background: rgb(24 4 20 / 0.94);
  color: var(--c-ink, #fff2fb);
  box-shadow: 3px 3px 0 #000;
}

.mp-reopen:hover {
  background: var(--c-accent, #ef1889);
  color: #fff;
  box-shadow: 5px 5px 0 var(--c-ink, #17020f);
  transform: translateX(2px);
}

.mp-reopen__heart {
  font-size: 0.82rem;
  line-height: 1;
  color: var(--c-accent, #ef1889);
}

.mp-reopen:hover .mp-reopen__heart {
  color: #fff;
}

.mp-reopen.is-playing .mp-reopen__heart {
  animation: mp-heartbeat 1.15s ease-in-out infinite;
}

.mp-reopen__label {
  font-family: 'Bangers', Impact, sans-serif;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  line-height: 1;
  writing-mode: vertical-rl;
}

.mp-reopen:focus-visible {
  outline: 2px solid var(--c-accent, #ef1889);
  outline-offset: 2px;
}

.has-error .mp-disc__heart,
.has-error .mp-kicker {
  color: #ff5c7a;
}

@keyframes mp-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes mp-heartbeat {
  0%,
  100% {
    transform: scale(1);
  }
  35% {
    transform: scale(1.28);
  }
  60% {
    transform: scale(0.94);
  }
}

@keyframes mp-blink {
  50% {
    opacity: 0.25;
  }
}

@media (max-width: 640px) {
  .music-player {
    left: 0.75rem;
    bottom: 0.75rem;
    width: min(19rem, calc(100vw - 1.5rem));
    padding: 0.5rem 0.6rem;
  }

  .mp-disc {
    display: none;
  }

  .mp-time {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .music-player,
  .mp-toggle,
  .mp-mute,
  .mp-reopen {
    transition: none;
  }

  .mp-disc__ring,
  .mp-disc__heart,
  .mp-kicker__dot,
  .mp-reopen__heart {
    animation: none !important;
  }
}

@media print {
  .music-player,
  .mp-reopen {
    display: none;
  }
}
</style>
