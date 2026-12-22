import { HeroScene } from '../components/HeroScene'
import { IntroMarkVectorV3 } from '../components/IntroMarkVectorV3'
import {
  useVectorIntroV3,
  type HeroIntroVariant,
} from '../lib/useVectorIntroV3'

export function VectorIntroV3Hero({
  embedded = false,
  videoV2 = false,
  responsive = false,
  introSpeed = 1,
  continuous = false,
  introVariant,
}: {
  embedded?: boolean
  videoV2?: boolean
  responsive?: boolean
  introSpeed?: 1 | 2
  continuous?: boolean
  introVariant?: HeroIntroVariant
}) {
  const vector = useVectorIntroV3(introSpeed, continuous, introVariant)
  return (
    <HeroScene
      embedded={embedded}
      introRef={vector}
      videoV2={videoV2}
      responsive={responsive}
    >
      <IntroMarkVectorV3 />
    </HeroScene>
  )
}
