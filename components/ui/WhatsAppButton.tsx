import { MessageCircle } from 'lucide-react'

/**
 * "Chat on WhatsApp": opens a chat with the number from Admin → Company
 * details (lib/whatsapp.ts builds the link). Renders nothing without one.
 */
export function WhatsAppButton({ href, className = 'btn-ghost', children = 'Chat on WhatsApp' }: { href: string | null; className?: string; children?: string }) {
  if (!href) return null
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} gap-2`}>
      <MessageCircle size={17} aria-hidden="true" />
      {children}
    </a>
  )
}
