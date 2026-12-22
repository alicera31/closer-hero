import { useContext, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { mobileLayout } from '../lib/mobileLayout'
import {
  createOrbitPace,
  OrbitInteractiveContext,
} from '../lib/orbitInteraction'
import { orbitMotionV6 as motion } from '../lib/orbitMotionV6'
import { OrbitGallery } from './OrbitGallery'
import './OrbitMotionResponsive.css'

const turn = 2 * Math.PI

export function OrbitMotionResponsive() {
  const ref = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLSpanElement>(null)
  const interactive = useContext(OrbitInteractiveContext)

  useLayoutEffect(() => {
    const host = ref.current!
    const viewportGuide = viewportRef.current!
    const stage = host.querySelector<HTMLElement>('.orbit-gallery')!
    const copy = stage.querySelector<HTMLElement>('.orbit-gallery-copy')!
    const polishedOrbit = host.closest('[data-final-polish]')
      ? host.closest<HTMLElement>('.orbit-integrated')
      : null
    const photos = [
      ...stage.querySelectorAll<HTMLElement>('.orbit-gallery-photo'),
    ]
    const media = gsap.matchMedia()

    media.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        ...(polishedOrbit && { mobile: mobileLayout }),
      },
      ({ conditions }) => {
        if (!conditions?.animated) return
        host.dataset.orbitResponsiveActive = ''
        gsap.set(photos, {
          xPercent: -50,
          yPercent: -50,
          scale: 1,
          ...(conditions.mobile && { force3D: false }),
        })
        const frames = photos.map((photo, index) => ({
          setX: gsap.quickSetter(photo, 'x', 'px'),
          setY: gsap.quickSetter(photo, 'y', 'px'),
          setScaleX: gsap.quickSetter(photo, 'scaleX'),
          setScaleY: gsap.quickSetter(photo, 'scaleY'),
          slot:
            motion.firstPhotoAngle +
            (turn * (index - motion.firstPhotoIndex)) / photos.length,
        }))
        let radiusX = 0
        let radiusY = 0
        let angle = 0

        function render() {
          frames.forEach(({ setX, setY, slot }) => {
            const position = angle + slot
            setX(Math.cos(position) * radiusX)
            setY(Math.sin(position) * radiusY)
          })
        }

        function refresh() {
          const viewport = viewportGuide.clientHeight
          const copyCenter = copy.offsetTop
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

          // Scale the images around their centers and measure the original orbit geometry.
          const scale = Number(
            getComputedStyle(host).getPropertyValue(
              '--orbit-responsive-photo-scale',
            ),
          )
          frames.forEach(({ setScaleX, setScaleY }) => {
            setScaleX(scale)
            setScaleY(scale)
          })
          const sizes = photos.map((photo) => ({
            width: photo.offsetWidth,
            height: photo.offsetHeight,
          }))

          let fit = 1
          sizes.forEach((frame, index) => {
            const neighbor = sizes[(index + 1) % sizes.length]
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

          // Leave the orbit below the fold at entry and retain the final copy alignment.
          const largestHalfHeight =
            Math.max(...sizes.map(({ height }) => height)) / 2
          const openingCenter = radiusY + largestHalfHeight + viewport * 0.03
          const finalCenter = (copyCenter / height) * viewport
          const lead = openingCenter - copyCenter
          const sectionHeight = viewport + openingCenter - finalCenter
          host.style.setProperty(
            '--orbit-responsive-height',
            `${sectionHeight}px`,
          )
          host.style.setProperty(
            '--orbit-responsive-gap-difference',
            `${sectionHeight - height - 2 * lead}px`,
          )
          stage.style.setProperty(
            '--orbit-responsive-center',
            `${copyCenter}px`,
          )
          stage.style.setProperty('--orbit-responsive-lead', `${lead}px`)
          if (polishedOrbit) {
            const selectionScale = Number(
              getComputedStyle(stage).getPropertyValue(
                '--orbit-selection-scale',
              ),
            )
            const extent = radiusY + largestHalfHeight * scale * selectionScale
            polishedOrbit.style.setProperty(
              '--orbit-photo-gap-start',
              `${openingCenter - extent}px`,
            )
            polishedOrbit.style.setProperty(
              '--orbit-photo-gap-end',
              `${sectionHeight - openingCenter - extent}px`,
            )
          }
          render()
        }

        const orbitDelta = interactive ? createOrbitPace(stage) : null
        function tick(_time: number, delta: number) {
          const frameDelta = Math.min(delta, 50)
          const angleDelta = orbitDelta?.(frameDelta) ?? frameDelta
          angle =
            (angle + (turn * angleDelta) / (motion.revolutionSeconds * 1000)) %
            turn
          render()
        }

        refresh()
        const resize = new ResizeObserver(refresh)
        resize.observe(stage)
        resize.observe(copy)
        resize.observe(viewportGuide)
        const visibility = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) gsap.ticker.add(tick)
          else gsap.ticker.remove(tick)
        })
        visibility.observe(host)

        return () => {
          resize.disconnect()
          visibility.disconnect()
          gsap.ticker.remove(tick)
          delete host.dataset.orbitResponsiveActive
          host.style.removeProperty('--orbit-responsive-height')
          host.style.removeProperty('--orbit-responsive-gap-difference')
          stage.style.removeProperty('--orbit-responsive-center')
          stage.style.removeProperty('--orbit-responsive-lead')
          polishedOrbit?.style.removeProperty('--orbit-photo-gap-start')
          polishedOrbit?.style.removeProperty('--orbit-photo-gap-end')
        }
      },
      host,
    )

    return () => media.revert()
  }, [interactive])

  return (
    <div className="orbit-responsive" ref={ref}>
      <span
        ref={viewportRef}
        className="orbit-responsive-viewport"
        aria-hidden="true"
      />
      <OrbitGallery />
    </div>
  )
}
