// Секунды. Монтаж следующих фаз пересчитывается из длительностей и пауз.
export const introTiming = {
  authorDuration: 7.4,
  vectorBlend: 0.5, // внутри выдержки последнего кадра GIF
  closeDuration: 1.05,
  flightDuration: 2.2,
  videoDelay: 0,
  videoDuration: 2.2,
  pauseAfterLanding: 0.4,
  pairDuration: 0.52,
  secondPairInterval: 0.43,
  thirdPairInterval: 0.43,
  pauseBeforeLines: 0.16,
  lineDuration: 0.78,
  lineInterval: 0.16,
  buttonDelayAfterLastLineStart: 0.42,
  buttonDuration: 0.72,
} as const

// Исходные выдержки GIF в сотых долях секунды.
const frameEnds: number[] = []
let elapsed = 0
for (let frame = 0; frame < 66; frame++) {
  elapsed += frame === 12 ? 30 : frame === 21 ? 20 : frame === 65 ? 60 : 10
  frameEnds.push(elapsed)
}

export function authorFrame(progress: number) {
  const time = progress * elapsed
  const index = frameEnds.findIndex((end) => time < end)
  return index < 0 ? frameEnds.length - 1 : index
}
