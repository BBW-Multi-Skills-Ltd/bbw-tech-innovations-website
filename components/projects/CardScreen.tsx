import { LaptopFrame } from '@/components/LaptopFrame'
import { PhoneFrame } from '@/components/PhoneFrame'
import { sizedImage } from '@/lib/cloudinary'
import type { Project } from '@/lib/data/projects'
import { CardLoop } from './CardLoop'
import { DrawnScreen } from './DrawnScreen'

export type CardDevice = 'phone' | 'desktop'

const isVideo = (src: string) => /\.(mp4|webm)(\?|$)/i.test(src)
const fill = 'absolute inset-0 size-full object-cover object-top'

/**
 * The screenshot a card shows for a device, as in the portfolio: the website
 * screenshot (card_image_url) on the laptop, the app screenshot
 * (app_image_url) on the phone. Logos are never on the cards.
 */
export const cardShot = (project: Project, device: CardDevice) => (device === 'desktop' ? project.cardImageUrl : project.appImageUrl) || null

/**
 * What fills a card's device screen: the screenshot (an image, sized by
 * Cloudinary and loaded lazily) or a short muted MP4/WebM loop (by file
 * extension), else BBW's drawn preview of the project.
 */
export function CardScreen({ project, device, width }: { project: Project; device: CardDevice; width: number }) {
  const src = cardShot(project, device)
  const alt = `${project.name} ${device === 'desktop' ? 'website' : 'app'}`
  if (!src) return <DrawnScreen project={project} kind={device} />
  if (isVideo(src)) return <CardLoop src={src} label={alt} className={fill} />
  // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded (Cloudinary or any URL), size unknown
  return <img src={sizedImage(src, width)} alt={alt} loading="lazy" decoding="async" className={fill} />
}

/** The device with its screen: a phone or a laptop. Size it with className (phone: width or height; laptop: width). */
export function CardDeviceFrame({ project, device, width, className }: { project: Project; device: CardDevice; width: number; className: string }) {
  const screen = <CardScreen project={project} device={device} width={width} />
  return device === 'phone' ? <PhoneFrame className={className}>{screen}</PhoneFrame> : <LaptopFrame className={className}>{screen}</LaptopFrame>
}
