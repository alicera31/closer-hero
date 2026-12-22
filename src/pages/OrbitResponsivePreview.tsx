import { useSyncExternalStore } from 'react'
import PublishedHero from '../PublishedHero'
import { OrbitMotionResponsive } from '../components/OrbitMotionResponsive'
import OrbitIntegratedPreview from './OrbitIntegratedPreview'

const responsiveOrbitQuery =
  '(width < 68rem), (width <= 86rem) and (pointer: coarse) and (hover: none)'

function subscribe(listener: () => void) {
  const media = matchMedia(responsiveOrbitQuery)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

const adaptiveOrbit = <OrbitMotionResponsive />

export default function OrbitResponsivePreview({
  embeddedHero = false,
  sharpHandoff = false,
  desktopSaturnOverlap = false,
}: {
  embeddedHero?: boolean
  sharpHandoff?: boolean
  desktopSaturnOverlap?: boolean
}) {
  const responsive = useSyncExternalStore(
    subscribe,
    () => matchMedia(responsiveOrbitQuery).matches,
  )

  return (
    <OrbitIntegratedPreview
      desktopHandoff
      framedEnding
      perspectiveV3
      hero={<PublishedHero embedded={embeddedHero} introVariant="fast-v5" />}
      orbitScene={responsive ? adaptiveOrbit : undefined}
      sharpHandoff={responsive && sharpHandoff}
      desktopSaturnOverlap={!responsive && desktopSaturnOverlap}
    />
  )
}
