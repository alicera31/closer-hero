import { useContext } from 'react'
import { DeferredSectionMedia } from '../lib/sectionMedia'
import portraitWebp from '../assets/theo/portrait.webp'
import portrait from '../assets/theo/portrait.png'
import desktopQuote from '../assets/theo/quote-desktop.svg'
import tabletQuote from '../assets/theo/quote-tablet.svg'
import mobileQuote from '../assets/theo/quote-mobile.svg'
import stars from '../assets/theo/stars-transition.png'
import { useAstronomerScrollV2 } from '../lib/useAstronomerScrollV2'
import './AstronomerV2.css'

export function AstronomerV2({
  desktopParallax = false,
  saturnHandoff = false,
  showStars = true,
}: {
  desktopParallax?: boolean
  saturnHandoff?: boolean
  showStars?: boolean
}) {
  const optimized = useContext(DeferredSectionMedia)
  const scene = useAstronomerScrollV2(desktopParallax, saturnHandoff, showStars)

  return (
    <div className="theo-v2" ref={scene}>
      <section
        id="astronomer"
        tabIndex={-1}
        className="theo-scene"
        data-theo-settle={saturnHandoff || undefined}
        aria-labelledby="theo-title"
      >
        <div className="theo-stage">
          <h2 id="theo-title" className="theo-title">
            <span>Astronomer &amp;</span> your guide to the night sky
          </h2>

          <div className="theo-composition">
            <div className="theo-portrait">
              <div className="theo-crop">
                <div className="theo-image">
                  <img
                    src={optimized ? portraitWebp : portrait}
                    width="1086"
                    height="1448"
                    alt="Portrait of Theo Hale, the astronomer"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
            <p className="theo-name" aria-hidden="true">
              <span>Theo</span> <span>Hale</span>
            </p>
            <blockquote className="theo-quote">
              <picture>
                <source media="(min-width: 75rem)" srcSet={desktopQuote} />
                <source media="(min-width: 42rem)" srcSet={tabletQuote} />
                <img src={mobileQuote} alt="" />
              </picture>
              <p>
                The longer you look, the more the sky reveals.” What have you
                always wanted to see? Theo will guide you through the night sky,
                revealing details and discoveries along the way.
              </p>
            </blockquote>
          </div>
        </div>

        {showStars && (
          <img
            className="theo-stars"
            src={stars}
            width="1920"
            height="1268"
            alt=""
            loading="lazy"
          />
        )}
      </section>
    </div>
  )
}
