import BookingPreview from './BookingPreview'
import FooterPreview from './FooterPreview'

export default function Home({
  footerCinematic = false,
}: {
  footerCinematic?: boolean
}) {
  return (
    <BookingPreview>
      <FooterPreview
        saturnCinematic="responsive"
        orbitInteractive
        photoMotion="zoom"
        footerCinematic={footerCinematic}
      />
    </BookingPreview>
  )
}
