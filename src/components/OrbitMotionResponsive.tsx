import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { orbitMotionV6 as motion } from '../lib/orbitMotionV6'
import { orbitMotionV9 as entrance } from '../lib/orbitMotionV9'
import { OrbitGallery } from './OrbitGallery'
import './OrbitMotionResponsive.css'

const turn = 2 * Math.PI
// photo-02 first, then the neighboring slots on both sides, then the far slot.
const entryGroup = [1, 0, 1, 2, 3, 2]
const groupOffsets = [0, 0.44, 1.26, 1.75]
const clampProgress = gsap.utils.clamp(0, 1)
const wrapAngle = gsap.utils.wrap(-Math.PI, Math.PI)

export function OrbitMotionResponsive() {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = ref.current!
    const stage = host.querySelector<HTMLElement>('.orbit-gallery')!
    const copy = stage.querySelector<HTMLElement>('.orbit-gallery-copy')!
    const photos = [
      ...stage.querySelectorAll<HTMLImageElement>('.orbit-gallery-photo'),
    ]
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        host.dataset.orbitResponsiveActive = ''
        gsap.set(photos, { xPercent: -50, yPercent: -50 })
        const moveStage = gsap.quickSetter(stage, 'y', 'px')
        const firstPhoto = photos[motion.firstPhotoIndex]
        const scaleFirstX = gsap.quickSetter(firstPhoto, 'scaleX')
        const scaleFirstY = gsap.quickSetter(firstPhoto, 'scaleY')
        const frames = photos.map((photo) => ({
          photo,
          x: gsap.quickSetter(photo, 'x', 'px'),
          y: gsap.quickSetter(photo, 'y', 'px'),
          width: 0,
          height: 0,
          visible: true,
          entryAngle: 0,
        }))
        let viewport = 0
        let copyCenter = 0
        let openingCenter = 0
        let firstInset = 0
        let radiusX = 0
        let radiusY = 0
        let entryDepth = 0
        let travelled = 0
        let angle = 0
        let inView = false
        let scrollFrame = 0

        function render() {
          const firstHeight = frames[motion.firstPhotoIndex].height
          const growth = clampProgress((travelled - firstInset) / firstHeight)
          const remaining = (1 - growth) ** 2
          const scale = 1 - (1 - entrance.initialScale) * remaining
          scaleFirstX(scale)
          scaleFirstY(scale)

          frames.forEach((frame, index) => {
            const group = entryGroup[index]
            const entryAt = firstInset + groupOffsets[group] * entryDepth
            const entryTravel = travelled - entryAt
            const visible = entryTravel > 0
            const position =
              angle +
              motion.firstPhotoAngle +
              (turn * (index - motion.firstPhotoIndex)) / frames.length
            if (visible !== frame.visible) {
              frame.visible = visible
              frame.photo.style.visibility = visible ? '' : 'hidden'
              if (visible && group !== 0) {
                const edgeY = entryAt - openingCenter + frame.height / 2
                const rightArc = Math.asin(
                  gsap.utils.clamp(-1, 1, edgeY / radiusY),
                )
                const leftArc = Math.PI - rightArc
                const rightOffset = wrapAngle(rightArc - position)
                const leftOffset = wrapAngle(leftArc - position)
                frame.entryAngle =
                  index === 0 || index === 5
                    ? leftOffset
                    : index === 4 &&
                        Math.abs(leftOffset) < Math.abs(rightOffset)
                      ? leftOffset
                      : rightOffset
              }
            }
            if (!visible) return

            if (group === 0) {
              // Use the approved leading-edge alignment and ease out the upward boost.
              const upperArc = clampProgress((-Math.sin(position) - 0.7) / 0.25)
              const weight = upperArc ** 2 * (3 - 2 * upperArc)
              frame.x(Math.cos(position) * radiusX)
              frame.y(
                Math.sin(position) * radiusY -
                  ((frame.height * (1 - scale)) / 2 +
                    firstHeight * growth * entrance.boost * remaining) *
                    weight,
              )
              return
            }

            // Join the ellipse at the lower viewport edge. Easing the angular
            // offset keeps the entry on the arc, clear of the central text.
            const progress = clampProgress(entryTravel / (frame.height * 0.7))
            const blend = progress ** 2 * (3 - 2 * progress)
            const arc = position + frame.entryAngle * (1 - blend)
            frame.x(Math.cos(arc) * radiusX)
            frame.y(Math.sin(arc) * radiusY)
          })
        }

        function readScroll() {
          const { top, bottom } = host.getBoundingClientRect()
          const distance = Math.max(0, viewport - top)
          travelled = distance * motion.riseSpeed
          moveStage(openingCenter - copyCenter + distance - travelled)
          inView = top < viewport && bottom > 0
          if (travelled <= firstInset) angle = 0
          render()
        }

        function onScroll() {
          if (scrollFrame) return
          scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0
            readScroll()
          })
        }

        function refresh() {
          viewport = document.documentElement.clientHeight
          copyCenter = copy.offsetTop
          const width = stage.clientWidth
          const height = stage.clientHeight
          const tablet = matchMedia('(min-width: 38rem)').matches
          const shortLandscape = matchMedia(
            '(orientation: landscape) and (max-height: 32rem)',
          ).matches
          radiusX = width * (tablet || shortLandscape ? 0.36 : 0.49)
          radiusY = height * (shortLandscape ? 0.35 : tablet ? 0.32 : 0.26)
          const clearance = tablet && !shortLandscape ? 12 : 8
          const text = [...copy.children] as HTMLElement[]

          frames.forEach((frame) => {
            frame.width = frame.photo.offsetWidth
            frame.height = frame.photo.offsetHeight
          })

          let fit = 1
          frames.forEach((frame, index) => {
            const neighbor = frames[(index + 1) % frames.length]
            fit = Math.max(
              fit,
              Math.hypot(
                ((frame.width + neighbor.width) / 2 + clearance) / radiusX,
                ((frame.height + neighbor.height) / 2 + clearance) / radiusY,
              ),
            )
            for (const line of text) {
              const textEdge = Math.max(
                Math.abs(line.offsetTop - copy.offsetHeight / 2),
                Math.abs(
                  line.offsetTop + line.offsetHeight - copy.offsetHeight / 2,
                ),
              )
              fit = Math.max(
                fit,
                Math.hypot(
                  ((frame.width + line.offsetWidth) / 2 + clearance) / radiusX,
                  (frame.height / 2 + textEdge + clearance) / radiusY,
                ),
              )
            }
          })
          radiusX *= fit
          radiusY *= fit

          firstInset = viewport * 0.03
          openingCenter =
            radiusY + frames[motion.firstPhotoIndex].height / 2 + firstInset
          // End at the reference's copy center, with no scroll-only tail.
          const finalCenter = (copyCenter / height) * viewport
          const totalRise = viewport + openingCenter - finalCenter
          const settleTravel =
            Math.max(...frames.map(({ height }) => height)) * 0.7
          entryDepth = Math.min(
            radiusY,
            (totalRise - firstInset - settleTravel) / groupOffsets.at(-1)!,
          )
          const sectionHeight = totalRise / motion.riseSpeed
          host.style.setProperty(
            '--orbit-responsive-height',
            `${sectionHeight}px`,
          )
          stage.style.setProperty(
            '--orbit-responsive-center',
            `${copyCenter}px`,
          )
          readScroll()
        }

        function tick(_time: number, delta: number) {
          if (!inView || travelled <= firstInset) return
          angle =
            (angle + (turn * delta) / (motion.revolutionSeconds * 1000)) % turn
          render()
        }

        refresh()
        const resize = new ResizeObserver(refresh)
        resize.observe(stage)
        resize.observe(copy)
        window.addEventListener('resize', refresh)
        window.addEventListener('scroll', onScroll, { passive: true })
        gsap.ticker.add(tick)

        return () => {
          resize.disconnect()
          window.removeEventListener('resize', refresh)
          window.removeEventListener('scroll', onScroll)
          cancelAnimationFrame(scrollFrame)
          gsap.ticker.remove(tick)
          delete host.dataset.orbitResponsiveActive
          host.style.removeProperty('--orbit-responsive-height')
          stage.style.removeProperty('--orbit-responsive-center')
          stage.style.removeProperty('transform')
          for (const photo of photos) {
            photo.style.removeProperty('visibility')
            photo.style.removeProperty('transform')
          }
        }
      },
      host,
    )

    return () => media.revert()
  }, [])

  return (
    <div className="orbit-responsive" ref={ref}>
      <OrbitGallery />
    </div>
  )
}
