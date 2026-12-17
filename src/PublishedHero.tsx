import { VectorIntroV3Hero } from './pages/VectorIntroV3Hero'
import type { HeroIntroVariant } from './lib/useVectorIntroV3'

export default function PublishedHero({
  introVariant,
}: {
  introVariant?: HeroIntroVariant
}) {
  return (
    <VectorIntroV3Hero
      videoV2
      responsive
      introSpeed={2}
      continuous
      introVariant={introVariant}
    />
  )
}
