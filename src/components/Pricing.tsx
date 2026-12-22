import { useContext, useLayoutEffect, useRef } from 'react'
import pairLeft from '../assets/pricing/moon-pair-left.png'
import pairRight from '../assets/pricing/moon-pair-right.png'
import groupLeft from '../assets/pricing/moon-group-left.png'
import groupRight from '../assets/pricing/moon-group-right.png'
import eclipse from '../assets/pricing/eclipse.png'
import eclipseV2 from '../assets/pricing/eclipse-v2.png'
import { BookingPreviewContext } from '../lib/bookingPreview'
import { useSectionMedia } from '../lib/sectionMedia'
import './Pricing.css'

const commonFeatures = [
  'An introduction to the night sky',
  'Guided stargazing under the open sky.',
]

const staticPricing = '(prefers-reduced-motion: reduce), (height < 32rem)'

function progress(distance: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (distance - start) / (end - start)))
}

function ease(value: number) {
  return value * value * (3 - 2 * value)
}

const offers = [
  {
    kind: 'pair',
    title: 'Just the two of you',
    price: '€240',
    guests: '1–2 guests',
    leftImage: pairLeft,
    rightImage: pairRight,
    features: [
      'A private visit with your astronomer',
      'Guided telescope observations',
      ...commonFeatures,
    ],
  },
  {
    kind: 'group',
    title: 'Your favourite people',
    price: '€420',
    guests: '3-6 guests',
    leftImage: groupLeft,
    rightImage: groupRight,
    features: [
      'Exclusive use of the observatory for your group',
      'Guided telescope observations with your astronomer',
      ...commonFeatures,
    ],
  },
] as const

