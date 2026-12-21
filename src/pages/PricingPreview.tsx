import { Pricing } from '../components/Pricing'
import InsideObservatoryPreview from './InsideObservatoryPreview'

export default function PricingPreview({ version }: { version: 'v1' | 'v2' }) {
  return (
    <InsideObservatoryPreview
      holdOpening
      extendOrbitExit
      responsive
      desktopAfter={<Pricing version={version} />}
    />
  )
}
