import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import compactMark from '../assets/brand/compact.svg'
import desktopMark from '../assets/brand/desktop.svg'
import { prepareSectionMedia } from '../lib/sectionMedia'
import './HeroHeader.css'

const links = [
  ['Observatory', 'observatory'],
  ['Astronomer', 'astronomer'],
  ['Discover', 'discover'],
  ['Experience', 'experience'],
  ['Pricing', 'pricing'],
  ['Contact', 'contact'],
] as const

const reducedMotion = '(prefers-reduced-motion: reduce)'
const menuFadeDuration = 200

type LinkClick = (event: MouseEvent<HTMLAnchorElement>) => void

function NavigationLinks({
  items,
  onSelect,
}: {
  items: ReadonlyArray<(typeof links)[number]>
  onSelect: LinkClick
}) {
  return items.map(([label, section]) => (
    <a
      key={section}
      href={`#${section}`}
      onClick={onSelect}
      onFocus={warmDestination}
      onPointerDown={warmDestination}
    >
      {label}
    </a>
  ))
}

function warmDestination(event: { currentTarget: HTMLAnchorElement }) {
  const section = document.getElementById(event.currentTarget.hash.slice(1))
  if (section) void prepareSectionMedia(section)
}

function findSection(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null
  }
  return document.getElementById(event.currentTarget.hash.slice(1))
}

function focusNavigation(target: HTMLElement | null, fromPointer: boolean) {
  if (!target) return
  target.toggleAttribute('data-pointer-navigation-focus', fromPointer)
  if (fromPointer) {
    target.addEventListener(
      'blur',
      () => target.removeAttribute('data-pointer-navigation-focus'),
      { once: true },
    )
  }
  target.focus({ preventScroll: true })
}

function navigationStop(section: HTMLElement) {
  if (
    section.id === 'observatory' &&
    getComputedStyle(section).position === 'sticky'
  ) {
    return section.closest('.perspective-hero-stage') ?? section
  }
  return section.querySelector('[data-navigation-stop]') ?? section
}

function updateSectionHash(section: HTMLElement) {
  const hash = `#${section.id}`
  if (location.hash !== hash) history.pushState(null, '', hash)
}

function focusSection(section: HTMLElement, fromPointer: boolean) {
  const focusTarget = section.matches('[aria-hidden="true"]')
    ? section.closest('section')
    : section
  focusNavigation(focusTarget, fromPointer)
}

function scrollToSection(section: HTMLElement, behavior: ScrollBehavior) {
  const root = document.documentElement
  const absoluteTop =
    window.scrollY + navigationStop(section).getBoundingClientRect().top
  const top = Math.max(
    0,
    Math.min(absoluteTop, root.scrollHeight - root.clientHeight),
  )
  if (Math.abs(top - window.scrollY) < 1) return
  window.scrollTo({
    top,
    behavior,
  })
}

function wrapMenuFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return
  const controls = event.currentTarget.querySelectorAll<HTMLElement>(
    'a[href], button:not(:disabled)',
  )
  const first = controls[0]
  const last = controls[controls.length - 1]
  const boundary = event.shiftKey ? first : last
  if (document.activeElement !== boundary) return
  event.preventDefault()
  const next = event.shiftKey ? last : first
  next.focus()
}

