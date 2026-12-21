import BookingPreview from './BookingPreview'
import FooterPreview from './FooterPreview'

export default function Home() {
  return (
    <BookingPreview>
      <FooterPreview
        saturnCinematic="responsive"
        orbitInteractive
        photoMotion="zoom"
        footerCinematic
      />
    </BookingPreview>
  )
}
