import { type ReactNode, useLayoutEffect, useRef } from 'react'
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
  perspectiveV3 = false,
  hero,
  orbitScene,
  sharpHandoff = false,
  desktopSaturnOverlap = false,
}: {
  desktopHandoff?: boolean
  framedEnding?: boolean
  perspectiveV3?: boolean
  hero?: ReactNode
  orbitScene?: ReactNode
  sharpHandoff?: boolean
  desktopSaturnOverlap?: boolean
}) {
  const preview = useRef<HTMLDivElement>(null)
  const orbit = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!desktopHandoff && !orbitScene) return

    const page = preview.current!
    const whiteScene = orbitScene
      ? orbit.current!.querySelector('.orbit-responsive')!
      : orbit.current!
    const brandMark = sharpHandoff
      ? page.querySelector('.hero-header .brand-mark')
      : null
    const updateHeader = () => {
      const mark = brandMark?.getBoundingClientRect()
      const switchAt = mark ? mark.top + mark.height / 2 : 0
      page.toggleAttribute(
        'data-orbit-white-background',
        whiteScene.getBoundingClientRect().top <= switchAt,
      )
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    window.addEventListener('resize', updateHeader)
    return () => {
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', updateHeader)
    }
  }, [desktopHandoff, orbitScene, sharpHandoff])

  return (
    <div
      ref={preview}
      data-orbit-desktop-handoff={(desktopHandoff && !orbitScene) || undefined}
      data-orbit-responsive-preview={orbitScene ? '' : undefined}
      data-perspective-version={perspectiveV3 ? 'v3' : undefined}
    >
      <SaturnPreview
        refined
        orderedSkies
        showTheoStars={false}
        hero={hero}
        desktopOverlap={desktopSaturnOverlap}
      />
      <div
        id="experience"
        tabIndex={-1}
        role="region"
        aria-labelledby="orbit-gallery-title"
        className="orbit-integrated"
        ref={orbit}
      >
        <span
          className="orbit-navigation-stop"
          data-navigation-stop
          aria-hidden="true"
        />
        {!sharpHandoff && (
          <div className="orbit-jupiter-transition" aria-hidden="true" />
        )}
        {orbitScene ?? (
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
        )}
      </div>
    </div>
  )
}
