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
