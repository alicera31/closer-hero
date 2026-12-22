import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import moon from '../assets/perspective/moon.webp'
import { tabletLandscape } from '../lib/tabletLandscape'

gsap.registerPlugin(ScrollTrigger)

const distance = '384,400'
const digitSteps = [...distance.replace(',', '')].map(
  (digit) => Number(digit) || 10,
)
const trackOffsets = digitSteps.map((steps) => (100 * steps) / (steps + 1))

export function Perspective() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const distanceReadout = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = section.current!
    const moonStage = stage.current!
    const readout = distanceReadout.current!
    const motion = gsap.matchMedia()

    motion.add(
      {
        animated: '(prefers-reduced-motion: no-preference)',
        ...(root.closest('[data-final-polish]') && {
          landscapeTablet: tabletLandscape,
        }),
      },
      ({ conditions }) => {
        if (!conditions?.animated) return
        const select = gsap.utils.selector(root)

        if (!conditions.landscapeTablet)
          gsap.fromTo(
            moonStage,
            {
              y: () =>
                -Math.min(
                  moonStage.offsetTop - window.innerHeight * 0.04,
                  window.innerHeight * 0.75,
                ),
            },
            {
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )

        gsap
          .timeline({
            scrollTrigger: {
              trigger: root,
              start: conditions.landscapeTablet ? 'top 68%' : 'top 24%',
              end: conditions.landscapeTablet ? 'top 22%' : 'top top',
              scrub: true,
            },
          })
          .from(select('.perspective-reveal'), {
            opacity: 0,
            yPercent: 100,
            duration: 0.7,
            stagger: 0.3,
            ease: 'power2.out',
          })

        gsap.fromTo(
          select('.perspective-digit-track'),
          { yPercent: (index) => trackOffsets[index] },
          {
            yPercent: 0,
            duration: 0.42,
            stagger: 0.12,
            ease: 'none',
            scrollTrigger: {
              // Use the stage's natural coordinates so refreshes ignore its entrance transform.
              trigger: root,
              start: () => `${moonStage.offsetTop + readout.offsetTop}px 76%`,
              end: () => `${moonStage.offsetTop + readout.offsetTop}px 50%`,
              scrub: true,
            },
          },
        )
      },
      root,
    )

    return () => motion.revert()
  }, [])

  return (
    <section
      className="perspective"
      aria-labelledby="perspective-title"
      ref={section}
    >
      <div className="perspective-intro">
        <div className="perspective-mask">
          <h2 id="perspective-title" className="perspective-reveal">
            A different perspective
          </h2>
        </div>
        <div className="perspective-mask">
          <p className="perspective-reveal">
            Set on a green hillside above the sea, CLOSER is a private
            observatory built around the simple pleasure of looking up. Step
            away from the everyday and discover how much there is to see.
          </p>
        </div>
      </div>

      <div className="perspective-stage" ref={stage}>
        <img
          className="perspective-moon"
          src={moon}
          width="1172"
          height="1172"
          alt=""
        />
        <div className="perspective-distance" ref={distanceReadout}>
          <p className="perspective-number">
            <span className="sr-only">{distance}</span>
            <span aria-hidden="true" className="perspective-reels">
              {digitSteps.map((steps, index) => (
                <Fragment key={index}>
                  {index === 3 && <span>,</span>}
                  <span className="perspective-digit">
                    <span
                      className="perspective-digit-track"
                      style={{ insetBlockStart: `-${steps}lh` }}
                    >
                      {Array.from({ length: steps + 1 }, (_, step) => (
                        <span key={step}>{step % 10}</span>
                      ))}
                    </span>
                  </span>
                </Fragment>
              ))}
            </span>
          </p>
          <p className="perspective-caption">
            Kilometres away.
            <br />
            From here, its craters feel within reach.
          </p>
        </div>
      </div>
    </section>
  )
}
