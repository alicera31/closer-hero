import moonSky from '../assets/saturn/moon-sky.webp'
import moonCard from '../assets/saturn/moon-card.webp'
import saturnSky from '../assets/saturn/saturn-sky.webp'
import saturnSkyTablet from '../assets/saturn/saturn-sky-tablet.webp'
import saturnSkyMobile from '../assets/saturn/saturn-sky-mobile.webp'
import saturnCard from '../assets/saturn/saturn-card-desktop.webp'
import saturnCardTablet from '../assets/saturn/saturn-card-tablet.webp'
import saturnCardMobile from '../assets/saturn/saturn-card-mobile.webp'
import marsSky from '../assets/saturn/mars-sky.webp'
import marsCard from '../assets/saturn/mars-card.webp'
import jupiterSky from '../assets/saturn/jupiter-sky.webp'
import jupiterCard from '../assets/saturn/jupiter-card.webp'
import { useSaturnScroll } from '../lib/useSaturnScroll'
import './SaturnGallery.css'

type SceneImage = { desktop: string; tablet?: string; mobile?: string }

const defaultCoordinates = 'RA 19h 06m 34s · DEC −26° 02′ 51″'
const scenes: {
  name: string
  sky: SceneImage
  portrait: SceneImage
  coordinates: string
}[] = [
  {
    name: 'The Moon',
    sky: { desktop: moonSky },
    portrait: { desktop: moonCard },
    coordinates: defaultCoordinates,
  },
  {
    name: 'Saturn',
    sky: {
      desktop: saturnSky,
      tablet: saturnSkyTablet,
      mobile: saturnSkyMobile,
    },
    portrait: {
      desktop: saturnCard,
      tablet: saturnCardTablet,
      mobile: saturnCardMobile,
    },
    coordinates: 'RA 19h 06m 34s · DEC +01° 25′ 29″',
  },
  {
    name: 'Mars',
    sky: { desktop: marsSky },
    portrait: { desktop: marsCard },
    coordinates: defaultCoordinates,
  },
  {
    name: 'Jupiter',
    sky: { desktop: jupiterSky },
    portrait: { desktop: jupiterCard },
    coordinates: defaultCoordinates,
  },
]

function GalleryImage({
  image,
  className,
}: {
  image: SceneImage
  className: string
}) {
  return (
    <picture className={className}>
      {image.mobile && <source media="(width < 42rem)" srcSet={image.mobile} />}
      {image.tablet && (
        <source media="(42rem <= width < 75rem)" srcSet={image.tablet} />
      )}
      <img src={image.desktop} alt="" decoding="async" loading="lazy" />
    </picture>
  )
}

export function SaturnGallery({
  refined = false,
  orderedSkies = false,
  desktopOverlap = false,
}: {
  refined?: boolean
  orderedSkies?: boolean
  desktopOverlap?: boolean
}) {
  const gallery = useSaturnScroll(refined, desktopOverlap)

  return (
    <section
      ref={gallery}
      className="saturn-gallery"
      data-saturn-desktop-overlap={desktopOverlap || undefined}
      id="discover"
      tabIndex={-1}
      aria-labelledby="saturn-heading"
    >
      <h2 className="sr-only" id="saturn-heading">
        Objects in the night sky
      </h2>
      <div className="saturn-stage">
        <div
          className="saturn-skies"
          data-ordered-skies={orderedSkies || undefined}
          aria-hidden="true"
        >
          {scenes.map(({ name, sky }) => (
            <GalleryImage key={name} image={sky} className="saturn-sky" />
          ))}
        </div>
        <div className="saturn-handoff" aria-hidden="true" />
        <ol className="saturn-track">
          {scenes.map(({ name, portrait, coordinates }) => (
            <li key={name} className="saturn-slide">
              <article className="saturn-card">
                <h3>{name}</h3>
                <GalleryImage
                  image={portrait}
                  className="saturn-card-picture"
                />
                <div className="saturn-card-details">
                  <time dateTime="2026-10-17T20:00:00Z">
                    17 OCT 2026 · 20:00 UTC
                  </time>
                  <p>{coordinates}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
