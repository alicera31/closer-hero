import { useLayoutEffect, useRef } from 'react'
import { OrbitMotionV6 } from '../components/OrbitMotionV6'
import { orbitMotionV9 } from '../lib/orbitMotionV9'
import SaturnPreview from './SaturnPreview'
import './OrbitIntegratedPreview.css'

// Positions from the first two 1920 × 1080 storyboard frames, 1466:9514 and 1466:9457.
const viewportHandoff = {
  firstPhotoInset: (912.72 - 802) / 1080,
  firstFrameTravel: 278 / 1080,
  secondFrameTravel: 672 / 1080,
  secondFrameTitleTop: 911 / 1080,
}

const framedHandoff = {
  firstPhotoInset: viewportHandoff.firstPhotoInset,
  firstFrameTravel: viewportHandoff.firstFrameTravel,
  secondFrameTravel: viewportHandoff.secondFrameTravel,
  // Upper photo in the second storyboard frame, relative to the white edge.
  secondFramePhotoInset: (576 - 408) / 1080,
  // Vertical center of the copy in the final Desktop artwork, 1425:779.
  finalCopyCenter: (426 + 228 / 2) / 1080,
}

export default function OrbitIntegratedPreview({
  desktopHandoff = false,
  framedEnding = false,
}: {
  desktopHandoff?: boolean
  framedEnding?: boolean
}) {
  const preview = useRef<HTMLDivElement>(null)
  const orbit = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!desktopHandoff) return

    const page = preview.current!
    const updateHeader = () => {
      page.toggleAttribute(
        'data-orbit-white-background',
        orbit.current!.getBoundingClientRect().top <= 0,
      )
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    window.addEventListener('resize', updateHeader)
    return () => {
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', updateHeader)
    }
  }, [desktopHandoff])

  return (
    <div ref={preview} data-orbit-desktop-handoff={desktopHandoff || undefined}>
      <SaturnPreview refined orderedSkies showTheoStars={false} />
      <div className="orbit-integrated" ref={orbit}>
        <div className="orbit-jupiter-transition" aria-hidden="true" />
        <OrbitMotionV6
          firstPhotoScrollEntrance={orbitMotionV9}
          scrollFromSection
          viewportHandoff={
            framedEnding
              ? framedHandoff
              : desktopHandoff
                ? viewportHandoff
                : undefined
          }
        />
      </div>
    </div>
  )
}
