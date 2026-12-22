import { SiteFooter } from '../components/SiteFooter'
import type { PhotoMotion } from '../components/InsideObservatory'
import { OrbitInteractiveContext } from '../lib/orbitInteraction'
import PricingResponsivePreview from './PricingResponsivePreview'

export default function FooterPreview({
  saturnCinematic,
  orbitInteractive = false,
  photoMotion,
  footerCinematic = false,
  finalPolish = false,
}: {
  saturnCinematic?: 'desktop' | 'responsive'
  orbitInteractive?: boolean
  photoMotion?: PhotoMotion
  footerCinematic?: boolean
  finalPolish?: boolean
}) {
  return (
    <div
      className="footer-v1-preview"
      data-saturn-cinematic={saturnCinematic}
      data-final-polish={finalPolish || undefined}
    >
      <OrbitInteractiveContext.Provider value={orbitInteractive}>
        <PricingResponsivePreview photoMotion={photoMotion} />
      </OrbitInteractiveContext.Provider>
      <SiteFooter cinematic={footerCinematic} />
    </div>
  )
}
