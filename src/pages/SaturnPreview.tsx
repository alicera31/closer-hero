import type { ReactNode } from 'react'
import { SaturnGallery } from '../components/SaturnGallery'
import AstronomerPreviewV2 from './AstronomerPreviewV2'

export default function SaturnPreview({
  refined = false,
  orderedSkies = false,
  showTheoStars = true,
  desktopOverlap = false,
  hero,
}: {
  refined?: boolean
  orderedSkies?: boolean
  showTheoStars?: boolean
  desktopOverlap?: boolean
  hero?: ReactNode
}) {
  if (refined) {
    return (
      <div className="saturn-preview-refined">
        <AstronomerPreviewV2
          desktopParallax
          saturnHandoff
          showStars={showTheoStars}
          hero={hero}
        />
        <SaturnGallery
          refined
          orderedSkies={orderedSkies}
          desktopOverlap={desktopOverlap}
        />
        {showTheoStars && (
          <div className="saturn-star-bridge" aria-hidden="true" />
        )}
      </div>
    )
  }

  return (
    <>
      <AstronomerPreviewV2 desktopParallax hero={hero} />
      <SaturnGallery />
    </>
  )
}
