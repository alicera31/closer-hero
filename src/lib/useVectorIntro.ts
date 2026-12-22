import { useLayoutEffect, useRef } from 'react'
import { requestHeroPlayback } from './heroPlayback'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { vectorIntroTiming as t } from './vectorIntroTiming'

gsap.registerPlugin(SplitText)

const RING_LENGTH = 360

/**
 * Vector reconstruction of the author intro (route /preview/hero-intro-v2).
 *
 * One single SVG carries the whole sequence — pen stroke → ring → author
 * wordmark — so there is never a second mark on screen and never a raster
 * frame. Only continuous properties are animated: stroke dash length, opacity,
 * x/y and scale. No scale jumps, no pixelation.
 *
 * The menu / headline / button cascade is byte-for-byte the approved Hero one.
 */
export function useVectorIntro() {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const hero = ref.current!
    const get = <T extends Element>(selector: string) =>
      hero.querySelector<T>(selector)!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const video = get<HTMLVideoElement>('video')
    const header = get<HTMLElement>('header')
    const content = get<HTMLElement>('.hero-content')
    const mark = get('.brand-mark')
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
    }

    function build(time = 0) {
      clear()
      header.inert = content.inert = true
      const bounds = hero.getBoundingClientRect()
      const target = mark.getBoundingClientRect()
      const art = get('.intro-art')
      const position = get('.intro-position')
      const svg = get<SVGSVGElement>('.intro-svg')
      const ring = get<SVGEllipseElement>('.intro-ring')
      const wordPaths = [
        ...hero.querySelectorAll<SVGPathElement>('.intro-word path'),
      ]
      // The first fifth of the letters appear during the shortened first phase.
      const firstCount = Math.max(1, Math.round(wordPaths.length * 0.22))
      const firstWord = wordPaths.slice(0, firstCount)
      const restWord = wordPaths.slice(firstCount)
      const dx = target.left + target.width / 2 - bounds.left - bounds.width / 2
      const dy = target.top + target.height / 2 - bounds.top - bounds.height / 2
      // The SVG ring fills its viewBox exactly, so its rendered height is the
      // mark's final outer diameter.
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
        const flight = t.authorDuration
        const landing = flight + t.flightDuration
        const menu = landing + t.pauseAfterLanding
        const lines = menu + lastPair + t.pairDuration + t.pauseBeforeLines
        const button =
          lines +
          (split!.lines.length - 1) * t.lineInterval +
          t.buttonDelayAfterLastLineStart
        const playVideo = () => {
          requestHeroPlayback(video)
        }

        // Ring: a single continuous dash whose visible length grows from a dot
        // to the author's open state, then closes the last 31° gap.
        const dash = { len: 2 }
        const applyDash = () => {
          ring.style.strokeDasharray = `${dash.len} ${RING_LENGTH}`
        }
        applyDash()

        const wordIn1Start = t.arcSweep + t.gapClose + t.holdA
        const wordIn2Start = wordIn1Start + t.wordIn1 + t.holdB

        tl.set(mark, { autoAlpha: 0 })
          .set('.hero-media', { clipPath: 'inset(100% 0 0 0)' })
          .set([...left, ...right, get('.menu-toggle'), get('.evening-link')], {
            opacity: 0,
          })
          .set(wordPaths, { opacity: 0 })
          .set(split!.lines, { yPercent: 105 })
          .fromTo(
            dash,
            { len: 2 },
            {
              len: RING_LENGTH - 31,
              duration: t.arcSweep,
              ease: 'power2.out',
              onUpdate: applyDash,
            },
            0,
          )
          .to(
            dash,
            {
              len: RING_LENGTH,
              duration: t.gapClose,
              ease: 'power2.inOut',
              onUpdate: applyDash,
            },
            t.arcSweep,
          )
          .to(
            firstWord,
            {
              opacity: 1,
              duration: t.wordIn1 / 2,
              ease: 'none',
              stagger: t.wordIn1 / 2 / Math.max(1, firstWord.length),
            },
            wordIn1Start,
          )
          .to(
            restWord,
            {
              opacity: 1,
              duration: t.wordIn2 * 0.35,
              ease: 'none',
              stagger: (t.wordIn2 * 0.65) / Math.max(1, restWord.length),
            },
            wordIn2Start,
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
          // The header mark is the plain brand ring, so the wordmark dissolves
          // early in the flight — leaving one continuous mark, no jump.
          .to(
            '.intro-word',
            { opacity: 0, duration: t.wordmarkFade, ease: 'sine.inOut' },
            flight,
          )
          .call(playVideo, [], flight + t.videoDelay)
          .to(
            '.hero-media',
            { clipPath: 'inset(0% 0 0 0)', duration: t.videoDuration },
            flight + t.videoDelay,
          )
          .set(mark, { autoAlpha: 1 }, landing)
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
