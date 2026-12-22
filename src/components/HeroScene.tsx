import {
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
} from 'react'
import { HeroHeader } from '../components/HeroHeader'
import observatoryVideo from '../assets/media/observatory-faststart.mp4'
import observatoryPoster from '../assets/media/observatory-poster.jpg'
import wideVideo from '../assets/media/observatory-wide.mp4'
import widePoster from '../assets/media/observatory-wide-poster.jpg'
import { BookingPreviewContext } from '../lib/bookingPreview'
import { HeroVideoSources, observeHeroPlayback } from '../lib/heroPlayback'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const touchTabletQuery =
  '(width <= 86rem) and (pointer: coarse) and (hover: none)'

function subscribeToMotionPreference(onChange: () => void) {
  const query = matchMedia(reducedMotionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function prefersReducedMotion() {
  return matchMedia(reducedMotionQuery).matches
}

export function HeroScene({
  introRef,
  embedded = false,
  responsive = false,
  videoV2 = false,
  children,
}: {
  responsive?: boolean
  embedded?: boolean
  introRef?: Ref<HTMLElement>
  videoV2?: boolean
  children?: ReactNode
}) {
  const openBooking = useContext(BookingPreviewContext)
  const videoSources = useContext(HeroVideoSources)
  const [desktop] = useState(
    () =>
      matchMedia('(min-width: 64rem)').matches &&
      !(videoSources && matchMedia(touchTabletQuery).matches),
  )
  const requestedVideo = new URLSearchParams(window.location.search).get(
    'video',
  )
  const useWideVideo = desktop && requestedVideo !== 'old'
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
  )
  const HeroRegion = embedded ? 'section' : 'main'
  const video = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const element = video.current
    if (!element) return
    if (reducedMotion) {
      // Release the selected resource when switching to the static poster.
      if (element.currentSrc) element.load()
      return
    }
    return observeHeroPlayback(element, element.closest('.hero')!, !introRef)
  }, [introRef, reducedMotion])

  return (
    <HeroRegion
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
          ref={video}
          preload={reducedMotion ? 'none' : 'auto'}
          muted
          loop
          playsInline
          src={
            reducedMotion
              ? undefined
              : useWideVideo
                ? (videoSources?.wide ?? wideVideo)
                : (videoSources?.compact ?? observatoryVideo)
          }
          poster={
            useWideVideo
              ? widePoster
              : reducedMotion
                ? observatoryPoster
                : undefined
          }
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
    </HeroRegion>
  )
}
