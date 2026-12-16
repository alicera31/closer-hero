// Scroll fractions and orbit geometry for the Desktop preview.
export const orbitMotionV3 = {
  start: 'top 40%',
  end: 'bottom 24%',
  scrollSmoothing: 0.45,
  revolutionSeconds: 42,
  // photo-02 starts at the lower center. Angles increase clockwise.
  initialAngle: Math.PI / 6,
  radius: { x: 0.26, y: 0.36 },
  clearance: 24,
  entry: {
    starts: [0.075, 0, 0.075, 0.15, 0.22, 0.15],
    duration: 0.18,
    fadeDuration: 0.115,
    outerRadius: 1.33,
  },
  exit: { start: 0.61, clearance: 48 },
} as const
