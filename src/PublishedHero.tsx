import { VectorIntroV3Hero } from './pages/VectorIntroV3Hero'
import type { HeroIntroVariant } from './lib/useVectorIntroV3'

export default function PublishedHero({
  embedded,
  introVariant,
}: {
  embedded?: boolean
  introVariant?: HeroIntroVariant
}) {
  return (
    <VectorIntroV3Hero
      embedded={embedded}
      videoV2
      responsive
      introSpeed={2}
      continuous
      introVariant={introVariant}
    />
  )
}
