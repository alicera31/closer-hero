import { type CSSProperties, useLayoutEffect, useRef } from 'react'
import dome from '../assets/inside-observatory/dome.webp'
import engineering from '../assets/inside-observatory/engineering.webp'
import equipment from '../assets/inside-observatory/equipment.webp'
import instrument from '../assets/inside-observatory/instrument.webp'
import interior from '../assets/inside-observatory/interior.webp'
import optics from '../assets/inside-observatory/optics.webp'
import structure from '../assets/inside-observatory/structure.webp'
import telescope from '../assets/inside-observatory/telescope.webp'
import { useSectionMedia } from '../lib/sectionMedia'
import './InsideObservatory.css'
import './InsideObservatoryResponsive.css'

type Box = {
  x: number
  y: number
  width: number
  height: number
}

type Card = Box & {
  tablet?: Partial<Box>
  mobile?: Box
} & ({ src: string; alt: string } | { title: string; copy: string })

export type PhotoMotion = 'parallax' | 'zoom'

const trackWidth = 4560
const mobilePhotoScale = 544 / 718
const middleProgress = 1390 / 2730
const photoTravel = { desktop: 3, tablet: 2.5, mobile: 2 }

// Positions in the Desktop Figma gallery (1473:379).
const cards: Card[] = [
  {
    x: 0,
    y: 107,
    width: 336,
    height: 504,
    src: structure,
    alt: 'Observatory dome beneath a blue dusk sky',
  },
  {
    x: 296,
    y: 147,
    width: 300,
    height: 166,
    tablet: { y: 141, width: 246, height: 143 },
    mobile: { x: 224, y: 111, width: 220, height: 127 },
    title: 'Engineering',
    copy: 'Built for discovery.\nFrom bold structures\nto intricate engineering.',
  },
  {
    x: 496,
    y: 214,
    width: 448,
    height: 290,
    src: engineering,
    alt: 'Close-up of the telescope’s mechanical assembly',
  },
  {
    x: 1104,
    y: 22,
    width: 401,
    height: 675,
    src: interior,
    alt: 'Telescope inside an open dome at sunset',
  },
  {
    x: 1465,
    y: 277,
    width: 300,
    height: 166,
    mobile: { x: 1110, y: 209, width: 220, height: 127 },
    title: 'Discovery',
    copy: 'Open to the universe.\nBeyond the dome, a\nnight of discovery awaits.',
  },
  {
    x: 1665,
    y: 208,
    width: 535,
    height: 304,
    src: dome,
    alt: 'Two observatory domes on a ridge',
  },
  {
    x: 2360,
    y: 128,
    width: 369,
    height: 250,
    src: equipment,
    alt: 'Gold-toned mechanism seen through a circular housing',
  },
  {
    x: 2889,
    y: 0,
    width: 471,
    height: 718,
    src: telescope,
    alt: 'Precision instrument enclosed in glass',
  },
  {
    x: 3320,
    y: 40,
    width: 300,
    height: 166,
    mobile: { x: 2515, y: 30, width: 220, height: 127 },
    title: 'Optics',
    copy: 'Distant light. Finer details.\nPrecision optics bring\nthe universe closer.',
  },
  {
    x: 3520,
    y: 212,
    width: 391,
    height: 294,
    tablet: { y: 206 },
    src: optics,
    alt: 'Close-up of a golden telescope lens',
  },
  {
    x: 4071,
    y: 158,
    width: 489,
    height: 403,
    src: instrument,
    alt: 'Telescope mounted inside the observatory dome',
  },
]

