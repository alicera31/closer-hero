import { HeroScene } from '../components/HeroScene'
import { IntroMarkVectorV3 } from '../components/IntroMarkVectorV3'
import { useVectorIntroV3 } from '../lib/useVectorIntroV3'

export function VectorIntroV3Hero({
  videoV2 = false,
  responsive = false,
  introSpeed = 1,
  continuous = false,
}: {
  videoV2?: boolean
  responsive?: boolean
  introSpeed?: 1 | 2
  continuous?: boolean
}) {
  const vector = useVectorIntroV3(introSpeed, continuous)
  return (
    <HeroScene introRef={vector} videoV2={videoV2} responsive={responsive}>
      <IntroMarkVectorV3 />
    </HeroScene>
  )
}
