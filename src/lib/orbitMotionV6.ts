import { orbitMotionV5 } from './orbitMotionV5'

export const orbitMotionV6 = {
  riseSpeed: orbitMotionV5.riseSpeed,
  revolutionSeconds: orbitMotionV5.revolutionSeconds,
  radius: orbitMotionV5.radius,
  clearance: orbitMotionV5.clearance,
  // photo-02 (second clockwise slot) opens at the top of the orbit, centered.
  firstPhotoIndex: 1,
  firstPhotoAngle: -Math.PI / 2,
} as const
