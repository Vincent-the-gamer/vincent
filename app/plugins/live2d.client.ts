export default defineNuxtPlugin(() => {
  // Keep phones clean: no Live2D widget, no third-party script on small screens.
  if (window.matchMedia('(max-width: 767px)').matches) return

  const script = document.createElement('script')
  script.src = '/live2d/autoload.js'
  script.async = true
  document.head.appendChild(script)
})
