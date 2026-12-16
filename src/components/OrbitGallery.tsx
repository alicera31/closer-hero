import type { CSSProperties } from 'react'
import group from '../assets/orbit/photo-01.png'
import terrace from '../assets/orbit/photo-02.png'
import hands from '../assets/orbit/photo-03.png'
import walkway from '../assets/orbit/photo-04.png'
import skyChart from '../assets/orbit/photo-05.png'
import telescope from '../assets/orbit/photo-06.png'
import './OrbitGallery.css'

// The six static image frames in Figma, in desktop, tablet and mobile order.
const layouts = {
  desktop: { width: 1920, height: 1080 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
} as const

type Frame = readonly [x: number, y: number, width: number, height: number]
type Layout = keyof typeof layouts

const photos: { src: string; alt: string; frames: Record<Layout, Frame> }[] = [
  {
    src: group,
    alt: 'The astronomer points out the night sky to two guests',
    frames: {
      desktop: [828, 94, 264, 192],
      tablet: [276, 80, 257, 180],
      mobile: [292, 174, 132, 88],
    },
  },
  {
    src: terrace,
    alt: 'A guest looks out at the Milky Way from the terrace',
    frames: {
      desktop: [1322, 286, 196, 269],
      tablet: [574, 294, 149, 217],
      mobile: [319, 393, 83, 125],
    },
  },
  {
    src: hands,
    alt: 'Hands adjust the telescope',
    frames: {
      desktop: [1168, 696, 252, 185],
      tablet: [543, 650, 204, 149],
      mobile: [170.8, 540.35, 83, 102],
    },
  },
  {
    src: walkway,
    alt: 'Two guests walk toward the observatory dome',
    frames: {
      desktop: [793, 768, 214, 225],
      tablet: [276, 724, 195, 220],
      mobile: [-22.38, 517.54, 115, 116],
    },
  },
  {
    src: skyChart,
    alt: 'The astronomer and guests study a star chart',
    frames: {
      desktop: [440, 659, 223, 222],
      tablet: [30, 580, 182, 214],
      mobile: [-56, 301.64, 116, 139],
    },
  },
  {
    src: telescope,
    alt: 'A guest looks through the telescope',
    frames: {
      desktop: [440, 230, 184, 242],
      tablet: [43, 216, 152, 217],
      mobile: [105, 108, 90, 132],
    },
  },
]

function photoStyle(frames: Record<Layout, Frame>): CSSProperties {
  return Object.fromEntries(
    Object.entries(layouts).flatMap(([layout, { width, height }]) => {
      const [x, y, photoWidth, photoHeight] = frames[layout as Layout]
      return [
        [`--${layout}-x`, `${(100 * x) / width}%`],
        [`--${layout}-y`, `${(100 * y) / height}%`],
        [`--${layout}-w`, `${(100 * photoWidth) / width}%`],
        [`--${layout}-ratio`, `${photoWidth} / ${photoHeight}`],
      ]
    }),
  ) as CSSProperties
}

export function OrbitGallery({
  motionPreview = false,
}: {
  motionPreview?: boolean
}) {
  const visiblePhotos = motionPreview
    ? photos.filter(({ src }) => src === terrace)
    : photos
  return (
    <section
      className="bg-white text-black"
      aria-labelledby="orbit-gallery-title"
    >
      <div className="orbit-gallery">
        <div className="orbit-gallery-copy">
          <h1 id="orbit-gallery-title">
            Your night of
            <br />
            discovery
          </h1>
          <p>
            Look closer. Ask questions.
            <br />
            See the sky differently.
          </p>
        </div>
        {visiblePhotos.map(({ src, alt, frames }) => (
          <img
            key={src}
            className="orbit-gallery-photo"
            src={src}
            alt={alt}
            style={photoStyle(frames)}
          />
        ))}
      </div>
    </section>
  )
}
