import { orbitMotionV4 } from './orbitMotionV4'

export const orbitMotionV5 = {
  // Reuse the tested desktop orbit and the six-photo entrance order.
  ...orbitMotionV4,
  riseSpeed: 0.7,
  revealViewportDistance: 0.52,
  photoPhase: 0.62,
  title: { start: 0.68, duration: 0.14 },
  subtitle: { delayAfterTitle: 0.035, duration: 0.12 },
} as const
