import compactVideo from '../assets/media/observatory-compact-p1.mp4'
import wideVideo from '../assets/media/observatory-wide-p1.mp4'
import { HeroVideoSources } from '../lib/heroPlayback'
import BookingPreview from './BookingPreview'
import FooterPreview from './FooterPreview'
import { DeferredSectionMedia } from '../lib/sectionMedia'
import './Home.css'

const heroVideo = { compact: compactVideo, wide: wideVideo }

export default function Home() {
  return (
    <HeroVideoSources.Provider value={heroVideo}>
      <DeferredSectionMedia.Provider value={true}>
        <BookingPreview>
          <FooterPreview
            saturnCinematic="responsive"
            orbitInteractive
            photoMotion="zoom"
            footerCinematic
            finalPolish
          />
        </BookingPreview>
      </DeferredSectionMedia.Provider>
    </HeroVideoSources.Provider>
  )
}
