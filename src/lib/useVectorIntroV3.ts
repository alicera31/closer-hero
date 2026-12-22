import { useLayoutEffect, useRef } from 'react'
import { requestHeroPlayback } from './heroPlayback'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { vectorIntroTimingV3 as t } from './vectorIntroTimingV3'

gsap.registerPlugin(SplitText)

const appear = t.pen + t.holdA
const open = appear + t.wordAppear + t.holdB + t.holdMark
const slide = open + t.openC + t.holdD
const rotate = slide + t.slide
const approvedGesture = {
  appear,
  open,
  slide,
  rotate,
  flight: rotate + t.rotate + t.holdC,
  penDuration: t.pen,
  revealDuration: t.wordAppear,
  openDuration: t.openC,
  slideDuration: t.slide,
  rotateDuration: t.rotate,
}

// Координаты внутренней шкалы GSAP, до применения timeScale.
// Следующая фаза набирает скорость на хвосте предыдущей.
const continuousGesture = {
  appear: 1.24,
  open: 2.62,
  slide: 4.0,
  rotate: 5.58,
  flight: approvedGesture.flight,
  penDuration: 1.6,
  revealDuration: 1.82,
  openDuration: 1.9,
  slideDuration: 2.12,
  rotateDuration: 2.39,
}

// Равномерный штрих с плавным торможением на последней пятой дуги по времени.
function penEase(progress: number) {
  const tail = Math.max(0, progress - 0.8)
  return (progress - 2.5 * tail * tail) / 0.9
}

export type HeroIntroVariant = 'fast-v3' | 'fast-v4' | 'fast-v5'

export function useVectorIntroV3(
  introSpeed: 1 | 2 = 1,
  continuous = false,
  introVariant?: HeroIntroVariant,
) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const compactIntro = introVariant !== undefined
    const syncReveal = introVariant === 'fast-v4' || introVariant === 'fast-v5'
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
    let introBounds: DOMRect | undefined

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
      introBounds = bounds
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
        const schedule = continuous ? continuousGesture : approvedGesture
        const { appear, open, slide, rotate, flight } = schedule
        const landing = flight + t.flightDuration
        const pace = compactIntro ? 1.9 : 1
        const pauseAfterLanding = compactIntro ? 0.16 : t.pauseAfterLanding
        const pauseBeforeLines = compactIntro ? 0.06 : t.pauseBeforeLines
        const buttonDelay = compactIntro
          ? 0.34
          : t.buttonDelayAfterLastLineStart
        const menuSpeed = syncReveal ? 1.5 : 1
        const pairDuration = t.pairDuration / menuSpeed
        const secondPair = t.secondPairInterval / menuSpeed
        const lastPair = secondPair + t.thirdPairInterval / menuSpeed
        const menu =
          (landing + (syncReveal ? 0 : pauseAfterLanding)) / introSpeed
        const lines = syncReveal
          ? menu
          : menu + lastPair + pairDuration + pauseBeforeLines
        const lineInterval = introVariant === 'fast-v4' ? 0 : t.lineInterval
        let button: number | string =
          lines + (split!.lines.length - 1) * lineInterval + buttonDelay
        if (introVariant === 'fast-v4') button = menu
        // Follow the end of the preceding text tween, including its stagger.
        if (introVariant === 'fast-v5') button = '>'
        // Keep the handoff fade at the same on-screen duration at either pace.
        const markFade = 0.12 * pace
        const playVideo = () => {
          requestHeroPlayback(video)
        }

        const intro = gsap.timeline(
          continuous ? { defaults: { ease: 'sine.inOut' } } : {},
        )
        tl.add(intro, 0)
        intro.timeScale(introSpeed)
        intro.set(word, {
          attr: {
            transform: `translate(${-wordBounds.x - wordBounds.width / 2} ${-wordBounds.y - wordBounds.height / 2})`,
          },
        })
        intro.set(mask, { attr: { y: wordBounds.height / 2 } })
        intro
          .set(mark, { autoAlpha: 0 })
          .set('.hero-media', { clipPath: 'inset(100% 0 0 0)' })
          .set([...left, ...right, get('.menu-toggle'), get('.evening-link')], {
            opacity: 0,
          })
          .set(split!.lines, { yPercent: 105 })
          .to(
            '.intro3-pen',
            {
              attr: { 'stroke-dashoffset': 0 },
              duration: schedule.penDuration,
              ease: continuous ? penEase : 'none',
            },
            0,
          )
          .to(
            mask,
            {
              attr: {
                y: -wordBounds.height / 2 - 1,
                height: wordBounds.height + 2,
              },
              duration: schedule.revealDuration,
            },
            appear,
          )
          .to(
            gap,
            { attr: { points: openGap }, duration: schedule.openDuration },
            open,
          )
          .to(
            '.intro3-slide',
            {
              attr: { transform: `translate(${t.wordSlide} 0)` },
              duration: schedule.slideDuration,
              startAt: { attr: { transform: 'translate(0 0)' } },
            },
            slide,
          )
          .fromTo(
            comp,
            { attr: { transform: 'rotate(0 165.603 161.002)' } },
            {
              attr: { transform: 'rotate(-45 165.603 161.002)' },
              duration: schedule.rotateDuration,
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
          .to(mark, { autoAlpha: 1, duration: markFade }, landing - markFade)
          .set(art, { visibility: 'hidden' }, landing)

        if (continuous) {
          // Короткое растворение движущегося контура в постоянном знаке шапки.
          intro.to(art, { opacity: 0, duration: markFade }, landing - markFade)
        }

        const pairStarts = [0, secondPair, lastPair]
        left.forEach((link, i) => {
          tl.to(
            [link, right[i]],
            { opacity: 1, duration: pairDuration, ease: 'sine.inOut' },
            menu + pairStarts[i],
          )
        })
        tl.to('.menu-toggle', { opacity: 1, duration: pairDuration }, menu)
          .to(
            split!.lines,
            {
              yPercent: 0,
              duration: t.lineDuration,
              stagger: lineInterval,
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
        if (time * introSpeed >= flight + t.videoDelay && video.paused)
          playVideo()
        // Apply the opening state before taking away the pending-state cover.
        if (compactIntro) tl.render(time, true, true)
        hero.dataset.intro = 'playing'
        tl.timeScale(pace).play(time)
      }, hero)
      // Resizing can remove a headline line and shorten the rebuilt timeline.
      if (compactIntro && timeline && time >= timeline.duration()) finish()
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
      if (!timeline || hero.dataset.intro !== 'playing') return
      const { width, height } = hero.getBoundingClientRect()
      // The observer also reports the initial size without a resize.
      if (width === introBounds?.width && height === introBounds.height) return
      build(timeline.time())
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
  }, [introSpeed, continuous, introVariant])
  return ref
}
