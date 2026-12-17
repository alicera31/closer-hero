import { useSyncExternalStore } from 'react'
import { InsideObservatory } from '../components/InsideObservatory'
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
}: {
  holdOpening?: boolean
  extendOrbitExit?: boolean
  responsive?: boolean
}) {
  const layout = useSyncExternalStore(subscribe, getLayout)
  const desktop = layout === 'desktop'

  return (
    <div
      className="inside-observatory-preview"
      data-extended-orbit-exit={(desktop && extendOrbitExit) || undefined}
      data-adaptive-orbit-exit={(!desktop && responsive) || undefined}
    >
      <OrbitResponsivePreview sharpHandoff desktopSaturnOverlap />
      {(desktop || responsive) && (
        <InsideObservatory
          layout={layout}
          initialHoldViewportRatio={holdOpening ? 0.3 : 0}
        />
      )}
    </div>
  )
}
