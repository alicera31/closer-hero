import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { orbitMotion as config } from '../lib/orbitMotion'
import { OrbitGallery } from './OrbitGallery'

gsap.registerPlugin(ScrollTrigger)

const smooth = gsap.parseEase('sine.inOut')
const toRadians = Math.PI / 180

export function OrbitMotionPreview() {
  const preview = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = preview.current!
    const stage = host.querySelector<HTMLElement>('.orbit-gallery')!
    const photo = host.querySelector<HTMLImageElement>('.orbit-gallery-photo')!
    const media = gsap.matchMedia()

    media.add(
      '(min-width: 68rem) and (prefers-reduced-motion: no-preference)',
      () => {
        stage.dataset.orbitAnimated = ''
        const setX = gsap.quickSetter(photo, 'x', 'px')
        const setY = gsap.quickSetter(photo, 'y', 'px')
        const progress = { value: 0 }
        // Measure only on setup and refresh, outside the scroll-driven render.
        let radiusX: number
        let radiusY: number
        let entryScale: number
        let exitScale: number

        function measure() {
          const { clientWidth: width, clientHeight: height } = stage
          radiusX = width * config.radius.x
          radiusY = height * config.radius.y
          const edgeScale = (angle: number, clearance: number) => {
            const x = Math.abs(radiusX * Math.cos(angle * toRadians))
            const y = Math.abs(radiusY * Math.sin(angle * toRadians))
            return Math.min(
              (width / 2 + photo.offsetWidth / 2 + clearance) / x,
              (height / 2 + photo.offsetHeight / 2 + clearance) / y,
            )
          }
          entryScale = Math.max(
            1,
            edgeScale(config.startAngle, config.entry.clearance),
          )
          exitScale = Math.max(
            1,
            edgeScale(config.endAngle, config.exit.clearance),
          )
        }

        function render() {
          const t = progress.value
          const entry = smooth(gsap.utils.clamp(0, 1, t / config.entry.end))
          const exit = smooth(
            gsap.utils.clamp(
              0,
              1,
              (t - config.exit.start) / (1 - config.exit.start),
            ),
          )
          const turn = smooth(
            gsap.utils.clamp(
              0,
              1,
              (t - config.entry.angleStartsAt) /
                (1 - config.entry.angleStartsAt),
            ),
          )
          const angle =
            gsap.utils.interpolate(config.startAngle, config.endAngle, turn) *
            toRadians
          const radius =
            gsap.utils.interpolate(entryScale, 1, entry) +
            (exitScale - 1) * exit
          setX(Math.cos(angle) * radiusX * radius)
          setY(Math.sin(angle) * radiusY * radius)
        }

        measure()
        render()
        gsap.to(progress, {
          value: 1,
          ease: 'none',
          onUpdate: render,
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: () => `+=${stage.clientHeight * config.scrollViewportHeights}`,
            pin: true,
            scrub: config.scrubSeconds,
            onRefresh: () => {
              measure()
              render()
            },
          },
        })

        return () => {
          delete stage.dataset.orbitAnimated
          photo.style.removeProperty('transform')
        }
      },
      host,
    )

    return () => media.revert()
  }, [])

  return (
    <div ref={preview}>
      <OrbitGallery motionPreview />
    </div>
  )
}
