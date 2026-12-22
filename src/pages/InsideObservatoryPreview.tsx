import { type ReactNode, useContext, useSyncExternalStore } from 'react'
import {
  InsideObservatory,
  type PhotoMotion,
} from '../components/InsideObservatory'
import { OrbitInteractiveContext } from '../lib/orbitInteraction'
import OrbitResponsivePreview from './OrbitResponsivePreview'

const narrowViewport =
  '(width < 68rem), (width <= 86rem) and (pointer: coarse) and (hover: none)'
const mobileViewport =
  '(width < 38rem), (orientation: landscape) and (height < 32rem)'

function subscribe(listener: () => void) {
  const queries = [matchMedia(narrowViewport), matchMedia(mobileViewport)]
  queries.forEach((query) => query.addEventListener('change', listener))
  return () =>
    queries.forEach((query) => query.removeEventListener('change', listener))
}

function getLayout() {
  if (!matchMedia(narrowViewport).matches) return 'desktop'
  return matchMedia(mobileViewport).matches ? 'mobile' : 'tablet'
}

export default function InsideObservatoryPreview({
  holdOpening = false,
  extendOrbitExit = false,
  responsive = false,
  photoMotion,
  desktopAfter,
  narrowAfter,
}: {
  holdOpening?: boolean
  extendOrbitExit?: boolean
  responsive?: boolean
  photoMotion?: PhotoMotion
  desktopAfter?: ReactNode
  narrowAfter?: (layout: 'tablet' | 'mobile') => ReactNode
}) {
  const layout = useSyncExternalStore(subscribe, getLayout)
  const desktop = layout === 'desktop'
  const orbitInteractive = useContext(OrbitInteractiveContext)

  return (
    <main
      className="inside-observatory-preview"
      data-extended-orbit-exit={(desktop && extendOrbitExit) || undefined}
      data-adaptive-orbit-exit={(!desktop && responsive) || undefined}
      data-saturn-cinematic={photoMotion ? 'responsive' : undefined}
    >
      <OrbitInteractiveContext.Provider
        value={orbitInteractive || !!photoMotion}
      >
        <OrbitResponsivePreview
          embeddedHero
          sharpHandoff
          desktopSaturnOverlap
        />
      </OrbitInteractiveContext.Provider>
      {(desktop || responsive) && (
        <InsideObservatory
          layout={layout}
          initialHoldViewportRatio={holdOpening ? 0.3 : 0}
          photoMotion={photoMotion}
        />
      )}
      {desktop ? desktopAfter : narrowAfter?.(layout)}
    </main>
  )
}
