export const orbitMotionV8 = {
  // Settle onto the original orbit after this many first-photo heights.
  travelInPhotoHeights: 1,
  // Initial vertical speed is 1 + boost times the composition's speed.
  boost: 2.25,
} as const
