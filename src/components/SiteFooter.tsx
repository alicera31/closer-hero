import { useLayoutEffect, useRef } from 'react'
import blackHole from '../assets/footer/black-hole.jpg'
import './SiteFooter.css'

const revealDelay = 100

function revealProgress(position: number, start: number, end: number) {
  const progress = Math.max(0, Math.min(1, (start - position) / (start - end)))
  return progress ** 2 * (3 - 2 * progress)
}

export function SiteFooter({ cinematic = false }: { cinematic?: boolean }) {
  const footerRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const footer = footerRef.current!
    const scene = cinematic ? footer.parentElement : null
    const mark = footer
      .closest('.footer-v1-preview')
      ?.querySelector('.hero-header .brand-mark')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let previousTop = NaN
    let previousBottom = NaN

    function update() {
      frame = 0
      const { top, bottom } = footer.getBoundingClientRect()
      const viewport = window.innerHeight
      const markBounds = mark?.getBoundingClientRect()
      const headerCenter = markBounds
        ? markBounds.top + markBounds.height / 2
        : 0
      footer.toggleAttribute('data-footer-under-header', top <= headerCenter)

      if (preference.matches) return

      if (scene) {
        const sceneBounds = scene.getBoundingClientRect()
        const zoomDistance = sceneBounds.height - (bottom - top)
        const zoom = revealProgress(
          sceneBounds.bottom - viewport,
          zoomDistance,
          1,
        )
        footer.style.setProperty('--footer-art-scale', String(1 + 0.15 * zoom))
      }

      if (top === previousTop && bottom === previousBottom) return
      previousTop = top
      previousBottom = bottom

      // Keep the final text fully visible at the end of the page on shorter screens.
      const lastTop = Math.min(1, viewport - (bottom - top) + 1)
      const address = revealProgress(
        top,
        viewport * 0.88 - revealDelay,
        Math.max(lastTop, viewport * 0.28 - revealDelay),
      )
      const contacts = revealProgress(
        top,
        viewport * 0.64 - revealDelay,
        Math.max(lastTop, viewport * 0.1 - revealDelay),
      )
      const credits = revealProgress(
        bottom,
        viewport + Math.max(24, viewport * 0.15 - revealDelay),
        viewport + 1,
      )

      footer.style.setProperty('--footer-mask-offset', `${42 * (1 - address)}%`)
      footer.style.setProperty(
        '--footer-contacts-opacity',
        String(0.5 + 0.5 * contacts),
      )
      footer.style.setProperty(
        '--footer-credits-opacity',
        String(0.5 + 0.5 * credits),
      )
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function refresh() {
      if (frame) cancelAnimationFrame(frame)
      previousTop = previousBottom = NaN
      if (scene && !preference.matches) {
        const { height } = footer.getBoundingClientRect()
        footer.style.setProperty('--footer-height', `${height}px`)
      }
      footer.toggleAttribute('data-footer-motion', !preference.matches)
      update()
    }

    refresh()
    const resize = new ResizeObserver(refresh)
    resize.observe(footer)
    preference.addEventListener('change', refresh)
    window.addEventListener('resize', refresh)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      resize.disconnect()
      preference.removeEventListener('change', refresh)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('scroll', onScroll)
    }
  }, [cinematic])

  const content = (
    <footer
      ref={footerRef}
      id="contact"
      tabIndex={-1}
      className="site-footer"
      data-footer-cinematic={cinematic || undefined}
      aria-labelledby="footer-address"
    >
      <img
        className="site-footer-art"
        src={blackHole}
        width={4096}
        height={2560}
        alt=""
        decoding="async"
        loading="lazy"
      />
      <div className="site-footer-top">
        <h2 id="footer-address" className="site-footer-address">
          <span className="site-footer-mask">
            <span className="site-footer-address-line">
              16711 Parkside Ave Cerritos,{' '}
              <span className="site-footer-postcode">CA 90703</span>
            </span>
          </span>{' '}
          <span className="site-footer-mask">
            <span className="site-footer-address-line">United States</span>
          </span>
        </h2>
        <address className="site-footer-links">
          <a href="mailto:observatory@mail.ru">observatory@mail.ru</a>
          <a href="tel:+13035788368">+1 (303) 578-8368</a>
        </address>
      </div>
      <div className="site-footer-credits">
        <span>Privacy Policy</span>
        <small>© 2026</small>
      </div>
    </footer>
  )

  return cinematic ? (
    <div className="site-footer-scene">{content}</div>
  ) : (
    content
  )
}
