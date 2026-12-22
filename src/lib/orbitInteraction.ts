import { createContext } from 'react'
import gsap from 'gsap'

export const OrbitInteractiveContext = createContext(false)

export function createOrbitPace(stage: HTMLElement) {
  const pace = { speed: 1 }
  const changeSpeed = gsap.quickTo(pace, 'speed', {
    duration: 0.38,
    ease: 'sine.inOut',
  })
  let target = 1

  return (delta: number) => {
    const next = stage.hasAttribute('data-orbit-paused') ? 0 : 1
    if (next !== target) {
      target = next
      changeSpeed(next)
    }
    return delta * pace.speed
  }
}

export function tickVisibleOrbit(
  host: HTMLElement,
  rotate: (delta: number) => void,
) {
  const rampDuration = 380
  let inView = false
  let visited = false
  let running = false
  let elapsed = rampDuration

  function tick(_time: number, delta: number) {
    const frameDelta = Math.min(delta, 50)
    const progress = elapsed / rampDuration
    rotate((frameDelta * (1 - Math.cos(Math.PI * progress))) / 2)
    elapsed = Math.min(rampDuration, elapsed + frameDelta)
  }

  function update() {
    const visible = inView && !document.hidden
    if (visible === running) return
    running = visible
    if (running) {
      elapsed = visited ? 0 : rampDuration
      visited = true
      gsap.ticker.add(tick)
    } else {
      gsap.ticker.remove(tick)
    }
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio > 0
      update()
    },
    { threshold: [0, 0.000001] },
  )
  observer.observe(host)
  document.addEventListener('visibilitychange', update)

  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', update)
    gsap.ticker.remove(tick)
  }
}
