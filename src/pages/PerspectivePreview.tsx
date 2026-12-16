import PublishedHero from '../PublishedHero'
import { Perspective } from '../components/Perspective'
import './PerspectivePreview.css'

export default function PerspectivePreview() {
  return (
    <div className="perspective-preview">
      <PublishedHero />
      <Perspective />
    </div>
  )
}
