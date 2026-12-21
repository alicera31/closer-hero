import { useContext, useState, type ReactNode, type Ref } from 'react'
import { HeroHeader } from '../components/HeroHeader'
import observatoryVideo from '../assets/media/observatory.mp4'
import wideVideo from '../assets/media/observatory-wide.mp4'
import widePoster from '../assets/media/observatory-wide-poster.jpg'
import { BookingPreviewContext } from '../lib/bookingPreview'

export function HeroScene({
  introRef,
  responsive = false,
  videoV2 = false,
  children,
}: {
  responsive?: boolean
  introRef?: Ref<HTMLElement>
  videoV2?: boolean
  children?: ReactNode
}) {
  const openBooking = useContext(BookingPreviewContext)
  const [desktop] = useState(() => matchMedia('(min-width: 64rem)').matches)
  const requestedVideo = new URLSearchParams(window.location.search).get(
    'video',
  )
  const useWideVideo = desktop && requestedVideo !== 'old'
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <main
      ref={introRef}
      data-responsive-preview={responsive || undefined}
      data-video-fit={
        new URLSearchParams(window.location.search).get('video') === 'cover'
          ? 'cover'
          : 'contain'
      }
      data-intro={introRef ? 'pending' : 'done'}
      data-hero-video={useWideVideo ? 'wide' : undefined}
      data-hero-v2={videoV2 ? 'true' : undefined}
      id="observatory"
      tabIndex={-1}
      className="hero"
    >
      <div className="hero-media" aria-hidden="true">
        <video
          preload="auto"
          autoPlay={!introRef && !reducedMotion}
          muted
          loop
          playsInline
          src={useWideVideo ? wideVideo : observatoryVideo}
          poster={useWideVideo ? widePoster : undefined}
        />
      </div>
      {children}
      <HeroHeader />
      <div className="hero-content">
        <h1 className="hero-description">
          Above the sea, a different world comes into focus.{' '}
          <span className="hero-second-line">
            Spend a private evening with an astronomer,
          </span>{' '}
          <span className="block">exploring lunar craters.</span>
        </h1>
        {openBooking ? (
          <button
            className="evening-link"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => openBooking(event.currentTarget)}
          >
            Plan your evening
          </button>
        ) : (
          <a className="evening-link" href="#plan-your-evening">
            Plan your evening
          </a>
        )}
      </div>
    </main>
  )
}