export function PricingCard({
  kind,
  version,
  mobile = false,
}: {
  kind: 'pair' | 'group'
  version: 'v1' | 'v2'
  mobile?: boolean
}) {
  const openBooking = useContext(BookingPreviewContext)
  const offer = kind === 'pair' ? offers[0] : offers[1]
  const titleId = `pricing-${offer.kind}`

  return (
    <article
      className={`pricing-card pricing-card--${offer.kind}`}
      aria-labelledby={titleId}
    >
      <h3 id={titleId}>{offer.title}</h3>
      <p className="pricing-card-description">
        A quiet evening for shared discoveries
      </p>
      <p className="pricing-card-price">
        {version === 'v2' ? `€  ${offer.price.slice(1)}` : offer.price}
      </p>
      <div className="pricing-card-visit">
        <img
          className="pricing-card-moon-left"
          src={mobile ? groupLeft : offer.leftImage}
          alt=""
        />
        <p>{mobile && kind === 'pair' ? '1-2 guests' : offer.guests}</p>
        <p>Approximately 2.5 hours</p>
        <img
          className="pricing-card-moon-right"
          src={mobile ? groupRight : offer.rightImage}
          alt=""
        />
      </div>
      <div className="pricing-card-features">
        <h4>Features</h4>
        <ul role="list">
          {offer.features.map((feature) => (
            <li key={feature}>
              <span aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        disabled={!openBooking}
        aria-label={`Plan your evening — ${offer.title}`}
        aria-haspopup={openBooking ? 'dialog' : undefined}
        onClick={
          openBooking
            ? (event) => openBooking(event.currentTarget, offer)
            : undefined
        }
      >
        Plan your evening
      </button>
    </article>
  )
}

export function Pricing({ version }: { version: 'v1' | 'v2' }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const deferBackground = useSectionMedia(
    sectionRef,
    version === 'v2' ? eclipseV2 : eclipse,
  )

  useLayoutEffect(() => {
    const section = sectionRef.current!
    const stage = stageRef.current!
    const polished = version === 'v2' && section.closest('[data-final-polish]')
    const group = stage.querySelector<HTMLElement>('.pricing-card--group')!
    const preference = matchMedia(staticPricing)
    let frame = 0
    let measure = () => {}

    function setup() {
      measure = () => {}
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      section.toggleAttribute('data-motion', !preference.matches)
      if (preference.matches) return

      const viewport = stage.clientHeight
      const unit = group.offsetWidth / 712
      const inset = Math.max(100, 160 * unit)
      const firstOffset = Math.max(486 * unit, viewport * 0.59 - inset)
      const firstEnd = Math.min(viewport * 0.62, firstOffset * 2)
      const cardInset =
        version === 'v2'
          ? parseFloat(
              getComputedStyle(stage.querySelector('.pricing-cards')!).top,
            )
          : inset
      const groupStart = Math.max(firstEnd / 2, firstOffset + inset - cardInset)
      const pairStart = firstEnd + viewport * (polished ? -0.19 : 0.42)
      const pairEnd = pairStart + viewport * (polished ? 0.84 : 0.72)
      // At the end of the first rise, one card height still separates their top edges.
      const pairOffset = polished
        ? group.getBoundingClientRect().height /
          (1 - ease(progress(firstEnd, pairStart, pairEnd)))
        : viewport - cardInset
      const splitStart = pairEnd + viewport * (polished ? 0.16 : 0.22)
      const splitEnd = splitStart + viewport * (polished ? 0.61 : 0.95)
      const total = splitEnd + viewport * (polished ? 1.28 : 0.75)

      section.style.setProperty('--pricing-scroll-distance', `${total}px`)
      // Land just past the split so scroll rounding still shows the finished cards.
      section.style.setProperty(
        '--pricing-split-end',
        `${Math.ceil(splitEnd) + 1}px`,
      )
      let previousDistance = NaN

      measure = () => {
        const distance = Math.max(
          -viewport,
          Math.min(total, -section.getBoundingClientRect().top),
        )
        if (distance === previousDistance) return
        previousDistance = distance

        const rise = progress(distance, 0, firstEnd)
        // Match the incoming page's scroll speed at the sticky boundary, then settle.
        const groupOffset =
          (1 - rise) ** 2 * (groupStart + (2 * groupStart - firstEnd) * rise)
        const mask =
          1 - ease(progress(distance, -viewport * 0.65, -viewport * 0.12))
        const pairRise = ease(progress(distance, pairStart, pairEnd))
        const split = ease(progress(distance, splitStart, splitEnd))

        stage.style.setProperty('--pricing-mask-offset', `${46 * mask}%`)
        if (version === 'v1') {
          stage.style.setProperty(
            '--pricing-intro-offset',
            `${-Math.min(350 * unit, Math.max(0, distance) * 0.7)}px`,
          )
        }
        stage.style.setProperty('--pricing-group-offset', `${groupOffset}px`)
        stage.style.setProperty(
          '--pricing-pair-offset',
          `${pairOffset * (1 - pairRise)}px`,
        )
        if (polished) {
          stage.style.setProperty(
            '--pricing-pair-opacity',
            String(
              ease(progress(distance, pairStart, pairStart + viewport * 0.14)),
            ),
          )
        }
        stage.style.setProperty('--pricing-split', String(split))
        stage.toggleAttribute('data-pair-rising', distance >= pairStart)
      }
      measure()
    }

    function onScroll() {
      if (frame || preference.matches) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }

    setup()
    const resize = new ResizeObserver(setup)
    resize.observe(stage)
    preference.addEventListener('change', setup)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      resize.disconnect()
      preference.removeEventListener('change', setup)
      window.removeEventListener('scroll', onScroll)
    }
  }, [version])

  return (
    <section
      ref={sectionRef}
      id="pricing"
      tabIndex={-1}
      className="pricing"
      data-deferred-media={deferBackground || undefined}
      data-pricing-version={version}
      aria-labelledby="pricing-title"
    >
      <span
        className="pricing-anchor pricing-navigation-stop"
        data-navigation-stop
        aria-hidden="true"
      />
      <span
        id="plan-your-evening"
        className="pricing-anchor"
        aria-hidden="true"
      />
      <div ref={stageRef} className="pricing-stage">
        <div className="pricing-intro">
          <div className="pricing-title-mask">
            <h2 id="pricing-title">Your evening, your company.</h2>
          </div>
          <p>
            One observatory. Your own astronomer. Time to discover the sky
            together.
          </p>
        </div>
        <div className="pricing-cards">
          {offers.map((offer) => (
            <PricingCard key={offer.kind} kind={offer.kind} version={version} />
          ))}
        </div>
      </div>
    </section>
  )
}
