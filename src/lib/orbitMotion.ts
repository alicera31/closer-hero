// Figma shows the first photo entering at the bottom center and the orbit
// expanding on exit. The numeric path and scroll weights are test values.
export const orbitMotion = {
  scrollViewportHeights: 3,
  scrubSeconds: 0.55,
  radius: { x: 0.26, y: 0.33 }, // Fractions of the pinned scene's width and height.
  startAngle: 90, // Screen coordinates: right = 0°, down = 90°.
  endAngle: 450,
  entry: { end: 0.23, angleStartsAt: 0.1, clearance: 32 },
  exit: { start: 0.72, clearance: 48 },
} as const
