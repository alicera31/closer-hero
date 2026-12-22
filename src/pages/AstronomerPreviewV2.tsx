import type { ReactNode } from 'react'
import PublishedHero from '../PublishedHero'
import { AstronomerV2 } from '../components/AstronomerV2'
import { Perspective } from '../components/Perspective'
import './PerspectivePreview.css'

export default function AstronomerPreviewV2({
  desktopParallax = false,
  saturnHandoff = false,
  showStars = true,
  hero = <PublishedHero />,
}: {
  desktopParallax?: boolean
  saturnHandoff?: boolean
  showStars?: boolean
  hero?: ReactNode
}) {
  return (
    <div className="perspective-preview">
      <div className="perspective-hero-stage">{hero}</div>
      <Perspective />
      <AstronomerV2
        desktopParallax={desktopParallax}
        saturnHandoff={saturnHandoff}
        showStars={showStars}
      />
    </div>
  )
}
