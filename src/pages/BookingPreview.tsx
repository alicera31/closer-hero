import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { type BookingOffer, BookingPreviewContext } from '../lib/bookingPreview'
import FooterPreview from './FooterPreview'
import './BookingPreview.css'

type RequiredField = 'name' | 'phone'
type FieldErrors = Partial<Record<RequiredField, string>>

const reducedMotion = '(prefers-reduced-motion: reduce)'
const compactLayout =
  '(width < 38rem), (pointer: coarse) and (orientation: landscape) and (height < 32rem) and (width < 64rem)'
const fadeDuration = 200

function validate(form: HTMLFormElement): FieldErrors {
  const data = new FormData(form)
  const name = String(data.get('name') ?? '').trim()
  const phone = String(data.get('phone') ?? '').trim()
  const digits = phone.replace(/\D/g, '').length
  const errors: FieldErrors = {}

  if (!name) errors.name = 'Enter your name.'
  if (!phone) {
    errors.phone = 'Enter your phone number.'
  } else if (!/^\+?[\d\s().-]+$/.test(phone) || digits < 7 || digits > 15) {
    errors.phone = 'Enter a valid phone number (7–15 digits).'
  }
  return errors
}

export default function BookingPreview({
  children,
  saturnCinematic,
  orbitInteractive,
}: {
  children?: ReactNode
  saturnCinematic?: 'desktop' | 'responsive'
  orbitInteractive?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const status = useRef<HTMLParagraphElement>(null)
  const origin = useRef<{ trigger: HTMLElement; scrollY: number }>(null)
  const fade = useRef<Animation>(null)
  const closing = useRef(false)
  const pointerInput = useRef(false)
  const [open, setOpen] = useState(false)
  const [offer, setOffer] = useState<BookingOffer>()
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const errorSummary =
    errors.name && errors.phone
      ? 'Check your name and phone number.'
      : (errors.name ?? errors.phone)

  function unlockPage() {
    const previous = origin.current
    origin.current = null
    document.documentElement.removeAttribute('data-booking-scroll-lock')
    if (previous && window.scrollY !== previous.scrollY) {
      window.scrollTo({ top: previous.scrollY, behavior: 'instant' })
    }
    return previous?.trigger
  }

  function openBooking(trigger: HTMLElement, selectedOffer?: BookingOffer) {
    const surface = dialog.current!
    if (surface.open) return
    form.current!.reset()
    setOffer(selectedOffer)
    setSent(false)
    setErrors({})

    const root = document.documentElement
    const scrollY = window.scrollY
    origin.current = { trigger, scrollY }
    window.scrollTo({ top: scrollY, behavior: 'instant' })
    root.dataset.bookingScrollLock =
      window.innerWidth > root.clientWidth ? 'gutter' : ''
    surface.toggleAttribute(
      'data-booking-compact',
      matchMedia(compactLayout).matches,
    )
    surface.toggleAttribute('data-booking-pointer', pointerInput.current)
    surface.showModal()
    surface.scrollTop = 0
    closeButton.current?.focus({ preventScroll: true })
    setOpen(true)

    if (!matchMedia(reducedMotion).matches) {
      fade.current = surface.animate(
        { opacity: [0, 1] },
        { duration: fadeDuration, easing: 'ease-out' },
      )
    }
  }

  function closeBooking() {
    const surface = dialog.current!
    if (!surface.open || closing.current) return
    closing.current = true

    function finish() {
      surface.close()
      fade.current?.cancel()
      fade.current = null
      closing.current = false
      setOpen(false)
      unlockPage()?.focus({ preventScroll: true })
    }

    if (matchMedia(reducedMotion).matches) {
      finish()
      return
    }

    const opacity = Number(getComputedStyle(surface).opacity)
    fade.current?.cancel()
    const animation = surface.animate(
      { opacity: [opacity, 0] },
      { duration: fadeDuration, easing: 'ease-in', fill: 'forwards' },
    )
    fade.current = animation
    void animation.finished.then(finish, () => {})
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    event.currentTarget.removeAttribute('data-booking-pointer')
    if (event.key === 'Escape') {
      event.preventDefault()
      closeBooking()
      return
    }
    if (event.key !== 'Tab') return

    const controls = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), textarea:not(:disabled)',
    )
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sent || closing.current) return
    const fields = event.currentTarget
    const next = validate(fields)
    setErrors(next)

    const invalid = next.name ? 'name' : next.phone ? 'phone' : null
    if (invalid) {
      const input = fields.elements.namedItem(invalid)
      if (input instanceof HTMLInputElement) input.focus()
      return
    }

    fields.reset()
    setSent(true)
  }

  useLayoutEffect(() => {
    const surface = dialog.current
    const viewport = window.visualViewport
    if (!open || !surface || !viewport) return

    function fitViewport() {
      if (!surface || !viewport) return
      surface.style.setProperty(
        '--booking-viewport-height',
        `${viewport.height}px`,
      )
      surface.style.setProperty(
        '--booking-viewport-top',
        `${viewport.offsetTop}px`,
      )

      const active = document.activeElement
      if (
        !surface.contains(active) ||
        !(
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement
        )
      )
        return

      const field = active.getBoundingClientRect()
      const visible = surface.getBoundingClientRect()
      if (field.bottom > visible.bottom - 12) {
        surface.scrollTop += field.bottom - visible.bottom + 12
      } else if (field.top < visible.top + 12) {
        surface.scrollTop -= visible.top + 12 - field.top
      }
    }

    fitViewport()
    viewport.addEventListener('resize', fitViewport)
    viewport.addEventListener('scroll', fitViewport)
    return () => {
      viewport.removeEventListener('resize', fitViewport)
      viewport.removeEventListener('scroll', fitViewport)
    }
  }, [open])

  useLayoutEffect(() => {
    if (sent) status.current?.focus()
  }, [sent])

  useEffect(
    () => () => {
      fade.current?.cancel()
      if (origin.current) unlockPage()
    },
    [],
  )

  return (
    <BookingPreviewContext.Provider value={openBooking}>
      <div
        className="booking-preview"
        onPointerDownCapture={() => {
          pointerInput.current = true
        }}
        onKeyDownCapture={() => {
          pointerInput.current = false
        }}
      >
        {children ?? (
          <FooterPreview
            saturnCinematic={saturnCinematic}
            orbitInteractive={orbitInteractive}
          />
        )}
      </div>
      <dialog
        ref={dialog}
        className="booking-dialog"
        aria-labelledby="booking-title"
        aria-describedby={offer ? 'booking-note booking-offer' : 'booking-note'}
        onPointerDownCapture={(event) => {
          event.currentTarget.setAttribute('data-booking-pointer', '')
        }}
        onKeyDown={handleKeys}
        onCancel={(event) => {
          event.preventDefault()
          closeBooking()
        }}
      >
        <div className="booking-dialog-layout">
          <div className="booking-panel">
            <h2 className="sr-only" id="booking-title">
              Plan your evening
            </h2>
            {offer && (
              <p className="sr-only" id="booking-offer">
                Selected offer: {offer.title}, {offer.price}.
              </p>
            )}
            <button
              ref={closeButton}
              type="button"
              className="compact-menu-close booking-close"
              aria-label="Close booking form"
              onClick={closeBooking}
            >
              <span aria-hidden="true" />
            </button>
            <form
              ref={form}
              className="booking-form"
              data-state={sent ? 'sended' : 'default'}
              noValidate
              onSubmit={submit}
            >
              <label className="sr-only" htmlFor="booking-name">
                Name
              </label>
              <input
                id="booking-name"
                name="name"
                autoComplete="name"
                placeholder="Name"
                required
                disabled={sent}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={
                  errors.name ? 'booking-name-error' : undefined
                }
                onChange={() => {
                  if (errors.name)
                    setErrors((previous) => ({ ...previous, name: undefined }))
                }}
              />
              {errors.name && (
                <p className="sr-only" id="booking-name-error">
                  {errors.name}
                </p>
              )}
              <label className="sr-only" htmlFor="booking-phone">
                Phone
              </label>
              <input
                id="booking-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="Phone"
                required
                disabled={sent}
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={
                  errors.phone ? 'booking-phone-error' : undefined
                }
                onChange={() => {
                  if (errors.phone)
                    setErrors((previous) => ({ ...previous, phone: undefined }))
                }}
              />
              {errors.phone && (
                <p className="sr-only" id="booking-phone-error">
                  {errors.phone}
                </p>
              )}
              <label className="sr-only" htmlFor="booking-question">
                Your question (optional)
              </label>
              <textarea
                id="booking-question"
                name="question"
                placeholder="Your question"
                disabled={sent}
              />
              <button className="booking-send" type="submit" disabled={sent}>
                Send
              </button>
            </form>
            <div className="booking-feedback">
              <p ref={status} id="booking-note" role="status" tabIndex={-1}>
                {sent
                  ? `Demo complete${offer ? ` for ${offer.price}` : ''}. No booking was made.`
                  : 'Demo form. No booking will be made.'}
              </p>
              <p className="booking-error" role="alert">
                {errorSummary}
              </p>
            </div>
          </div>
        </div>
      </dialog>
    </BookingPreviewContext.Provider>
  )
}
