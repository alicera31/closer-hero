import { lazy, Suspense } from 'react'
import PublishedHero from './PublishedHero'
import { Hero } from './pages/Hero'
import { VectorIntroV3Hero } from './pages/VectorIntroV3Hero'
import { orbitMotionV7 } from './lib/orbitMotionV7'
import { orbitMotionV8 } from './lib/orbitMotionV8'
import { orbitMotionV9 } from './lib/orbitMotionV9'

const Home = lazy(() => import('./pages/Home'))
const BookingPreview = lazy(() => import('./pages/BookingPreview'))
const FooterPreview = lazy(() => import('./pages/FooterPreview'))
const PricingPreview = lazy(() => import('./pages/PricingPreview'))
const PricingResponsivePreview = lazy(
  () => import('./pages/PricingResponsivePreview'),
)
const InsideObservatoryPreview = lazy(
  () => import('./pages/InsideObservatoryPreview'),
)
const OrbitIntegratedPreview = lazy(
  () => import('./pages/OrbitIntegratedPreview'),
)
const OrbitResponsivePreview = lazy(
  () => import('./pages/OrbitResponsivePreview'),
)
const SaturnPreview = lazy(() => import('./pages/SaturnPreview'))
const PerspectivePreview = lazy(() => import('./pages/PerspectivePreview'))
const AstronomerPreviewV2 = lazy(() => import('./pages/AstronomerPreviewV2'))

const AstronomerPreview = lazy(async () => {
  const { Astronomer } = await import('./components/Astronomer')
  return { default: Astronomer }
})

const OrbitPreview = lazy(async () => {
  const { OrbitGallery } = await import('./components/OrbitGallery')
  return { default: OrbitGallery }
})

const OrbitMotion = lazy(async () => {
  const { OrbitMotionPreview } = await import('./components/OrbitMotionPreview')
  return { default: OrbitMotionPreview }
})

const OrbitMotionFull = lazy(async () => {
  const { OrbitMotionV3 } = await import('./components/OrbitMotionV3')
  return { default: OrbitMotionV3 }
})

const OrbitMotionSequential = lazy(async () => {
  const { OrbitMotionV4 } = await import('./components/OrbitMotionV4')
  return { default: OrbitMotionV4 }
})

const OrbitMotionDelayedCopy = lazy(async () => {
  const { OrbitMotionV5 } = await import('./components/OrbitMotionV5')
  return { default: OrbitMotionV5 }
})

