import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  astronomerMotion as motion,
  portraitStoryboard as figma,
} from './astronomerMotion'

gsap.registerPlugin(ScrollTrigger)

const hidden = 'inset(110% -4% -12%)'
const open = 'inset(-15% -4% -12%)'

export function useAstronomerScroll() {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scene = ref.current!
    const media = gsap.matchMedia()
    let mounted = true

    media.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 75rem)',
      },
      ({ conditions }) => {
        if (!conditions?.animated) return

        const section = scene.querySelector<HTMLElement>('.astronomer')!
        const title = scene.querySelector<HTMLElement>('.astronomer-title')!
        const portrait = scene.querySelector<HTMLElement>(
          '.astronomer-portrait',
        )!
        const study = scene.querySelector<HTMLElement>('.astronomer-study')!
        const quote = scene.querySelector<HTMLElement>('.astronomer-quote')!
        const names = Array.from(
          scene.querySelectorAll<HTMLElement>('.astronomer-name span'),
        )
        const stars = scene.querySelector<HTMLElement>('.astronomer-stars img')!
        const desktop = conditions.desktop
        const widthFactor = () => Math.min(section.clientWidth / 1920, 1)
        const cropStrength = desktop ? 1 : motion.portrait.compactCropStrength
        const offset = (distance: number, compact: number) =>
          desktop ? distance * widthFactor() : distance * compact
        const timeline = (
          trigger: HTMLElement,
          start: string,
          end: string,
          minimum = 0,
        ) =>
          gsap.timeline({
            defaults: { ease: motion.ease },
            scrollTrigger: {
              trigger,
              start,
              end: () => {
                if (!minimum) return end
                let top = 0
                for (
                  let node: HTMLElement | null = trigger;
                  node;
                  node = node.offsetParent as HTMLElement | null
                ) {
                  top += node.offsetTop
                }
                const viewport = document.documentElement.clientHeight
                const startPercent = Number(start.match(/(\d+)%/)?.[1]) / 100
                const endPercent = Number(end.match(/(\d+)%/)?.[1]) / 100
                return Math.max(
                  top - viewport * endPercent,
                  Math.max(0, top - viewport * startPercent) +
                    viewport * minimum,
                )
              },
              scrub: motion.scrub,
              invalidateOnRefresh: true,
            },
          })
        const crop = (
          frame: typeof figma.close | typeof figma.middle | typeof figma.wide,
        ) => ({
          x: () =>
            ((portrait.clientWidth * (frame.x - figma.frame.x)) /
              figma.frame.width) *
            cropStrength,
          y: () =>
            ((portrait.clientHeight * (frame.y - figma.frame.y)) /
              figma.frame.height) *
            cropStrength,
          scaleX: 1 + (frame.width / figma.frame.width - 1) * cropStrength,
          scaleY: 1 + (frame.height / figma.frame.height - 1) * cropStrength,
        })

        scene.style.setProperty(
          '--astronomer-tail',
          `${motion.stars.tailViewportRatio * 100}dvh`,
        )
        scene.dataset.scrollMotion = ''

        timeline(
          title,
          motion.title.start,
          motion.title.end,
          motion.title.minimumScroll,
        ).fromTo(
          title,
          { clipPath: hidden, y: motion.title.shift },
          { clipPath: open, y: 0 },
        )

        const photo = timeline(
          portrait,
          motion.portrait.start,
          motion.portrait.end,
        )
        photo
          .set(study, { ...crop(figma.close), transformOrigin: '0 0' }, 0)
          .fromTo(
            portrait,
            { clipPath: 'inset(100% 0 0)', y: motion.portrait.parallax },
            {
              clipPath: 'inset(0% 0 0)',
              y: 0,
              duration: motion.portrait.maskDuration,
            },
            0,
          )
          .fromTo(
            study,
            { opacity: 0 },
            { opacity: 1, duration: motion.portrait.reveal },
            0,
          )
          .to(
            study,
            { ...crop(figma.middle), duration: motion.portrait.middle },
            0,
          )
          .to(
            study,
            {
              ...crop(figma.wide),
              duration: motion.portrait.wide - motion.portrait.middle,
            },
            motion.portrait.middle,
          )
          .to(
            study,
            {
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              opacity: 0,
              duration: motion.portrait.settle,
            },
            motion.portrait.wide,
          )

        names.forEach((name) => {
          timeline(
            name,
            motion.name.start,
            motion.name.end,
            motion.name.minimumScroll,
          ).fromTo(
            name,
            {
              clipPath: hidden,
              yPercent: motion.name.shiftPercent,
              y: () => offset(figma.nameOffset, motion.name.compactOffset),
            },
            { clipPath: open, yPercent: 0, y: 0 },
          )
        })
        timeline(quote, motion.quote.start, motion.quote.end).fromTo(
          quote,
          {
            autoAlpha: 0,
            y: () => offset(figma.quoteOffset, motion.quote.compactOffset),
          },
          { autoAlpha: 1, y: 0 },
        )

        const drift = timeline(portrait, motion.drift.start, motion.drift.end)
        for (const [layer, distance] of [
          [portrait, motion.drift.picture],
          [names, motion.drift.name],
          [quote, motion.drift.quote],
        ] as const) {
          drift.fromTo(
            layer,
            { '--astronomer-drift': '0px' },
            {
              '--astronomer-drift': () => `${offset(distance, 0.6)}px`,
              duration: 1,
              yoyo: true,
              repeat: 1,
            },
            0,
          )
        }

        const exit = gsap.timeline({
          defaults: { ease: motion.ease },
          scrollTrigger: {
            trigger: section,
            endTrigger: scene,
            start: motion.stars.holdUntil,
            end: motion.stars.end,
            scrub: motion.scrub,
          },
        })
        exit
          .set(stars, { yPercent: 100, scale: figma.starsScales[0] }, 0)
          .to(
            stars,
            {
              opacity: figma.starsOpacity,
              duration: motion.stars.middle - motion.stars.motionStart,
            },
            motion.stars.motionStart,
          )
          .to(
            stars,
            {
              yPercent: motion.stars.middleY,
              scale: figma.starsScales[1],
              duration: motion.stars.middle - motion.stars.motionStart,
            },
            motion.stars.motionStart,
          )
          .to(
            stars,
            {
              yPercent: motion.stars.finalY,
              scale: figma.starsScales[2],
              duration: 1 - motion.stars.middle,
            },
            motion.stars.middle,
          )
          .to(
            section,
            {
              opacity: 0,
              duration: motion.stars.cover - motion.stars.fadeStart,
            },
            motion.stars.fadeStart,
          )

        ScrollTrigger.refresh()
        return () => {
          for (const layer of [
            section,
            title,
            portrait,
            study,
            ...names,
            quote,
            stars,
          ]) {
            for (const property of [
              'opacity',
              'visibility',
              'clip-path',
              'transform',
              'transform-origin',
              '--astronomer-drift',
            ]) {
              layer.style.removeProperty(property)
            }
          }
          delete scene.dataset.scrollMotion
          scene.style.removeProperty('--astronomer-tail')
        }
      },
      scene,
    )

    void document.fonts.ready.then(() => {
      if (mounted) ScrollTrigger.refresh()
    })
    return () => {
      mounted = false
      media.revert()
    }
  }, [])

  return ref
}
