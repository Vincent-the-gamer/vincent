export default defineNuxtPlugin(() => {
  const script = document.createElement('script')
  script.src = '/live2d/autoload.js'
  script.async = true
  document.head.appendChild(script)
})