const OrbitMotionSpatial = lazy(async () => {
  const { OrbitMotionV6 } = await import('./components/OrbitMotionV6')
  return { default: OrbitMotionV6 }
})

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  if (
    path === '/preview/saturn-cinematic-v1' ||
    path === '/preview/saturn-cinematic-responsive-v1' ||
    path === '/preview/orbit-interactive-v1'
  ) {
    const orbitInteractive = path === '/preview/orbit-interactive-v1'
    const saturnCinematic =
      orbitInteractive || path === '/preview/saturn-cinematic-responsive-v1'
        ? 'responsive'
        : path === '/preview/saturn-cinematic-v1'
          ? 'desktop'
          : undefined
    return (
      <Suspense>
        <BookingPreview
          saturnCinematic={saturnCinematic}
          orbitInteractive={orbitInteractive}
        />
      </Suspense>
    )
  }

  if (path === '/preview/footer-v1') {
    return (
      <Suspense>
        <FooterPreview />
      </Suspense>
    )
  }

  if (path === '/preview/pricing-responsive-v1') {
    return (
      <Suspense>
        <PricingResponsivePreview />
      </Suspense>
    )
  }

  if (path === '/preview/pricing-v1' || path === '/preview/pricing-v2') {
    return (
      <Suspense>
        <PricingPreview
          version={path === '/preview/pricing-v2' ? 'v2' : 'v1'}
        />
      </Suspense>
    )
  }

  if (
    path === '' ||
    path === '/preview/booking-v1' ||
    path === '/preview/footer-cinematic-v1'
  ) {
    return (
      <Suspense>
        <Home footerCinematic={path === '/preview/footer-cinematic-v1'} />
      </Suspense>
    )
  }

  if (
    path === '/preview/inside-parallax-v2' ||
    path === '/preview/inside-parallax-v1' ||
    path === '/preview/inside-observatory-responsive-v1' ||
    path === '/preview/inside-observatory-v1' ||
    path === '/preview/inside-observatory-v2' ||
    path === '/preview/inside-observatory-v3'
  ) {
    const photoMotion =
      path === '/preview/inside-parallax-v2'
        ? 'zoom'
        : path === '/preview/inside-parallax-v1'
          ? 'parallax'
          : undefined
    const responsive =
      !!photoMotion || path === '/preview/inside-observatory-responsive-v1'
    return (
      <Suspense>
        <InsideObservatoryPreview
          holdOpening={path !== '/preview/inside-observatory-v1'}
          extendOrbitExit={
            responsive || path === '/preview/inside-observatory-v3'
          }
          responsive={responsive}
          photoMotion={photoMotion}
        />
      </Suspense>
    )
  }

  if (
    path === '/preview/orbit-responsive-v1' ||
    path === '/preview/orbit-responsive-v2' ||
    path === '/preview/orbit-responsive-v3'
  ) {
    return (
      <Suspense>
        <OrbitResponsivePreview
          sharpHandoff={path !== '/preview/orbit-responsive-v1'}
          desktopSaturnOverlap={path === '/preview/orbit-responsive-v3'}
        />
      </Suspense>
    )
  }

  if (
    path === '/preview/orbit-integrated' ||
    path === '/preview/orbit-integrated-v2' ||
    path === '/preview/orbit-integrated-v3'
  ) {
    return (
      <Suspense>
        <OrbitIntegratedPreview
          desktopHandoff={path !== '/preview/orbit-integrated'}
          framedEnding={path === '/preview/orbit-integrated-v3'}
        />
      </Suspense>
    )
  }

  if (
    path === '/preview/saturn-v1' ||
    path === '/preview/saturn-v2' ||
    path === '/preview/saturn-v3' ||
    path === '/preview/saturn-v4'
  ) {
    return (
      <Suspense>
        <SaturnPreview
          refined={path !== '/preview/saturn-v1'}
          orderedSkies={
            path === '/preview/saturn-v3' || path === '/preview/saturn-v4'
          }
          showTheoStars={path !== '/preview/saturn-v4'}
        />
      </Suspense>
    )
  }

  if (path === '/preview/perspective-v1') {
    return (
      <Suspense>
        <PerspectivePreview />
      </Suspense>
    )
  }

  if (
    path === '/preview/perspective-v2' ||
    path === '/preview/perspective-v3'
  ) {
    return (
      <Suspense>
        <PerspectivePreview
          version={path === '/preview/perspective-v3' ? 'v3' : 'v2'}
        />
      </Suspense>
    )
  }
  if (path === '/preview/hero-video') {
    return <Hero videoPreview />
  }

  if (path === '/preview/hero-video-v2') {
    return <Hero videoPreview videoV2 />
  }

  if (path === '/preview/hero-intro-v2') {
    return <Hero videoPreview videoV2 vectorIntro />
  }

  if (path === '/preview/hero-intro-v3') {
    return <Hero videoPreview videoV2 vectorIntroV3 />
  }

  if (path === '/preview/hero-intro-fast-v2') {
    return <PublishedHero />
  }

  if (path === '/preview/hero-intro-fast-v3') {
    return <PublishedHero introVariant="fast-v3" />
  }

  if (path === '/preview/hero-intro-fast-v4') {
    return <PublishedHero introVariant="fast-v4" />
  }

  if (path === '/preview/hero-intro-fast-v5') {
    return <PublishedHero introVariant="fast-v5" />
  }

  if (path === '/preview/hero-intro-fast-v1') {
    return <VectorIntroV3Hero videoV2 responsive introSpeed={2} />
  }

  if (path === '/preview/hero-responsive-v1') {
    return <VectorIntroV3Hero videoV2 responsive />
  }

  if (path === '/preview/orbit-motion-v9') {
    return (
      <main>
        <Suspense>
          <OrbitMotionSpatial firstPhotoScrollEntrance={orbitMotionV9} />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v8') {
    return (
      <main>
        <Suspense>
          <OrbitMotionSpatial firstPhotoScrollEntrance={orbitMotionV8} />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v7') {
    return (
      <main>
        <Suspense>
          <OrbitMotionSpatial firstPhotoEntrance={orbitMotionV7} />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v6') {
    return (
      <main>
        <Suspense>
          <OrbitMotionSpatial />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v5') {
    return (
      <main>
        <Suspense>
          <OrbitMotionDelayedCopy />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v4') {
    return (
      <main>
        <Suspense>
          <OrbitMotionSequential />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion-v3') {
    return (
      <main>
        <Suspense>
          <OrbitMotionFull />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit-motion') {
    return (
      <main>
        <Suspense>
          <OrbitMotion />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/orbit') {
    return (
      <main>
        <Suspense>
          <OrbitPreview />
        </Suspense>
      </main>
    )
  }

  if (path === '/preview/astronomer-v2' || path === '/preview/astronomer-v3') {
    return (
      <Suspense>
        <AstronomerPreviewV2
          desktopParallax={path === '/preview/astronomer-v3'}
        />
      </Suspense>
    )
  }

  if (path === '/preview/astronomer') {
    return (
      <main>
        <Suspense>
          <AstronomerPreview />
        </Suspense>
      </main>
    )
  }

  return <Hero />
}
