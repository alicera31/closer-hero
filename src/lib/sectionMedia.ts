import {
  type RefObject,
  createContext,
  useContext,
  useLayoutEffect,
} from 'react'

export const DeferredSectionMedia = createContext(false)

const loaders = new WeakMap<HTMLElement, () => Promise<void> | undefined>()
const mediaSelector = '[data-deferred-media]'

export function prepareSectionMedia(destination: HTMLElement) {
  const section =
    destination.closest<HTMLElement>(mediaSelector) ??
    destination.querySelector<HTMLElement>(mediaSelector)
  return section ? loaders.get(section)?.() : undefined
}

export function useSectionMedia(
  ref: RefObject<HTMLElement | null>,
  background?: string,
) {
  const deferred = useContext(DeferredSectionMedia)

  useLayoutEffect(() => {
    if (!ref.current || !deferred) return
    const section = ref.current

    const photos = Array.from(
      section.querySelectorAll<HTMLImageElement>('img[data-section-src]'),
    )
    let active = true
    let pending: Promise<void> | undefined
    let ready = false

    function load() {
      if (ready) return
      if (pending) return pending
      observer.disconnect()
      const assets = photos.map(async (photo) => {
        photo.src = photo.dataset.sectionSrc!
        await photo.decode()
        if (active) photo.dataset.mediaReady = ''
      })
      if (background) {
        const image = new Image()
        image.src = background
        assets.push(
          image.decode().then(() => {
            if (active) {
              section.style.setProperty(
                '--pricing-eclipse',
                `url("${background}")`,
              )
            }
          }),
        )
      }
      pending = Promise.allSettled(assets).then(() => {
        ready = true
      })
      return pending
    }

    const margin = Math.max(1600, window.innerHeight * 2)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void load()
      },
      { rootMargin: `${margin}px 0px` },
    )
    loaders.set(section, load)
    observer.observe(section)

    return () => {
      active = false
      observer.disconnect()
      loaders.delete(section)
      section.style.removeProperty('--pricing-eclipse')
    }
  }, [ref, background, deferred])

  return deferred
}
