// Figma 426:3227–3406 — рамка и три положения слоя «Астроном 2» на Desktop.
export const portraitStoryboard = {
  frame: { x: 512, y: 475, width: 900, height: 1201 },
  close: { x: 137, y: -156, width: 1825, height: 2576 },
  middle: { x: 420, y: 326, width: 1201, height: 1695 },
  wide: { x: 512, y: 423, width: 900, height: 1271 },
  initialShade: 0.4,
  approvedShade: 0.2,
  // 413:1800, 426:3487, 426:3488. Two nested 50% alpha values.
  starsOpacity: 0.25,
  starsScales: [1920 / 1920, 2102 / 1920, 3258 / 1920],
  nameOffset: 20, // 426:3385–3386 relative to 426:3410–3411
  quoteOffset: 50, // 426:3382 relative to 426:3407
} as const

// Test values. Timeline positions and durations are relative scroll weights.
export const astronomerMotion = {
  scrub: 0.45,
  ease: 'sine.inOut',
  title: {
    start: 'clamp(top 91%)',
    end: 'clamp(top 23%)',
    shift: 32,
    minimumScroll: 0.18,
  },
  portrait: {
    start: 'clamp(top 94%)',
    end: 'clamp(center 45%)',
    reveal: 0.25,
    maskDuration: 0.38,
    middle: 0.42,
    wide: 0.77,
    settle: 0.23,
    compactCropStrength: 0.65,
    parallax: 18,
  },
  name: {
    start: 'clamp(top 93%)',
    end: 'clamp(top 55%)',
    shiftPercent: 30,
    minimumScroll: 0.22,
    compactOffset: 0.6,
  },
  quote: {
    start: 'clamp(top 96%)',
    end: 'clamp(top 62%)',
    compactOffset: 0.6,
  },
  drift: {
    start: 'clamp(top 68%)',
    end: 'clamp(bottom 60%)',
    picture: -16,
    name: 12,
    quote: 22,
  },
  stars: {
    holdUntil: 'clamp(bottom 95%)',
    end: 'bottom bottom',
    tailViewportRatio: 0.65,
    motionStart: 0.08,
    middle: 0.61,
    cover: 0.82,
    fadeStart: 0.48,
    middleY: 32,
    finalY: 0,
  },
} as const
