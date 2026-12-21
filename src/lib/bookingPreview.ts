import { createContext } from 'react'

export type BookingOffer = { title: string; price: string }

export const BookingPreviewContext = createContext<
  ((trigger: HTMLElement, offer?: BookingOffer) => void) | null
>(null)
