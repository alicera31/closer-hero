import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { orbitMotionV4 as motion } from '../lib/orbitMotionV4'
import { OrbitGallery } from './OrbitGallery'
import './OrbitMotionV4.css'

gsap.registerPlugin(ScrollTrigger)

const ease = gsap.parseEase('sine.inOut')
const clamp = gsap.utils.clamp(0, 1)
const turn = 2 * Math.PI

export function OrbitMotionV4() {
  const preview = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = preview.current!
    const stage = host.querySelector<HTMLElement>('.orbit-gallery')!
    const copy = stage.querySelector<HTMLElement>('.orbit-gallery-copy')!
    const photos = Array.from(
      stage.querySelectorAll<HTMLImageElement>('.orbit-gallery-photo'),
    )
    const media = gsap.matchMedia()

    media.add(
      '(min-width: 68rem) and (prefers-reduced-motion: no-preference)',
      () => {
        host.dataset.orbitV4Active = ''
        gsap.set(photos, { xPercent: -50, yPercent: -50 })
        const progress = { value: 0 }
        const setters = photos.map((photo) => ({
          x: gsap.quickSetter(photo, 'x', 'px'),
          y: gsap.quickSetter(photo, 'y', 'px'),
          opacity: gsap.quickSetter(photo, 'opacity'),
        }))
        let angle = 0
        let radiusX = 0
        let radiusY = 0
        let started = false

        function measure() {
          const width = stage.clientWidth
          const height = stage.clientHeight
          const halfWidth =
            Math.max(...photos.map((photo) => photo.offsetWidth)) / 2
          const halfHeight =
            Math.max(...photos.map((photo) => photo.offsetHeight)) / 2
          const copyHalfWidth =
            Math.max(
              ...Array.from(
                copy.children,
                (child) => child.getBoundingClientRect().width,
              ),
            ) / 2
          const copyHalfHeight = copy.offsetHeight / 2
          radiusX = width * motion.radius.x
          radiusY = height * motion.radius.y

          // In ellipse units, two adjacent slots are one unit apart or more,
          // even if one photo is still entering from a larger radius.
          const photoClearance = Math.hypot(
            (halfWidth * 2 + motion.clearance) / radiusX,
            (halfHeight * 2 + motion.clearance) / radiusY,
          )
          const textClearance = Math.hypot(
            (copyHalfWidth + halfWidth + motion.clearance) / radiusX,
            (copyHalfHeight + halfHeight + motion.clearance) / radiusY,
          )
          const fit = Math.max(1, photoClearance, textClearance)
          radiusX *= fit
          radiusY *= fit
        }

        function render() {
          setters.forEach(({ x, y, opacity }, i) => {
            const entryProgress = progress.value - motion.entry.starts[i]
            const entry = ease(clamp(entryProgress / motion.entry.duration))
            const radius = gsap.utils.interpolate(
              motion.entry.outerRadius,
              1,
              entry,
            )
            const position =
              angle + motion.initialAngle + (turn * i) / photos.length
            x(Math.cos(position) * radiusX * radius)
            y(Math.sin(position) * radiusY * radius)
            opacity(ease(clamp(entryProgress / motion.entry.fadeDuration)))
          })
        }

        function tick(_time: number, deltaTime: number) {
          if (!started && progress.value <= 0) return
          if (started) {
            angle =
              (angle + (turn * deltaTime) / (motion.revolutionSeconds * 1000)) %
              turn
          }
          started = true
          render()
        }

        measure()
        render()
        gsap.to(progress, {
          value: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            start: motion.start,
            end: motion.end,
            scrub: motion.scrollSmoothing,
            onRefresh: () => {
              measure()
              render()
            },
          },
        })
        gsap.ticker.add(tick)
        let active = true
        void document.fonts.ready.then(() => {
          if (active) ScrollTrigger.refresh()
        })

        return () => {
          active = false
          gsap.ticker.remove(tick)
          delete host.dataset.orbitV4Active
          photos.forEach((photo) => {
            photo.style.removeProperty('transform')
            photo.style.removeProperty('opacity')
          })
        }
      },
      host,
    )

    return () => media.revert()
  }, [])

  return (
    <div className="orbit-v4 bg-white" ref={preview}>
      <OrbitGallery />
    </div>
  )
}
