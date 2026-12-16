import frames from '../assets/brand/intro/reveal.png'
import openMark from '../assets/brand/intro/lift.svg'
import compact from '../assets/brand/compact.svg'
import desktop from '../assets/brand/desktop.svg'

export function IntroMark() {
  return (
    <div className="intro-position" aria-hidden="true">
      <div className="intro-art">
        <div className="intro-frame">
          <img className="intro-sheet" src={frames} alt="" />
        </div>
        <img className="intro-vector" src={openMark} alt="" />
        <picture>
          <source media="(min-width: 64rem)" srcSet={desktop} />
          <img className="intro-circle" src={compact} alt="" />
        </picture>
      </div>
    </div>
  )
}
