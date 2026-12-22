import { useLayoutEffect, useRef } from 'react'
import eclipseMobile from '../assets/pricing/eclipse-mobile.png'
import eclipseTablet from '../assets/pricing/eclipse-tablet.png'
import { useSectionMedia } from '../lib/sectionMedia'
import { PricingCard } from './Pricing'
import './PricingResponsive.css'

function lift(top: number, start: number, end: number, distance: number) {
  const progress = Math.min(1, Math.max(0, (start - top) / (start - end)))
  return distance * (1 - progress ** 2 * (3 - 2 * progress))
}

export function PricingResponsive({ layout }: { layout: 'tablet' | 'mobile' }) {
  const mobile = layout === 'mobile'
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLSpanElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const firstRef = useRef<HTMLDivElement>(null)
  const secondRef = useRef<HTMLDivElement>(null)
  const deferBackground = useSectionMedia(
    sectionRef,
    mobile ? eclipseMobile : eclipseTablet,
  )

  useLayoutEffect(() => {
    const section = sectionRef.current!
    const viewport = viewportRef.current!
    const title = titleRef.current!
    const first = firstRef.current!
    const second = secondRef.current!
    const card = first.querySelector('article')!
    const secondCard = second.querySelector('article')!
    const polished = section.closest('[data-final-polish]')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let update: (() => void) | undefined

    function measure() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      update = undefined
      section.toggleAttribute('data-pricing-motion', !preference.matches)
      if (preference.matches) return

      const height = viewport.clientHeight
      const cardHeight = card.offsetHeight
      // In a short viewport, let the first card scroll through before holding its lower edge.
      const holdTop = Math.min(
        Math.max(76, (height - cardHeight) / 2),
        height - cardHeight - 16,
      )
      section.style.setProperty('--pricing-hold-top', `${holdTop}px`)
      section.style.setProperty(
        '--pricing-hold-distance',
        `${Math.min(112, height * 0.12)}px`,
      )
      if (polished) {
        const remaining = height - secondCard.offsetHeight
        section.style.setProperty(
          '--pricing-second-hold-top',
          `${Math.min(Math.max(76, remaining / 2), remaining - 16)}px`,
        )
      }

      const titleTop = title.offsetTop
      const firstTop = first.offsetTop
      const secondTop = second.offsetTop
      const gap = secondTop - firstTop - first.offsetHeight
      // Keep the next card below the viewport throughout the first card's hold.
      const secondStart = Math.min(height, holdTop + cardHeight + gap)
      const secondEnd = Math.min(height * 0.54, secondStart - 48)

      update = () => {
        frame = 0
        const top = section.getBoundingClientRect().top
        const mask = lift(top + titleTop, height * 0.86, height * 0.34, 46)
        const firstOffset = lift(top + firstTop, height, height * 0.58, 56)
        const secondOffset = lift(
          top + secondTop,
          secondStart,
          secondEnd,
          Math.max(56, height - secondStart),
        )
        title.style.setProperty('--pricing-responsive-mask', `${mask}%`)
        first.style.setProperty('--pricing-responsive-lift', `${firstOffset}px`)
        second.style.setProperty(
          '--pricing-responsive-lift',
          `${secondOffset}px`,
        )
      }
      update()
    }

    function onScroll() {
      if (!frame && update) frame = requestAnimationFrame(update)
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(viewport)
    resize.observe(card)
    if (polished) resize.observe(secondCard)
    preference.addEventListener('change', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      resize.disconnect()
      preference.removeEventListener('change', measure)
      window.removeEventListener('scroll', onScroll)
    }
  }, [layout])

  return (
    <section
      ref={sectionRef}
      id="pricing"
      tabIndex={-1}
      className="pricing-responsive"
      data-deferred-media={deferBackground || undefined}
      data-pricing-layout={layout}
      aria-labelledby="pricing-title"
    >
      <span
        ref={viewportRef}
        id="plan-your-evening"
        className="pricing-anchor pricing-responsive-viewport"
        aria-hidden="true"
      />
      <div className="pricing-intro">
        <div ref={titleRef} className="pricing-title-mask">
          <h2 id="pricing-title">
            <span>{mobile ? 'Your evening, your' : 'Your evening,'}</span>{' '}
            <span>{mobile ? 'company.' : 'your company.'}</span>
          </h2>
        </div>
        <p>
          One observatory. Your own astronomer.
          {!mobile && <br />} Time to discover the sky together.
        </p>
      </div>
      <div className="pricing-responsive-cards">
        <div ref={firstRef} className="pricing-responsive-first">
          <PricingCard kind="group" version="v2" mobile={mobile} />
        </div>
        <div ref={secondRef} className="pricing-responsive-second">
          <PricingCard kind="pair" version="v2" mobile={mobile} />
        </div>
      </div>
    </section>
  )
}