export function InsideObservatory({
  layout,
  initialHoldViewportRatio,
  photoMotion,
}: {
  layout: 'desktop' | 'tablet' | 'mobile'
  initialHoldViewportRatio: number
  photoMotion?: PhotoMotion
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const deferPhotos = useSectionMedia(sectionRef)
  const desktop = layout === 'desktop'
  const mobile = layout === 'mobile'
  const amplitude = photoTravel[layout]

  useLayoutEffect(() => {
    const section = sectionRef.current!
    const stage = stageRef.current!
    const track = trackRef.current!
    const mark = section.parentElement!.querySelector(
      '.hero-header .brand-mark',
    )
    const staticLayout = matchMedia(
      desktop
        ? '(prefers-reduced-motion: reduce), (height < 32rem)'
        : '(prefers-reduced-motion: reduce)',
    )
    let frame = 0
    let distance = 0
    let holdDistance = 0
    let unit = 0
    let stageWidth = 0
    let lastProgress: number | undefined
    const photos = photoMotion
      ? Array.from(
          track.querySelectorAll<HTMLElement>('.inside-observatory-photo'),
        )
      : []
    let photoPositions: { photo: HTMLElement; entry: number; span: number }[] =
      []

    function update() {
      frame = 0
      const { top, bottom } = section.getBoundingClientRect()
      const visible = bottom > 0 && top < window.innerHeight
      const logo = visible ? mark?.getBoundingClientRect() : undefined
      const darkHeader =
        stageWidth > 0 && top <= (logo ? logo.top + logo.height / 2 : 0)
      if (section.hasAttribute('data-dark-header') !== darkHeader) {
        section.toggleAttribute('data-dark-header', darkHeader)
      }

      if (!visible || !distance) return

      const progress = Math.min(
        1,
        Math.max(0, (-top - holdDistance) / distance),
      )
      if (progress === lastProgress) return
      lastProgress = progress
      // The middle storyboard frame lifts the track by six design pixels.
      const phase =
        progress <= middleProgress
          ? progress / middleProgress
          : (1 - progress) / (1 - middleProgress)
      const y = -3 * unit * (1 - Math.cos(Math.PI * phase))
      const travel = distance * progress
      track.style.setProperty(
        '--inside-track-position',
        `translate3d(${-travel}px, ${y}px, 0)`,
      )

      for (const { photo, entry, span } of photoPositions) {
        const crossing = Math.min(1, Math.max(0, (travel - entry) / span))
        if (photoMotion === 'zoom') {
          const eased = crossing * crossing * (3 - 2 * crossing)
          photo.style.setProperty('--inside-photo-scale', `${1 + 0.2 * eased}`)
        } else {
          photo.style.setProperty(
            '--inside-photo-shift',
            `${(2 * crossing - 1) * amplitude}%`,
          )
        }
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      section.toggleAttribute('data-static-layout', staticLayout.matches)
      const width = track.getBoundingClientRect().width
      unit = width / trackWidth
      // Desktop uses the storyboard insets. Tablet and Mobile use 16 px at both edges.
      const insets = desktop ? 90 * unit : 32
      stageWidth = stage.clientWidth
      distance = staticLayout.matches
        ? 0
        : Math.max(0, width + insets - stageWidth)
      section.toggleAttribute('data-horizontal', distance > 0)
      const trackLeft = track.offsetLeft
      photoPositions =
        distance > 0
          ? photos.map((photo) => {
              const left = trackLeft + photo.offsetLeft
              const width = photo.offsetWidth
              const entry = Math.max(0, left - stageWidth)
              const exit = Math.min(distance, left + width)
              const minimumSpan = photoMotion === 'parallax' ? width : 1
              return {
                photo,
                entry,
                span: Math.max(1, minimumSpan, exit - entry),
              }
            })
          : []
      holdDistance =
        distance > 0 ? stage.clientHeight * initialHoldViewportRatio : 0
      section.style.setProperty(
        '--inside-scroll-distance',
        `${holdDistance + distance}px`,
      )
      if (frame) cancelAnimationFrame(frame)
      lastProgress = undefined
      update()
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    resize.observe(track)
    staticLayout.addEventListener('change', measure)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      resize.disconnect()
      staticLayout.removeEventListener('change', measure)
      window.removeEventListener('scroll', scheduleUpdate)
    }
  }, [amplitude, desktop, initialHoldViewportRatio, layout, photoMotion])

  return (
    <section
      ref={sectionRef}
      className="inside-observatory"
      data-deferred-media={deferPhotos || undefined}
      data-inside-layout={desktop ? undefined : layout}
      data-photo-motion={photoMotion}
      style={
        photoMotion === 'parallax'
          ? ({
              '--inside-photo-scale': 1.01 + (2 * amplitude) / 100,
            } as CSSProperties)
          : undefined
      }
      aria-labelledby="inside-observatory-title"
    >
      <div ref={stageRef} className="inside-observatory-stage">
        <div className="inside-observatory-intro">
          <h2 id="inside-observatory-title">
            {mobile ? (
              <>
                Inside the <br />
                observatory
              </>
            ) : (
              'Inside the observatory'
            )}
          </h2>
          <p>Meet the instruments that bring distant worlds closer.</p>
        </div>
        <ul ref={trackRef} className="inside-observatory-track" role="list">
          {cards.map((card) => {
            const box =
              layout === 'tablet'
                ? { ...card, ...card.tablet }
                : (mobile && card.mobile) || card
            const scale = mobile && 'src' in card ? mobilePhotoScale : 1
            const position = {
              '--card-x': box.x * scale,
              '--card-y': box.y * scale,
              '--card-width': box.width * scale,
              '--card-height': box.height * scale,
            } as CSSProperties

            return 'src' in card ? (
              <li
                key={card.src}
                className="inside-observatory-photo"
                style={position}
              >
                <img
                  src={deferPhotos ? undefined : card.src}
                  data-section-src={deferPhotos ? card.src : undefined}
                  alt={card.alt}
                  width={card.width}
                  height={card.height}
                  decoding="async"
                />
              </li>
            ) : (
              <li
                key={card.title}
                className="inside-observatory-caption"
                data-compact-caption={
                  (layout === 'tablet' && !!card.tablet) || undefined
                }
                style={position}
              >
                <h3>{card.title}</h3>
                <p>{card.copy}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
