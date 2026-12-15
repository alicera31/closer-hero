import { useRef } from 'react'
import compactMark from '../assets/brand/compact.svg'
import desktopMark from '../assets/brand/desktop.svg'

const links = [
  'Observatory',
  'Astronomer',
  'Discover',
  'Experience',
  'Pricing',
  'Contact',
]

function NavigationLinks({
  items,
  onSelect,
}: {
  items: string[]
  onSelect?: () => void
}) {
  return items.map((label) => (
    <a key={label} href={`#${label.toLowerCase()}`} onClick={onSelect}>
      {label}
    </a>
  ))
}

export function HeroHeader() {
  const menu = useRef<HTMLElement>(null)
  return (
    <header className="hero-header">
      <nav className="desktop-links" aria-label="Observatory navigation">
        <NavigationLinks items={links.slice(0, 3)} />
      </nav>
      <a href="#observatory" aria-label="CLOSER — Private Observatory">
        <picture>
          <source media="(min-width: 64rem)" srcSet={desktopMark} />
          <img className="brand-mark" src={compactMark} alt="" />
        </picture>
      </a>
      <nav className="desktop-links justify-end" aria-label="Visit navigation">
        <NavigationLinks items={links.slice(3)} />
      </nav>
      <button
        className="menu-toggle"
        type="button"
        popoverTarget="compact-menu"
        aria-label="Navigation menu"
      >
        <span />
        <span />
        <span />
      </button>
      <nav
        ref={menu}
        popover="auto"
        id="compact-menu"
        aria-label="Main navigation"
      >
        <NavigationLinks
          items={links}
          onSelect={() => menu.current?.hidePopover()}
        />
      </nav>
    </header>
  )
}
