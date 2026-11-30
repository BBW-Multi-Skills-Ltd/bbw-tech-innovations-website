import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { logoCoverBackground } from '@/lib/logo-cover'

// Share images (Open Graph / social cards) in BBW's brand, ported from the
// portfolio's lib/og.tsx: near-black, Fraunces headline with an italic blue
// accent, Outfit text, JetBrains Mono labels, the BBW mark. 1200 × 630.

export const OG_SIZE = { width: 1200, height: 630 }

// Literal paths, so the build traces only these files.
const fonts = Promise.all([
  readFile(join(process.cwd(), 'assets/fonts/fraunces-700.ttf')),
  readFile(join(process.cwd(), 'assets/fonts/fraunces-700-italic.ttf')),
  readFile(join(process.cwd(), 'assets/fonts/outfit-400.ttf')),
  readFile(join(process.cwd(), 'assets/fonts/jetbrains-mono-500.ttf')),
])
const mark = readFile(join(process.cwd(), 'public/logos/bbw-icon.svg')).then(svg => `data:image/svg+xml;base64,${svg.toString('base64')}`)

const BG = '#09090B'
const SURFACE = '#111113'
const TEXT = '#F0F0EE'
const MUTED = '#8A8A87'
const ACCENT = '#2979FF'
const LINE = 'rgba(240,240,238,0.12)'

/**
 * An admin-uploaded image as a data URL the renderer can draw (PNG, JPEG or
 * SVG), or null. Cloudinary images are asked for as PNG/JPEG (it may
 * otherwise send WebP, which the renderer can't read). Never fails the card.
 */
async function fetchImage(url: string | undefined, kind: 'logo' | 'photo'): Promise<string | null> {
  if (!url || !/^https:\/\//i.test(url)) return null
  const source = /res\.cloudinary\.com\/.+\/upload\//.test(url)
    ? url.replace('/upload/', kind === 'logo' ? '/upload/f_png,w_600,c_limit/' : '/upload/f_jpg,q_80,w_900,c_limit/')
    : url
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(5000) })
    const type = response.headers.get('content-type')?.split(';')[0] ?? ''
    if (!response.ok || !/^image\/(png|jpeg|svg\+xml)$/.test(type)) return null
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > 4_000_000) return null
    return `data:${type};base64,${bytes.toString('base64')}`
  } catch {
    return null
  }
}

export type OgMedia = { logoUrl?: string; cardImageUrl?: string; accentColor?: string }

export async function ogImage({ label, title, accent, line, footer, media }: {
  label: string
  title: string
  /** Italic blue words after the title. */
  accent?: string
  /** One supporting sentence. */
  line?: string
  footer: string
  /** A project's logo (on its accent colour) or card image, on the right. */
  media?: OgMedia
}) {
  const [[serif, serifItalic, sans, mono], bbwMark] = await Promise.all([fonts, mark])
  const logo = media ? await fetchImage(media.logoUrl, 'logo') : null
  const photo = media && !logo ? await fetchImage(media.cardImageUrl, 'photo') : null
  const picture = logo || photo
  const titleSize = title.length > 26 ? 64 : title.length > 16 ? 80 : 96

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: BG, padding: '64px 72px', fontFamily: 'Outfit', color: TEXT }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
            <img src={bbwMark} width={64} height={64} alt="" />
            <div style={{ display: 'flex', fontSize: 28, color: TEXT }}>
              <span style={{ fontWeight: 700 }}>BBW Tech</span>
              <span style={{ marginLeft: 8, color: MUTED }}>Innovations</span>
            </div>
          </div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: 4, color: ACCENT, textTransform: 'uppercase' }}>{label}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', fontFamily: 'Fraunces', fontSize: titleSize, lineHeight: 1.02, letterSpacing: -2 }}>
              <span>{title}</span>
              {accent ? <span style={{ fontStyle: 'italic', color: ACCENT, marginLeft: title.length + accent.length > 18 ? 0 : 22 }}>{accent}</span> : null}
            </div>
            {line ? <div style={{ marginTop: 26, fontSize: 30, lineHeight: 1.35, color: MUTED, maxWidth: picture ? 620 : 960 }}>{line}</div> : null}
          </div>
          {picture ? (
            <div style={{ display: 'flex', width: 380, height: 300, borderRadius: 18, overflow: 'hidden', border: `1px solid ${LINE}`, background: logo ? logoCoverBackground(media?.accentColor) : SURFACE, alignItems: 'center', justifyContent: 'center' }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
              <img src={picture} alt="" style={logo ? { width: 260, height: 200, objectFit: 'contain' } : { width: 380, height: 300, objectFit: 'cover', objectPosition: 'top' }} />
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${LINE}`, paddingTop: 26, fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: 2, color: MUTED }}>
          <span>{footer}</span>
          <span style={{ color: ACCENT }}>bbwtechinnovation.com</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Fraunces', data: serif, style: 'normal', weight: 700 },
        { name: 'Fraunces', data: serifItalic, style: 'italic', weight: 700 },
        { name: 'Outfit', data: sans, style: 'normal', weight: 400 },
        { name: 'JetBrains Mono', data: mono, style: 'normal', weight: 500 },
      ],
    },
  )
}
