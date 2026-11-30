'use client'

import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Keyboard focus for a modal dialog: moves focus into it when it opens (its
 * first field, or the dialog itself), keeps Tab and Shift+Tab inside it, and
 * gives focus back to whatever opened it when it closes.
 */
export function useDialogFocus(ref: RefObject<HTMLElement | null>, open: boolean) {
  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const items = () => [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.getClientRects().length > 0)
    const first = items().find(el => el.matches('input, select, textarea')) ?? items()[0]
    ;(first ?? dialog).focus({ preventScroll: true })

    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const list = items()
      if (!list.length) { event.preventDefault(); return }
      const [head, tail] = [list[0], list[list.length - 1]]
      if (event.shiftKey && (document.activeElement === head || !dialog.contains(document.activeElement))) { event.preventDefault(); tail.focus() }
      else if (!event.shiftKey && (document.activeElement === tail || !dialog.contains(document.activeElement))) { event.preventDefault(); head.focus() }
    }
    document.addEventListener('keydown', trap)
    return () => {
      document.removeEventListener('keydown', trap)
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [ref, open])
}
