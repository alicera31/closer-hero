import PublishedHero from '../PublishedHero'
import { AstronomerV2 } from '../components/AstronomerV2'
import { Perspective } from '../components/Perspective'
import './PerspectivePreview.css'

export default function AstronomerPreviewV2({
  desktopParallax = false,
  saturnHandoff = false,
  showStars = true,
}: {
  desktopParallax?: boolean
  saturnHandoff?: boolean
  showStars?: boolean
}) {
  return (
    <div className="perspective-preview">
      <PublishedHero />
      <Perspective />
      <AstronomerV2
        desktopParallax={desktopParallax}
        saturnHandoff={saturnHandoff}
        showStars={showStars}
      />
    </div>
  )
}
