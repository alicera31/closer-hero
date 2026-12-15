import closedRing from '../assets/brand/intro/center.svg'
import { wordmarkPaths } from '../assets/brand/intro/wordmarkPaths'

export function IntroMarkVectorV3() {
  return (
    <div className="intro-position" aria-hidden="true">
      <div className="intro-art">
        <svg
          className="intro3-svg"
          viewBox="0 0 331.206 322.005"
          preserveAspectRatio="none"
          fill="white"
        >
          <defs>
            <mask
              id="intro3-ink"
              maskUnits="userSpaceOnUse"
              x="-10"
              y="-10"
              width="360"
              height="350"
            >
              <circle
                className="intro3-pen"
                cx="165.603"
                cy="161.002"
                r="148"
                fill="none"
                stroke="white"
                strokeWidth="80"
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            </mask>
            <clipPath id="intro3-aperture">
              {/* Вершина выреза лежит на пересечении двух торцов из open.svg. */}
              <polygon
                className="intro3-gap"
                points="-10,-10 400,-10 400,161.002 221.4,161.002 400,161.002 400,340 -10,340"
              />
            </clipPath>
            <clipPath id="intro3-reveal">
              <rect
                className="intro3-reveal"
                x="-150"
                y="0"
                width="300"
                height="0"
              />
            </clipPath>
          </defs>
          <g className="intro3-comp">
            <image
              href={closedRing}
              width="331.206"
              height="322.005"
              preserveAspectRatio="none"
              mask="url(#intro3-ink)"
              clipPath="url(#intro3-aperture)"
            />
            <g transform="translate(165.603 161.002)">
              <g className="intro3-slide">
                <g clipPath="url(#intro3-reveal)">
                  <g className="intro3-word">
                    <g transform="rotate(45)">
                      {wordmarkPaths.map((d, i) => (
                        <path key={i} d={d} />
                      ))}
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
