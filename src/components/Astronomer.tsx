import portrait from '../assets/theo/portrait.png'
import desktopQuote from '../assets/theo/quote-desktop.svg'
import tabletQuote from '../assets/theo/quote-tablet.svg'
import mobileQuote from '../assets/theo/quote-mobile.svg'
import stars from '../assets/theo/stars.png'
import study from '../assets/theo/portrait-storyboard.png'
import { portraitStoryboard } from '../lib/astronomerMotion'
import { useAstronomerScroll } from '../lib/useAstronomerScroll'
import './Astronomer.css'

export function Astronomer() {
  const scene = useAstronomerScroll()

  return (
    <div className="astronomer-scene" ref={scene}>
      <section
        id="astronomer"
        tabIndex={-1}
        className="astronomer bg-black text-white"
        aria-labelledby="astronomer-title"
      >
        <h1 id="astronomer-title" className="astronomer-title">
          <span>Astronomer &amp;</span> your guide to the night sky
        </h1>
        <div className="astronomer-composition">
          <div className="astronomer-portrait">
            <img src={portrait} alt="Theo Hale" />
            <div
              className="astronomer-study"
              aria-hidden="true"
              style={{
                filter: `brightness(${(1 - portraitStoryboard.initialShade) / (1 - portraitStoryboard.approvedShade)})`,
              }}
            >
              <img src={study} alt="" />
            </div>
          </div>
          <p className="astronomer-name" aria-hidden="true">
            <span>Theo</span>
            <span> Hale</span>
          </p>
          <blockquote className="astronomer-quote bg-white text-black">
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
      </section>
      <div className="astronomer-finale" aria-hidden="true">
        <div className="astronomer-stars">
          <img src={stars} alt="" />
        </div>
      </div>
    </div>
  )
}
