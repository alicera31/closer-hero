import { orbitMotionV8 } from './orbitMotionV8'

export const orbitMotionV9 = {
  ...orbitMotionV8,
  // The reference shows a smaller first image during entry. The approved
  // image dimensions resume at the same handoff as the upward boost.
  initialScale: 0.65,
} as const
