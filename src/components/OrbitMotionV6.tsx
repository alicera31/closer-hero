import { useContext, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import {
  createOrbitPace,
  OrbitInteractiveContext,
  tickVisibleOrbit,
} from '../lib/orbitInteraction'
import { orbitMotionV6 as motion } from '../lib/orbitMotionV6'
import { OrbitGallery } from './OrbitGallery'
import './OrbitMotionV6.css'

const turn = 2 * Math.PI

type FirstPhotoEntrance = {
  firstPhotoEntryMs: number
  firstPhotoLaunchVisibility: number
}

type ScrollEntrance = {
  travelInPhotoHeights: number
  boost: number
  initialScale?: number
}

type ViewportHandoff = {
  firstPhotoInset: number
  firstFrameTravel: number
  secondFrameTravel: number
} & (
  | { secondFrameTitleTop: number }
  | { secondFramePhotoInset: number; finalCopyCenter: number }
)

export function OrbitMotionV6({
  firstPhotoEntrance,
  firstPhotoScrollEntrance,
  scrollFromSection = false,
  viewportHandoff,
}: {
  firstPhotoEntrance?: FirstPhotoEntrance
  firstPhotoScrollEntrance?: ScrollEntrance
  scrollFromSection?: boolean
  viewportHandoff?: ViewportHandoff
}) {
  const preview = useRef<HTMLDivElement>(null)
  const interactive = useContext(OrbitInteractiveContext)

  useLayoutEffect(() => {
    const host = preview.current!
    const stage = host.querySelector<HTMLElement>('.orbit-gallery')!
    const copy = stage.querySelector<HTMLElement>('.orbit-gallery-copy')!
    const photos = Array.from(
      stage.querySelectorAll<HTMLElement>('.orbit-gallery-photo'),
    )
    const media = gsap.matchMedia()

    media.add(
      '(min-width: 68rem) and (prefers-reduced-motion: no-preference)',
      () => {
        host.dataset.orbitV6Active = ''
        gsap.set(photos, { xPercent: -50, yPercent: -50 })
        const setStageY = gsap.quickSetter(stage, 'y', 'px')
        let viewportEntryOffset = 0
        let handoffRise = 0
        let scrollDistance = 0
        const updateRise = () => {
          scrollDistance = scrollFromSection
            ? Math.max(
                0,
                viewportEntryOffset - host.getBoundingClientRect().top,
              )
            : window.scrollY
          let rise = scrollDistance * motion.riseSpeed
          if (viewportHandoff) {
            const start = viewportEntryOffset * viewportHandoff.firstFrameTravel
            const end = viewportEntryOffset * viewportHandoff.secondFrameTravel
            const progress = gsap.utils.clamp(
              0,
              1,
              (scrollDistance - start) / (end - start),
            )
            rise += handoffRise * progress ** 2 * (3 - 2 * progress)
          }
          setStageY(scrollDistance - rise)
        }
        const setters = photos.map((photo) => ({
          x: gsap.quickSetter(photo, 'x', 'px'),
          y: gsap.quickSetter(photo, 'y', 'px'),
        }))
        let angle = 0
        let radiusX = 0
        let radiusY = 0
        let launchDistance = 0
        let launchElapsed = 0
        let launched = false
        let scrollEntryStart = 0
        let scrollEntryTravel = 0
        let firstHalfHeight = 0
        const initialScale = firstPhotoScrollEntrance?.initialScale
        const setFirstScale =
          initialScale === undefined
            ? undefined
            : [
                gsap.quickSetter(photos[motion.firstPhotoIndex], 'scaleX'),
                gsap.quickSetter(photos[motion.firstPhotoIndex], 'scaleY'),
              ]

        function scrollEntranceOffset(position: number) {
          if (!firstPhotoScrollEntrance) return 0
          const travelled = scrollDistance * motion.riseSpeed - scrollEntryStart
          const progress = gsap.utils.clamp(0, 1, travelled / scrollEntryTravel)
          const remaining = 1 - progress
          if (initialScale === undefined && (progress === 0 || progress === 1))
            return 0
          // Keep the boost on the upper arc if the reader pauses during entry.
          const upperArc = gsap.utils.clamp(
            0,
            1,
            (-Math.sin(position) - 0.7) / 0.25,
          )
          const arcWeight = upperArc ** 2 * (3 - 2 * upperArc)
          const falloff = remaining ** 2 * arcWeight
          const scale = 1 - (1 - (initialScale ?? 1)) * falloff
          setFirstScale?.forEach((setScale) => setScale(scale))
          // Keep the leading edge aligned while the first photo grows.
          const scaleOffset = firstHalfHeight * (1 - scale)
          // Offset and its derivative both reach zero at the handoff.
          return (
            -scrollEntryTravel *
              progress *
              firstPhotoScrollEntrance.boost *
              falloff -
            scaleOffset
          )
        }

        function firstPhotoOffset(orbitY: number, deltaTime: number) {
          if (!firstPhotoEntrance) return 0

          const duration = firstPhotoEntrance.firstPhotoEntryMs
          if (scrollDistance === 0) {
            launched = false
            launchElapsed = 0
          }
          if (launched) {
            if (deltaTime > 0)
              launchElapsed = Math.min(duration, launchElapsed + deltaTime)
            return launchDistance * (1 - launchElapsed / duration) ** 3
          }

          const viewportBottom = document.documentElement.clientHeight
          const frameHeight = photos[motion.firstPhotoIndex].offsetHeight
          const bounds = stage.getBoundingClientRect()
          const frameTop =
            bounds.top + bounds.height / 2 + orbitY - frameHeight / 2
          const distance = Math.max(0, viewportBottom + 2 - frameTop)
          if (
            scrollDistance > 0 &&
            distance >=
              frameHeight * firstPhotoEntrance.firstPhotoLaunchVisibility
          ) {
            launched = true
            launchDistance = distance
            // A fast scroll or restored position may already be past the entrance.
            if (distance > frameHeight) launchElapsed = duration
            return launchElapsed === duration ? 0 : distance
          }
          return distance
        }

        function measure() {
          const width = stage.clientWidth
          const height = stage.clientHeight
          const viewport = document.documentElement.clientHeight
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

          // Adjacent slots are one unit apart in ellipse coordinates.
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
          // Keep the whole ellipse visible within the white scene, including
          // any photo edge that extends past the original composition box.
          const overshoot = Math.max(0, radiusY + halfHeight - height / 2)
          const firstHeight = photos[motion.firstPhotoIndex].offsetHeight
          viewportEntryOffset = viewportHandoff ? viewport : 0
          const lead = !viewportHandoff
            ? viewport + overshoot + 2
            : Math.max(
                0,
                viewport * viewportHandoff.firstPhotoInset +
                  radiusY +
                  firstHeight / 2 -
                  height / 2,
              )
          let framedTail: number | undefined
          if (viewportHandoff && 'finalCopyCenter' in viewportHandoff) {
            const secondFrameTravel =
              viewport * viewportHandoff.secondFrameTravel
            const naturalTopFromEdge =
              lead + secondFrameTravel * (1 - motion.riseSpeed)
            const orbitTop = height / 2 - radiusY - halfHeight
            handoffRise =
              naturalTopFromEdge +
              orbitTop -
              viewport * viewportHandoff.secondFramePhotoInset

            const finalStageTop =
              viewport * viewportHandoff.finalCopyCenter - height / 2
            // At the end of the document, the scroll distance from the viewport
            // entrance equals the white section's height.
            const sectionHeight =
              (viewport + lead - handoffRise - finalStageTop) / motion.riseSpeed
            framedTail = Math.max(0, sectionHeight - lead - height)
          } else if (viewportHandoff) {
            const titleTop =
              copy.getBoundingClientRect().top -
              stage.getBoundingClientRect().top
            const secondFrameTitleTop =
              viewport +
              lead +
              titleTop -
              viewport * viewportHandoff.secondFrameTravel * motion.riseSpeed
            // Align the whole composition to the storyboard during the handoff.
            handoffRise =
              secondFrameTitleTop -
              viewport * viewportHandoff.secondFrameTitleTop
          }
          if (firstPhotoScrollEntrance) {
            firstHalfHeight = firstHeight / 2
            scrollEntryStart =
              lead +
              height / 2 -
              radiusY -
              firstHeight / 2 -
              viewport +
              viewportEntryOffset
            scrollEntryTravel =
              firstHeight * firstPhotoScrollEntrance.travelInPhotoHeights
          }
          const exitTail =
            viewport +
            (lead + height + viewportEntryOffset) * (1 / motion.riseSpeed - 1) +
            overshoot / motion.riseSpeed +
            2
          host.style.setProperty('--orbit-v6-lead', `${lead}px`)
          host.style.setProperty(
            '--orbit-v6-tail',
            `${framedTail ?? exitTail}px`,
          )
        }

        function renderOrbit(deltaTime = 0) {
          setters.forEach(({ x, y }, i) => {
            const position =
              angle +
              motion.firstPhotoAngle +
              (turn * (i - motion.firstPhotoIndex)) / photos.length
            x(Math.cos(position) * radiusX)
            const orbitY = Math.sin(position) * radiusY
            y(
              orbitY +
                (i === motion.firstPhotoIndex
                  ? firstPhotoOffset(orbitY, deltaTime) +
                    scrollEntranceOffset(position)
                  : 0),
            )
          })
        }

        let started = false
        const orbitDelta = interactive ? createOrbitPace(stage) : null
        function tick(_time: number, deltaTime: number) {
          started ||= scrollDistance > 0
          if (!started) return
          const angleDelta = orbitDelta?.(deltaTime) ?? deltaTime
          angle =
            (angle + (turn * angleDelta) / (motion.revolutionSeconds * 1000)) %
            turn
          renderOrbit(deltaTime)
        }

        function refresh() {
          measure()
          updateRise()
          renderOrbit()
        }

        refresh()
        const resize = new ResizeObserver(refresh)
        resize.observe(stage)
        resize.observe(copy)
        window.addEventListener('resize', refresh)
        window.addEventListener('scroll', updateRise, { passive: true })
        const stopVisibleTicks = interactive
          ? tickVisibleOrbit(host, (delta) => tick(0, delta))
          : undefined
        if (!interactive) gsap.ticker.add(tick)
        let active = true
        void document.fonts.ready.then(() => {
          if (active) refresh()
        })

        return () => {
          active = false
          resize.disconnect()
          window.removeEventListener('resize', refresh)
          window.removeEventListener('scroll', updateRise)
          stopVisibleTicks?.()
          gsap.ticker.remove(tick)
          delete host.dataset.orbitV6Active
          host.style.removeProperty('--orbit-v6-lead')
          host.style.removeProperty('--orbit-v6-tail')
          stage.style.removeProperty('transform')
          photos.forEach((photo) => {
            photo.style.removeProperty('transform')
          })
        }
      },
      host,
    )

    return () => media.revert()
  }, [
    firstPhotoEntrance,
    firstPhotoScrollEntrance,
    interactive,
    scrollFromSection,
    viewportHandoff,
  ])

  return (
    <div className="orbit-v6 bg-white" ref={preview}>
      <OrbitGallery />
    </div>
  )
}
