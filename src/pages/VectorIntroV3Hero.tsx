import { HeroScene } from '../components/HeroScene'
import { IntroMarkVectorV3 } from '../components/IntroMarkVectorV3'
import { useVectorIntroV3 } from '../lib/useVectorIntroV3'

export function VectorIntroV3Hero({
  videoV2 = false,
  responsive = false,
}: {
  videoV2?: boolean
  responsive?: boolean
}) {
  const vector = useVectorIntroV3()
  return (
    <HeroScene introRef={vector} videoV2={videoV2} responsive={responsive}>
      <IntroMarkVectorV3 />
    </HeroScene>
  )
}
