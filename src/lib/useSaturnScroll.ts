import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useSaturnScroll(refined: boolean, desktopOverlap = false) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = ref.current!
    const media = gsap.matchMedia()

    media.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        ...(refined && {
          desktop: '(min-width: 75rem)',
          mobile: '(width < 42rem)',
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

        section.dataset.saturnMotion = ''

        const entrance = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          scrollTrigger: {
            trigger: section,
            start: conditions.desktop && !overlap ? 'top 125%' : 'top 90%',
            end: 'top top',
            scrub: true,
          },
        })

        if (overlap) {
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
        if (!conditions.desktop || overlap) {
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
            pin: stage,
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

        return () => {
          delete section.dataset.saturnMotion
        }
      },
      section,
    )

    return () => media.revert()
  }, [refined, desktopOverlap])

  return ref
}
