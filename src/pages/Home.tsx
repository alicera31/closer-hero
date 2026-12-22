import BookingPreview from './BookingPreview'
import FooterPreview from './FooterPreview'
import './Home.css'

export default function Home() {
  return (
    <BookingPreview>
      <FooterPreview
        saturnCinematic="responsive"
        orbitInteractive
        photoMotion="zoom"
        footerCinematic
        finalPolish
      />
    </BookingPreview>
  )
}
