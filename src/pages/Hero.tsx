import { IntroMark } from '../components/IntroMark'
import { IntroMarkVector } from '../components/IntroMarkVector'
import { HeroScene } from '../components/HeroScene'
import { VectorIntroV3Hero } from './VectorIntroV3Hero'
import { useHeroIntro } from '../lib/useHeroIntro'
import { useVectorIntro } from '../lib/useVectorIntro'

export function Hero({
  videoPreview = false,
  videoV2 = false,
  vectorIntro = false,
  vectorIntroV3 = false,
}: {
  videoPreview?: boolean
  videoV2?: boolean
  vectorIntro?: boolean
  vectorIntroV3?: boolean
}) {
  // The v3 vector intro is the author reveal on a V2 composition.
  if (vectorIntroV3) return <VectorIntroV3Hero videoV2={videoV2} />
  // The vector intro forces the animated path on a V2 composition.
  if (vectorIntro) return <VectorAnimatedHero videoV2={videoV2} />
  // The plain video preview renders the composition with no intro running.
  if (videoPreview) return <HeroScene videoV2={videoV2} />
  return <AnimatedHero videoV2={videoV2} />
}

function AnimatedHero({ videoV2 = false }: { videoV2?: boolean }) {
  const hero = useHeroIntro()
  return (
    <HeroScene introRef={hero} videoV2={videoV2}>
      <IntroMark />
    </HeroScene>
  )
}

function VectorAnimatedHero({ videoV2 = false }: { videoV2?: boolean }) {
  const vector = useVectorIntro()
  return (
    <HeroScene introRef={vector} videoV2={videoV2}>
      <IntroMarkVector />
    </HeroScene>
  )
}
