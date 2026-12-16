import { SaturnGallery } from '../components/SaturnGallery'
import AstronomerPreviewV2 from './AstronomerPreviewV2'

export default function SaturnPreview({
  refined = false,
  orderedSkies = false,
  showTheoStars = true,
}: {
  refined?: boolean
  orderedSkies?: boolean
  showTheoStars?: boolean
}) {
  if (refined) {
    return (
      <div className="saturn-preview-refined">
        <AstronomerPreviewV2
          desktopParallax
          saturnHandoff
          showStars={showTheoStars}
        />
        <SaturnGallery refined orderedSkies={orderedSkies} />
        {showTheoStars && (
          <div className="saturn-star-bridge" aria-hidden="true" />
        )}
      </div>
    )
  }

  return (
    <>
      <AstronomerPreviewV2 desktopParallax />
      <SaturnGallery />
    </>
  )
}
