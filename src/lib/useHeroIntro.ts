import { useLayoutEffect, useRef } from 'react'
import { requestHeroPlayback } from './heroPlayback'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { authorFrame, introTiming as t } from './introTiming'

gsap.registerPlugin(SplitText)

export function useHeroIntro() {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const hero = ref.current!
    const get = <T extends HTMLElement>(selector: string) =>
      hero.querySelector<T>(selector)!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const video = get<HTMLVideoElement>('video')
    const header = get('header')
    const content = get('.hero-content')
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
      const circle = get('.intro-circle')
      const sheet = get('.intro-sheet')
      const dx = target.left + target.width / 2 - bounds.left - bounds.width / 2
      const dy = target.top + target.height / 2 - bounds.top - bounds.height / 2
      const finalScale = target.height / circle.getBoundingClientRect().height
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
        const flight = t.authorDuration + t.closeDuration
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
        const sequence = { progress: 0 }
        let currentFrame = -1
        const renderFrame = () => {
          const frame = authorFrame(sequence.progress)
          if (frame === currentFrame) return
          currentFrame = frame
          sheet.style.transform = `translate(${(-(frame % 11) * 100) / 11}%, ${(-Math.floor(frame / 11) * 100) / 6}%)`
        }
        renderFrame()
        tl.set(mark, { autoAlpha: 0 })
          .set('.hero-media', { clipPath: 'inset(100% 0 0 0)' })
          .set([...left, ...right, get('.menu-toggle'), get('.evening-link')], {
            opacity: 0,
          })
          .set(split!.lines, { yPercent: 105 })
          .to(
            sequence,
            {
              progress: 1,
              duration: t.authorDuration,
              ease: 'none',
              onUpdate: renderFrame,
            },
            0,
          )
          .to(
            '.intro-frame',
            { opacity: 0, duration: t.vectorBlend },
            t.authorDuration - t.vectorBlend,
          )
          .to(
            '.intro-vector',
            { opacity: 1, duration: t.vectorBlend },
            t.authorDuration - t.vectorBlend,
          )
          .to(
            '.intro-vector',
            { opacity: 0, duration: t.closeDuration },
            t.authorDuration,
          )
          .fromTo(
            circle,
            { opacity: 0, '--gap': '22deg' },
            { opacity: 1, '--gap': '0deg', duration: t.closeDuration },
            t.authorDuration,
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
        ...Array.from(hero.querySelectorAll('img'), (img) => img.decode()),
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
