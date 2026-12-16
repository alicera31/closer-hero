import { wordmarkPaths } from '../assets/brand/intro/wordmarkPaths'

// Full vector reconstruction of the author intro. One single SVG marks the whole
// sequence (pen stroke → ring → wordmark), so no raster sheet and no cross-fade
// between two marks are ever visible.
//
// Geometry is taken from the author assets:
//   • ring  — brand/intro/center.svg (== brand/desktop.svg), ellipse rx149 ry144,
//             stroke 38, total length normalised to 360 via pathLength
//   • word  — "PRIVATE OBSERVATORY", paths 2..20 of brand/intro/lift.svg, mapped
//             from the 416×357 lift frame into the 336×326 ring frame
const RING_LENGTH = 360

export function IntroMarkVector() {
  return (
    <div className="intro-position" aria-hidden="true">
      <div className="intro-art">
        <svg
          className="intro-svg"
          viewBox="0 0 336 326"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* The ellipse path starts at 3 o'clock and runs clockwise, so the
              growing dash reproduces the author's pen stroke: a dot at 3
              o'clock that sweeps around and closes the last 31° gap. */}
          <ellipse
            className="intro-ring"
            cx="168"
            cy="163"
            rx="149"
            ry="144"
            stroke="currentColor"
            strokeWidth="38"
            pathLength={RING_LENGTH}
            strokeDasharray={`2 ${RING_LENGTH}`}
            strokeDashoffset="0"
          />
          <g
            className="intro-word"
            fill="currentColor"
            // lift frame 416×357 → ring frame 336×326, ring lands at x 0..336
            transform={`scale(${(336 / 357).toFixed(6)} ${(326 / 357).toFixed(6)}) translate(-30 0)`}
          >
            {wordmarkPaths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
