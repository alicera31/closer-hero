import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mobileLayout } from './mobileLayout'

gsap.registerPlugin(ScrollTrigger)

// Figma 1460:9085 и 1460:9104. Границы кадра даны в пикселях,
// координаты видимой области — в долях исходного изображения.
const close = {
  frame: { x: 531, width: 900, height: 1206 },
  fill: { x: 0.124575, y: 0.112436, width: 0.577265, height: 0.579596 },
}
const middle = {
  frame: { x: 509, width: 901, height: 1201 },
  fill: { x: 0.076118, y: 0.094984, width: 0.79899, height: 0.798715 },
}
const wide = {
  frame: { x: 512, width: 900, height: 1201 },
  fill: { x: 0, y: 0, width: 1, height: 1 },
}

export function useAstronomerScrollV2(
  desktopParallax: boolean,
  saturnHandoff: boolean,
  showStars: boolean,
) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current!
    const media = gsap.matchMedia()
    const polished = root.closest('[data-final-polish]')

    media.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 75rem)',
        ...(polished && { keepQuoteOpaque: mobileLayout }),
        ...(saturnHandoff && {
          mobile: '(width < 42rem)',
          settleNames:
            '(width < 75rem), (width <= 86rem) and (pointer: coarse) and (hover: none)',
        }),
      },
      ({ conditions }) => {
        if (!conditions?.animated) return

        const section = root.querySelector<HTMLElement>('.theo-scene')!
        const portrait = section.querySelector<HTMLElement>('.theo-portrait')!
        const stage = '.theo-stage'
        const names = '.theo-name span'
        const quote = '.theo-quote'
        const crop = '.theo-crop'
        const image = '.theo-image'
        const stars = '.theo-stars'
        const size = () => portrait.getBoundingClientRect().width / 900
        const parallax = desktopParallax && conditions.desktop
        const nameOffset = parallax ? 40 : 20
        const quoteOffset = parallax ? 74 : 50

        const cropFrame = ({ frame }: typeof wide) => ({
          x: () => (conditions.desktop ? (frame.x - wide.frame.x) * size() : 0),
          width: () =>
            portrait.getBoundingClientRect().width *
            (conditions.desktop ? frame.width / wide.frame.width : 1),
          height: () =>
            portrait.getBoundingClientRect().height *
            (conditions.desktop ? frame.height / wide.frame.height : 1),
        })

        const cropImage = ({ frame, fill }: typeof wide) => {
          const width = conditions.desktop ? frame.width / wide.frame.width : 1
          const height = conditions.desktop
            ? frame.height / wide.frame.height
            : 1
          return {
            scaleX: width / fill.width,
            scaleY: height / fill.height,
            xPercent: (-100 * width * fill.x) / fill.width,
            yPercent: (-100 * height * fill.y) / fill.height,
          }
        }

        // На высоком экране подъём заканчивается раньше, чтобы оставить
        // достаточную дистанцию скролла для смены кадрирования.
        const scrollDistance = () => section.offsetHeight - window.innerHeight
        const motionDistance = () =>
          Math.max(scrollDistance(), window.innerHeight * 0.35)
        const entranceEnd = () =>
          `clamp(top ${motionDistance() - scrollDistance()}px)`
        const starsStart = () =>
          `clamp(bottom ${window.innerHeight + Math.min(window.innerHeight * 0.25, motionDistance() * 0.35)}px)`
        type ScrollPosition = string | (() => string)
        const timeline = (start: ScrollPosition, end: ScrollPosition) =>
          gsap.timeline({
            defaults: { ease: 'sine.inOut' },
            scrollTrigger: {
              trigger: section,
              start,
              end,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })

        timeline('top bottom', entranceEnd).fromTo(
          stage,
          { y: () => window.innerHeight * 0.19 },
          { y: 0, ease: 'power2.out' },
        )

        const framing = timeline(entranceEnd, starsStart)
          .fromTo(
            crop,
            cropFrame(close),
            { ...cropFrame(middle), duration: 0.5 },
            0,
          )
          .fromTo(
            image,
            cropImage(close),
            { ...cropImage(middle), duration: 0.5 },
            0,
          )
          .to(crop, { ...cropFrame(wide), duration: 0.5 }, 0.5)
          .to(image, { ...cropImage(wide), duration: 0.5 }, 0.5)

        if (conditions.settleNames) {
          framing.fromTo(
            section,
            { '--theo-settle-progress': 0 },
            { '--theo-settle-progress': 1, duration: 1 },
            0,
          )
        } else {
          framing
            .fromTo(
              names,
              { y: 0 },
              { y: () => nameOffset * size(), duration: 0.5 },
              0,
            )
            .to(names, { y: 0, duration: 0.5 }, 0.5)
        }

        if (!conditions.mobile) {
          framing
            .fromTo(
              quote,
              { y: () => 20 * size() },
              { y: () => quoteOffset * size(), duration: 0.5 },
              0,
            )
            .to(quote, { y: 0, duration: 0.5 }, 0.5)
        }

        if (parallax) {
          // Двигается вся рамка. Трансформации кадрирования внутри неё
          // идут по прежней траектории.
          const frameLayers = conditions.settleNames
            ? [portrait, names]
            : portrait
          framing
            .fromTo(
              frameLayers,
              { y: 0 },
              { y: () => -28 * size(), duration: 0.5 },
              0,
            )
            .to(frameLayers, { y: 0, duration: 0.5 }, 0.5)
        }

        const delayPortrait = conditions.settleNames && polished
        if (saturnHandoff && conditions.desktop && !delayPortrait) return

        const exit = timeline(starsStart, 'bottom bottom')
        const layers = ['.theo-title', names]
        if (!conditions.keepQuoteOpaque) layers.push(quote)
        if (showStars) {
          exit
            .fromTo(
              stars,
              {
                opacity: 0,
                xPercent: 0,
                y: () => section.offsetHeight * 0.82,
                scale: 1,
              },
              {
                opacity: 1,
                y: () => section.offsetHeight * (1427 / 2142),
                duration: 0.45,
              },
              0,
            )
            .to(
              stars,
              {
                xPercent: (-89 / 1920) * 100,
                y: () => section.offsetHeight * (754 / 2142),
                scale: 2102 / 1920,
                duration: 0.55,
              },
              0.45,
            )
        }

        const stageElement = section.querySelector(stage)!
        const portraitVisible = (fraction: number) => () => {
          const frame = portrait.getBoundingClientRect()
          const bottom = frame.bottom - stageElement.getBoundingClientRect().top
          return `${bottom}px ${Math.min(frame.height, window.innerHeight) * fraction}px`
        }
        const portraitExit = delayPortrait
          ? timeline(portraitVisible(0.5), portraitVisible(0.12))
          : exit
        portraitExit
          .fromTo(portrait, { opacity: 1 }, { opacity: 0.8, duration: 0.45 }, 0)
          .to(portrait, { opacity: 0.5, duration: 0.55 }, 0.45)
        if (saturnHandoff && conditions.desktop) return
        exit.fromTo(
          layers,
          { opacity: 1 },
          { opacity: 0.5, duration: 0.55 },
          0.45,
        )
      },
      root,
    )

    return () => media.revert()
  }, [desktopParallax, saturnHandoff, showStars])

  return ref
}