export function HeroHeader() {
  const menu = useRef<HTMLDialogElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const closePressedWithPointer = useRef(false)
  const lockedAt = useRef<number | null>(null)
  const fade = useRef<Animation>(null)
  const revealFrame = useRef(0)
  const closing = useRef(false)
  const navigation = useRef(0)
  const [open, setOpen] = useState(false)

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    const selected = findSection(event)
    if (!selected) return
    event.preventDefault()
    const sectionId = selected.id
    const request = ++navigation.current
    const fromPointer = event.detail > 0

    function arrive() {
      const section = document.getElementById(sectionId)
      if (request !== navigation.current || !section) return
      const media = prepareSectionMedia(section)
      if (media) {
        void media.then(arrive)
        return
      }
      updateSectionHash(section)
      focusSection(section, fromPointer)
      scrollToSection(
        section,
        matchMedia(reducedMotion).matches ? 'instant' : 'smooth',
      )
    }

    arrive()
  }

  function unlockScroll() {
    const position = lockedAt.current
    lockedAt.current = null
    document.documentElement.removeAttribute('data-compact-menu-lock')
    if (position !== null && position !== window.scrollY) {
      window.scrollTo({ top: position, behavior: 'instant' })
    }
  }

  function openMenu(event: MouseEvent<HTMLButtonElement>) {
    const dialog = menu.current!
    if (dialog.open) return
    navigation.current++
    closePressedWithPointer.current = false
    const root = document.documentElement
    // Stop an in-flight smooth scroll without moving the document or its pins.
    lockedAt.current = window.scrollY
    window.scrollTo({ top: lockedAt.current, behavior: 'instant' })
    root.dataset.compactMenuLock =
      window.innerWidth > root.clientWidth ? 'gutter' : ''
    const fromPointer = event.detail > 0
    dialog.toggleAttribute('data-menu-pointer-input', fromPointer)
    dialog.showModal()
    dialog.scrollTop = 0
    focusNavigation(closeButton.current, fromPointer)
    setOpen(true)
    if (!matchMedia(reducedMotion).matches) {
      fade.current = dialog.animate(
        { opacity: [0, 1] },
        { duration: menuFadeDuration, easing: 'ease-out' },
      )
    }
  }

  function closeMenu(section?: HTMLElement, fromPointer = false) {
    const dialog = menu.current!
    if (!dialog.open || closing.current) return
    const request = ++navigation.current
    const sectionId = section?.id
    const media = section ? prepareSectionMedia(section) : undefined
    if (media) {
      void media.then(() => {
        if (request !== navigation.current || !dialog.open) return
        const destination = sectionId && document.getElementById(sectionId)
        closeMenu(destination || undefined, fromPointer)
      })
      return
    }

    closing.current = true
    let positionedUnderMenu = false

    function finish() {
      if (!sectionId) {
        // The browser can restore focus to the opener as soon as the dialog closes.
        toggle.current?.toggleAttribute(
          'data-pointer-navigation-focus',
          fromPointer,
        )
      }
      dialog.close()
      dialog.removeAttribute('data-menu-navigating')
      fade.current?.cancel()
      fade.current = null
      closing.current = false
      unlockScroll()
      setOpen(false)
      const destination = sectionId && document.getElementById(sectionId)
      if (!destination) {
        focusNavigation(toggle.current, fromPointer)
        return
      }
      if (!positionedUnderMenu) {
        updateSectionHash(destination)
        scrollToSection(destination, 'instant')
      }
      focusSection(destination, fromPointer)
    }

    if (matchMedia(reducedMotion).matches) {
      finish()
      return
    }

    function fadeOut() {
      const opacity = Number(getComputedStyle(dialog).opacity)
      fade.current?.cancel()
      const animation = dialog.animate(
        { opacity: [opacity, 0] },
        { duration: menuFadeDuration, easing: 'ease-in', fill: 'forwards' },
      )
      fade.current = animation
      void animation.finished.then(finish, () => {})
    }

    function revealDestination() {
      const destination = sectionId && document.getElementById(sectionId)
      if (!destination) {
        fadeOut()
        return
      }
      updateSectionHash(destination)
      dialog.setAttribute('data-menu-navigating', '')
      unlockScroll()
      scrollToSection(destination, 'instant')
      // Resolve any change from scroll-linked layout before revealing it.
      revealFrame.current = requestAnimationFrame(() => {
        const currentDestination = document.getElementById(destination.id)
        if (currentDestination) {
          scrollToSection(currentDestination, 'instant')
          positionedUnderMenu = true
        }
        revealFrame.current = requestAnimationFrame(() => {
          revealFrame.current = requestAnimationFrame(fadeOut)
        })
      })
    }

    const opening = fade.current
    if (sectionId && opening?.playState === 'running') {
      void opening.finished.then(revealDestination, () => {})
    } else {
      revealDestination()
    }
  }

  function selectFromMenu(event: MouseEvent<HTMLAnchorElement>) {
    const section = findSection(event)
    if (!section) return
    event.preventDefault()
    closeMenu(section, event.detail > 0)
  }

  useEffect(() => {
    function closeOnDesktop() {
      if (
        menu.current?.open &&
        toggle.current &&
        getComputedStyle(toggle.current).display === 'none'
      ) {
        closeMenu()
      }
    }

    window.addEventListener('resize', closeOnDesktop)
    return () => {
      window.removeEventListener('resize', closeOnDesktop)
      fade.current?.cancel()
      cancelAnimationFrame(revealFrame.current)
      if (lockedAt.current !== null) unlockScroll()
    }
  }, [])

  return (
    <header className="hero-header">
      <nav className="desktop-links" aria-label="Observatory navigation">
        <NavigationLinks items={links.slice(0, 3)} onSelect={navigate} />
      </nav>
      <a
        href="#observatory"
        aria-label="CLOSER — Private Observatory"
        onClick={navigate}
      >
        <picture>
          <source media="(min-width: 64rem)" srcSet={desktopMark} />
          <img className="brand-mark" src={compactMark} alt="" />
        </picture>
      </a>
      <nav className="desktop-links justify-end" aria-label="Visit navigation">
        <NavigationLinks items={links.slice(3)} onSelect={navigate} />
      </nav>
      <button
        ref={toggle}
        className="menu-toggle"
        type="button"
        aria-haspopup="dialog"
        aria-controls="compact-menu"
        aria-expanded={open}
        aria-label="Open navigation menu"
        onClick={openMenu}
      >
        <span />
        <span />
        <span />
      </button>
      <dialog
        ref={menu}
        className="compact-menu"
        id="compact-menu"
        aria-label="Navigation menu"
        onPointerDownCapture={(event) => {
          event.currentTarget.setAttribute('data-menu-pointer-input', '')
        }}
        onKeyDown={(event) => {
          event.currentTarget.removeAttribute('data-menu-pointer-input')
          closeButton.current?.removeAttribute('data-pointer-navigation-focus')
          if (event.key === 'Escape') {
            event.preventDefault()
            closeMenu()
          } else {
            wrapMenuFocus(event)
          }
        }}
        onCancel={(event) => {
          event.preventDefault()
          closeMenu()
        }}
      >
        <div className="compact-menu-header">
          <a
            href="#observatory"
            aria-label="CLOSER — Private Observatory"
            onClick={selectFromMenu}
          >
            <img src={compactMark} alt="" width="26" height="25" />
          </a>
          <button
            ref={closeButton}
            className="compact-menu-close"
            type="button"
            aria-label="Close navigation menu"
            onPointerDown={() => {
              closePressedWithPointer.current = true
            }}
            onPointerCancel={() => {
              closePressedWithPointer.current = false
            }}
            onKeyDown={() => {
              closePressedWithPointer.current = false
            }}
            onClick={(event) => {
              const fromPointer =
                closePressedWithPointer.current || event.detail > 0
              closePressedWithPointer.current = false
              closeMenu(undefined, fromPointer)
            }}
          >
            <span aria-hidden="true" />
          </button>
        </div>
        <div className="compact-menu-content">
          <nav className="compact-menu-links" aria-label="Main navigation">
            <NavigationLinks items={links} onSelect={selectFromMenu} />
          </nav>
          <div className="compact-menu-contacts">
            <a href="mailto:observatory@mail.ru">observatory@mail.ru</a>
            <a href="tel:+13035788368">+1 (303) 578-8368</a>
          </div>
          <a
            className="compact-menu-evening"
            href="#plan-your-evening"
            onClick={selectFromMenu}
            onFocus={warmDestination}
            onPointerDown={warmDestination}
          >
            Plan your evening
          </a>
        </div>
      </dialog>
    </header>
  )
}
