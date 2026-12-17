import PublishedHero from '../PublishedHero'
import { Perspective } from '../components/Perspective'
import './PerspectivePreview.css'

export default function PerspectivePreview({
  version,
}: {
  version?: 'v2' | 'v3'
}) {
  return (
    <div className="perspective-preview" data-perspective-version={version}>
      <PublishedHero introVariant={version === 'v3' ? 'fast-v5' : undefined} />
      <Perspective />
    </div>
  )
}
