import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mobileLayout } from './mobileLayout'
import { tabletLandscape } from './tabletLandscape'

gsap.registerPlugin(ScrollTrigger)

const cinematicMotion = {
  desktop: {
    moon: { scale: 1.06, yPercent: 0.55 },
    planets: { scale: 1.08, yPercent: -1.3 },
  },
  tablet: {
    moon: { scale: 1.04, yPercent: 0.4 },
    planets: { scale: 1.05, yPercent: -0.8 },
  },
  mobile: {
    moon: { scale: 1.03, yPercent: 0.3 },
    planets: { scale: 1.04, yPercent: -0.6 },
  },
} as const

export function useSaturnScroll(refined: boolean, desktopOverlap = false) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = ref.current!
    const media = gsap.matchMedia()
    const cinematic = section
      .closest('[data-saturn-cinematic]')
      ?.getAttribute('data-saturn-cinematic')

    media.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        ...(refined && {
          desktop: '(min-width: 75rem)',
          mobile: '(width < 42rem)',
        }),
        ...(cinematic && {
          cinematicDesktop:
            '(min-width: 75rem) and (hover: hover) and (pointer: fine)',
        }),
        ...(cinematic === 'responsive' && {
          cinematicShortLandscape:
            '(pointer: coarse) and (orientation: landscape) and (height < 32rem) and (width < 64rem)',
        }),
        ...(section.closest('[data-final-polish]') && {
          landscapeTablet: tabletLandscape,
          polishedMobile: mobileLayout,
        }),
      },
      ({ conditions }) => {
        if (!conditions?.animated) return

        const stage = section.querySelector<HTMLElement>('.saturn-stage')!
        const track = stage.querySelector<HTMLElement>('.saturn-track')!
        const slides = [...track.querySelectorAll<HTMLElement>('.saturn-slide')]
        const skies = [...stage.querySelectorAll('.saturn-sky')]
        const firstCard = slides[0].querySelector('.saturn-card')!
        const steps = slides.length - 1
        const overlap = conditions.desktop && desktopOverlap
        const landscapeTablet = conditions.landscapeTablet
        const nativeSticky = landscapeTablet || conditions.polishedMobile

        section.dataset.saturnMotion = ''
        if (landscapeTablet) section.dataset.saturnTabletLandscape = ''
        if (nativeSticky) section.dataset.saturnNativeSticky = ''

        const entrance = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          scrollTrigger: {
            trigger: section,
            start:
              conditions.desktop && !overlap && !landscapeTablet
                ? 'top 125%'
                : 'top 90%',
            end: 'top top',
            scrub: true,
          },
        })

        if (landscapeTablet) {
          entrance.fromTo(
            skies[0],
            { opacity: 0 },
            { opacity: 1, duration: 1 },
            0,
          )
        } else if (overlap) {
          const astronomer =
            section.parentElement!.querySelector('.theo-stage')!

          // Let both sections travel with the page, as in the Tablet entrance.
          entrance
            .fromTo(astronomer, { opacity: 1 }, { opacity: 0, duration: 1 }, 0)
            .fromTo(skies[0], { opacity: 0 }, { opacity: 1, duration: 1 }, 0)
        } else if (conditions.desktop) {
          const preview = section.parentElement!
          const astronomer = preview.querySelector('.theo-stage')!
          const bridge = preview.querySelector('.saturn-star-bridge')

          if (bridge) {
            entrance
              .fromTo(
                bridge,
                { yPercent: 100, opacity: 1 },
                { yPercent: 0, duration: 0.42 },
                0,
              )
              .to(bridge, { opacity: 0, duration: 0.38 }, 0.62)
          }

          entrance
            .fromTo(
              astronomer,
              { opacity: 1 },
              { opacity: 0, duration: 0.42 },
              0,
            )
            .fromTo(
              skies[0],
              { opacity: 0, yPercent: 6 },
              { opacity: 1, yPercent: 0, duration: 0.45 },
              0.5,
            )
            .fromTo(
              firstCard,
              { opacity: 0 },
              { opacity: 1, duration: 0.25 },
              0.75,
            )
        } else {
          entrance.fromTo(
            '.saturn-handoff',
            { opacity: 1 },
            { opacity: 0, duration: 1 },
          )
        }
        if (!conditions.desktop || overlap || landscapeTablet) {
          entrance.fromTo(
            firstCard,
            { opacity: 0 },
            { opacity: 1, duration: 0.7 },
            0.3,
          )
        }

        let fadeStart = 0
        let scrollScale = 1
        const measure = () => {
          const width = section.clientWidth
          const pitch = slides[1].offsetLeft - slides[0].offsetLeft
          fadeStart = refined
            ? (slides[0].offsetLeft + pitch - width * 0.9) / pitch
            : (width * 0.1) / pitch
          if (conditions.mobile) {
            scrollScale = pitch / ((width + slides[0].offsetWidth) / 2)
          }
          if (nativeSticky) {
            section.style.setProperty(
              '--saturn-scene-count',
              String(1 + steps * scrollScale),
            )
          }
        }
        const fade = gsap.parseEase('sine.inOut')
        const crossfade = (progress: number) =>
          fade(
            gsap.utils.clamp(
              0,
              1,
              (progress - fadeStart) / ((1 - fadeStart) * 0.7),
            ),
          )

        measure()

        const sequence = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: nativeSticky ? false : stage,
            start: 'top top',
            end: () => '+=' + stage.clientHeight * steps * scrollScale,
            scrub: true,
            invalidateOnRefresh: true,
            onRefreshInit: measure,
          },
        })

        sequence.to(
          track,
          {
            x: () => slides[0].offsetLeft - slides[steps].offsetLeft,
            duration: steps,
            ease: 'none',
          },
          0,
        )

        // Каждый новый фон раскрывается поверх предыдущего после того,
        // как ведущий край карточки пройдёт 10% ширины сцены.
        skies.slice(1).forEach((sky, index) => {
          sequence.fromTo(
            sky,
            { opacity: 0 },
            { opacity: 1, ease: crossfade, duration: 1 },
            index,
          )
        })

        const cinematicLayout = landscapeTablet
          ? 'tablet'
          : conditions.cinematicDesktop
            ? 'desktop'
            : cinematic === 'responsive'
              ? conditions.mobile || conditions.cinematicShortLandscape
                ? 'mobile'
                : 'tablet'
              : null
        if (cinematicLayout) {
          section.dataset.saturnCinematicMotion = cinematicLayout
          const motion = cinematicMotion[cinematicLayout]
          skies.forEach((sky, index) => {
            const start = Math.max(0, index - 1)
            const end = Math.min(steps, index + 0.8)
            sequence.fromTo(
              sky.querySelector('img'),
              { scale: 1, yPercent: 0 },
              {
                ...(index === 0 ? motion.moon : motion.planets),
                duration: end - start,
                ease: 'sine.inOut',
              },
              start,
            )
          })
        }

        // The Hero and text above Discover can reflow after the scroll range is measured.
        const upstream = section.previousElementSibling
        const resize =
          conditions.polishedMobile && upstream
            ? new ResizeObserver(() => ScrollTrigger.refresh(true))
            : null
        if (upstream) resize?.observe(upstream)

        return () => {
          resize?.disconnect()
          delete section.dataset.saturnMotion
          delete section.dataset.saturnCinematicMotion
          delete section.dataset.saturnTabletLandscape
          delete section.dataset.saturnNativeSticky
          section.style.removeProperty('--saturn-scene-count')
        }
      },
      section,
    )

    return () => media.revert()
  }, [refined, desktopOverlap])

  return ref
}
