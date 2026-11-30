'use client'

import { useEffect, useState, type RefObject } from 'react'
import { hasWebGL, wantsLive3D } from '@/components/logo3d/webgl'

/**
 * When the hero starts: the intro plays on the first frame; the live 3D
 * (desktop with WebGL only) loads on the first interaction or 6 s after the
 * page loads, and the still render shows until then. Also whether the
 * hero is on screen, so the walk and 3D can pause.
 */
export function useHeroStart(section: RefObject<HTMLElement | null>) {
  const [introIn, setIntroIn] = useState(false)
  const [load3D, setLoad3D] = useState(false)
  const [noWebGL, setNoWebGL] = useState(false)
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    let cancelIdle: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      setIntroIn(true)
      // Phones keep the still render; desktop loads the live 3D. three.js is
      // large, so it loads on the first sign of a visitor (mouse move, scroll,
      // key) or 6 s after the page loads, not during start-up. The still
      // render is the same model, so nothing changes visually until it moves.
      if (!wantsLive3D()) {
        if (!hasWebGL()) setNoWebGL(true)
        return
      }
      const events = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart'] as const
      let timer = 0
      const start = () => {
        events.forEach(name => window.removeEventListener(name, start))
        window.clearTimeout(timer)
        window.removeEventListener('load', later)
        setLoad3D(true)
      }
      const later = () => { timer = window.setTimeout(start, 6000) }
      events.forEach(name => window.addEventListener(name, start, { once: true, passive: true }))
      if (document.readyState === 'complete') later()
      else window.addEventListener('load', later, { once: true })
      cancelIdle = () => {
        events.forEach(name => window.removeEventListener(name, start))
        window.removeEventListener('load', later)
        window.clearTimeout(timer)
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      cancelIdle?.()
    }
  }, [])

  useEffect(() => {
    const el = section.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [section])

  return { introIn, load3D, noWebGL, onScreen }
}
