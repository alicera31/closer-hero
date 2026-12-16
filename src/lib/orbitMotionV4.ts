// The start offsets follow photo-02 → photo-03 → … → photo-06 → photo-01.
// Offsets and durations are fractions of the entrance scroll range.
export const orbitMotionV4 = {
  start: 'top 40%',
  end: 'top 8%',
  scrollSmoothing: 0.4,
  revolutionSeconds: 42,
  initialAngle: Math.PI / 6,
  radius: { x: 0.26, y: 0.36 },
  clearance: 24,
  entry: {
    starts: [0.6, 0, 0.12, 0.24, 0.36, 0.48],
    duration: 0.36,
    fadeDuration: 0.28,
    outerRadius: 1.33,
  },
} as const
