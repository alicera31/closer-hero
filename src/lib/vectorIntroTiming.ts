// Vector reconstruction of the author intro GIF.
//
// Facts taken from the original sprite sheet (brand/intro/reveal.png, 66 frames):
//   • base exposure 10 (0.1s per frame) => 66 × 0.1 = 6.6s
//   • author's expressive holds on frame 12 (+0.2s), frame 21 (+0.1s),
//     frame 65 (+0.5s) => 6.6 + 0.2 + 0.1 + 0.5 = 7.4s total
// The phases below reproduce the frame sequence that the sheet shows:
//   frames 0–7   pen draws the open ring from a dot at 3 o'clock
//   frames 7–12  the last 31° gap closes into a full ring
//   frame  12    hold (author pause)
//   frames 13–21 first letters of "PRIVATE" appear
//   frame  21    hold (author pause)
//   frames 22–65 remaining letters appear along the diagonal up to the right
//   frame  65    hold (author pause) — the finished lockup
export const vectorIntroTiming = {
  arcSweep: 0.8, // frames 0–7
  gapClose: 0.4, // frames 7–12
  holdA: 0.3, // frame 12 hold
  wordIn1: 0.8, // frames 13–21
  holdB: 0.2, // frame 21 hold
  wordIn2: 4.3, // frames 22–65
  holdC: 0.6, // frame 65 hold

  authorDuration: 7.4, // arcSweep+gapClose+holdA+wordIn1+holdB+wordIn2+holdC

  // The wordmark leaves as the mark flies to the header; the header mark is the
  // plain brand ring, so the flying mark stays clean and continuous.
  wordmarkFade: 0.5,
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
