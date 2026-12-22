import { createContext } from 'react'

export const HeroVideoSources = createContext<{
  compact: string
  wide: string
} | null>(null)

const playbackRequest = 'hero-playback-request'

export function requestHeroPlayback(video: HTMLVideoElement) {
  video.dispatchEvent(new Event(playbackRequest))
}

export function observeHeroPlayback(
  video: HTMLVideoElement,
  hero: HTMLElement,
  playWithoutIntro: boolean,
) {
  let requested = playWithoutIntro
  let inView = false

  function update() {
    if (requested && inView && !document.hidden) {
      if (video.paused) void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  function request() {
    requested = true
    update()
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      // IntersectionObserver also reports edge contact with a zero-area intersection.
      inView = entry.intersectionRatio > 0
      update()
    },
    { threshold: [0, 0.000001] },
  )

  video.addEventListener(playbackRequest, request)
  document.addEventListener('visibilitychange', update)
  observer.observe(hero)

  return () => {
    observer.disconnect()
    video.removeEventListener(playbackRequest, request)
    document.removeEventListener('visibilitychange', update)
    video.pause()
  }
}
