import { Pricing } from '../components/Pricing'
import type { PhotoMotion } from '../components/InsideObservatory'
import { PricingResponsive } from '../components/PricingResponsive'
import InsideObservatoryPreview from './InsideObservatoryPreview'

export default function PricingResponsivePreview({
  photoMotion,
}: {
  photoMotion?: PhotoMotion
}) {
  return (
    <InsideObservatoryPreview
      holdOpening
      extendOrbitExit
      responsive
      photoMotion={photoMotion}
      desktopAfter={<Pricing version="v2" />}
      narrowAfter={(layout) => <PricingResponsive layout={layout} />}
    />
  )
}
