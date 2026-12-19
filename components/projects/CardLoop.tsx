'use client'

import { useEffect, useRef } from 'react'

/**
 * A card's short muted MP4/WebM screenshot. It loads nothing until the card
 * is near the screen, plays only while on screen, and with reduced motion
 * shows its first frame and stays still (like the portfolio's HeroLoop).
 */
export function CardLoop({ src, label, className }: { src: string; label: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = video.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const apply = () => {
      if (!visible) return el.pause()
      if (still.matches) {
        // Load just enough to paint the first frame, then hold it.
        if (el.preload !== 'auto') { el.preload = 'auto'; el.load() }
        el.pause()
        return
      }
      el.play().catch(() => {})
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; apply() }, { rootMargin: '200px 0px' })
    observer.observe(el)
    still.addEventListener('change', apply)
    return () => { observer.disconnect(); still.removeEventListener('change', apply) }
  }, [])

  return <video ref={video} src={src} muted loop playsInline preload="none" aria-label={label} className={className} />
}
