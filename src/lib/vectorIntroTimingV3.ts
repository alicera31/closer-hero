// Длительности в секундах. Первые шесть этапов занимают 7,4 с.
export const vectorIntroTimingV3 = {
  pen: 1.1, // stage 2
  holdA: 0.3, // hold before the name
  wordAppear: 0.8, // stage 3
  holdB: 0.2, // hold
  holdMark: 0.8, // the name stands inside the closed circle
  openC: 0.9, // stage 4
  holdD: 0.2, // hold, name still motionless
  slide: 1.4, // stage 5
  rotate: 1.2, // stage 6
  holdC: 0.5, // hold after the turn
  wordSlide: 148, // середина надписи приходится на проём кольца
  flightDuration: 2.2,
  videoDelay: 0,
  videoDuration: 2.2,
  pauseAfterLanding: 0.4,

  // Menu / headline / button cascade — identical to the approved Hero intro.
  pairDuration: 0.52,
  secondPairInterval: 0.43,
  thirdPairInterval: 0.43,
  pauseBeforeLines: 0.16,
  lineDuration: 0.78,
  lineInterval: 0.16,
  buttonDelayAfterLastLineStart: 0.42,
  buttonDuration: 0.72,
} as const
