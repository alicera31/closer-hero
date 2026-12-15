import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { vectorIntroTimingV3 as t } from './vectorIntroTimingV3'

gsap.registerPlugin(SplitText)

export function useVectorIntroV3() {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const hero = ref.current!
    const get = <T extends Element>(selector: string) =>
      hero.querySelector<T>(selector)!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const video = get<HTMLVideoElement>('video')
    const header = get<HTMLElement>('header')
    const content = get<HTMLElement>('.hero-content')
    const mark = get<HTMLElement>('.brand-mark')
    let timeline: gsap.core.Timeline | undefined
    let context: gsap.Context | undefined
    let split: SplitText | undefined
    let generation = 0

    function clear() {
      context?.revert()
      split?.revert()
      timeline = context = split = undefined
      header.inert = content.inert = false
    }

    function finish() {
      hero.dataset.intro = 'done'
      clear()
      // Hand the visible mark over to the constant header logo: clear any
      // inline hiding the timeline left on .brand-mark, so the final 41×40
      // ring never disappears after the intro.
      mark.style.removeProperty('opacity')
      mark.style.removeProperty('visibility')
    }

    function build(time = 0) {
      clear()
      header.inert = content.inert = true
      const bounds = hero.getBoundingClientRect()
      const target = mark.getBoundingClientRect()
      const art = get('.intro-art')
      const position = get('.intro-position')
      const svg = get<SVGSVGElement>('.intro3-svg')
      const gap = get<SVGPolygonElement>('.intro3-gap')
      const closedGap = gap.getAttribute('points')!
      // Проекции торцов open.svg на x = 400.
      const openGap =
        '-10,-10 400,-10 400,57.144 221.4,161.002 400,264.86 400,340 -10,340'
      const comp = get<SVGGElement>('.intro3-comp')
      const word = get<SVGGElement>('.intro3-word')
      const mask = get<SVGRectElement>('.intro3-reveal')
      const wordBounds = word.getBBox()
      const dx = target.left + target.width / 2 - bounds.left - bounds.width / 2
      const dy = target.top + target.height / 2 - bounds.top - bounds.height / 2
      const finalScale = target.height / svg.getBoundingClientRect().height
      const left = [...hero.querySelectorAll('.desktop-links:first-child a')]
      const right = [
        ...hero.querySelectorAll('.desktop-links.justify-end a'),
      ].reverse()
      split = SplitText.create(get('h1'), {
        type: 'lines',
        mask: 'lines',
        aria: 'auto',
      })

      context = gsap.context(() => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: 'power2.inOut' },
          onComplete: finish,
        })
        timeline = tl
        const lastPair = t.secondPairInterval + t.thirdPairInterval
        const appear = t.pen + t.holdA
        const open = appear + t.wordAppear + t.holdB + t.holdMark
        const slide = open + t.openC + t.holdD
        const rotate = slide + t.slide
        const flight = rotate + t.rotate + t.holdC
        const landing = flight + t.flightDuration
        const menu = landing + t.pauseAfterLanding
        const lines = menu + lastPair + t.pairDuration + t.pauseBeforeLines
        const button =
          lines +
          (split!.lines.length - 1) * t.lineInterval +
          t.buttonDelayAfterLastLineStart
        const playVideo = () => {
          void video.play().catch(() => {})
        }

        tl.set(word, {
          attr: {
            transform: `translate(${-wordBounds.x - wordBounds.width / 2} ${-wordBounds.y - wordBounds.height / 2})`,
          },
        })
        tl.set(mask, { attr: { y: wordBounds.height / 2 } })
        tl.set(mark, { autoAlpha: 0 })
          .set('.hero-media', { clipPath: 'inset(100% 0 0 0)' })
          .set([...left, ...right, get('.menu-toggle'), get('.evening-link')], {
            opacity: 0,
          })
          .set(split!.lines, { yPercent: 105 })
          .to(
            '.intro3-pen',
            { attr: { 'stroke-dashoffset': 0 }, duration: t.pen, ease: 'none' },
            0,
          )
          .to(
            mask,
            {
              attr: {
                y: -wordBounds.height / 2 - 1,
                height: wordBounds.height + 2,
              },
              duration: t.wordAppear,
            },
            appear,
          )
          .to(gap, { attr: { points: openGap }, duration: t.openC }, open)
          .to(
            '.intro3-slide',
            {
              attr: { transform: `translate(${t.wordSlide} 0)` },
              duration: t.slide,
              startAt: { attr: { transform: 'translate(0 0)' } },
            },
            slide,
          )
          .fromTo(
            comp,
            { attr: { transform: 'rotate(0 165.603 161.002)' } },
            {
              attr: { transform: 'rotate(-45 165.603 161.002)' },
              duration: t.rotate,
            },
            rotate,
          )
          .to(
            position,
            { x: dx, y: dy, duration: t.flightDuration, ease: 'sine.inOut' },
            flight,
          )
          .to(
            art,
            {
              scale: finalScale,
              duration: t.flightDuration,
              ease: 'sine.inOut',
            },
            flight,
          )
          .to(
            gap,
            { attr: { points: closedGap }, duration: t.flightDuration },
            flight,
          )
          .to(word, { opacity: 0, duration: t.flightDuration }, flight)
          .call(playVideo, [], flight + t.videoDelay)
          .to(
            '.hero-media',
            { clipPath: 'inset(0% 0 0 0)', duration: t.videoDuration },
            flight + t.videoDelay,
          )
          .to(mark, { autoAlpha: 1, duration: 0.12 }, landing - 0.12)
          .set(art, { visibility: 'hidden' }, landing)

        const pairStarts = [0, t.secondPairInterval, lastPair]
        left.forEach((link, i) => {
          tl.to(
            [link, right[i]],
            { opacity: 1, duration: t.pairDuration, ease: 'sine.inOut' },
            menu + pairStarts[i],
          )
        })
        tl.to('.menu-toggle', { opacity: 1, duration: t.pairDuration }, menu)
          .to(
            split!.lines,
            {
              yPercent: 0,
              duration: t.lineDuration,
              stagger: t.lineInterval,
              ease: 'power3.out',
            },
            lines,
          )
          .fromTo(
            '.evening-link',
            { y: 20 },
            { y: 0, opacity: 1, duration: t.buttonDuration },
            button,
          )
        if (time >= flight + t.videoDelay && video.paused) playVideo()
        hero.dataset.intro = 'playing'
        tl.play(time)
      }, hero)
    }

    async function start() {
      const run = ++generation
      finish()
      video.pause()
      video.currentTime = 0
      if (motion.matches) return
      hero.dataset.intro = 'pending'
      header.inert = content.inert = true
      hero.querySelector<HTMLElement>(':popover-open')?.hidePopover()
      await Promise.allSettled([
        document.fonts.load('500 28px "Cabinet Grotesk"'),
        document.fonts.load('700 18px "Cabinet Grotesk"'),
      ])
      if (run === generation) build()
    }

    const resize = new ResizeObserver(() => {
      if (timeline && hero.dataset.intro === 'playing') build(timeline.time())
    })
    resize.observe(hero)
    const replay = (event: KeyboardEvent) => {
      if (
        event.altKey &&
        event.shiftKey &&
        event.code === 'KeyR' &&
        !event.repeat
      ) {
        event.preventDefault()
        void start()
      }
    }
    motion.addEventListener('change', start)
    window.addEventListener('keydown', replay)
    void start()
    return () => {
      ++generation
      resize.disconnect()
      motion.removeEventListener('change', start)
      window.removeEventListener('keydown', replay)
      clear()
    }
  }, [])
  return ref
}
