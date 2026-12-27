import type { ProcessStep } from '@/lib/content/process'
import { PROCESS_STEPS } from '@/lib/content/process'
import { TECHNOLOGIES } from '@/lib/content/site'

export interface LegalSection { heading: string; body: string }
export interface PrivacyPolicyContent { introduction: string; lastUpdated: string; sections: LegalSection[] }
export interface CompanyDetails {
  email: string
  location: string
  /** Optional WhatsApp number in international format (e.g. +234…); shown only when set. */
  whatsapp?: string
  /** The homepage's proof card (admin: Homepage card). Kept here because this setting is already public: no migration. */
  proofCard?: ProofCard
}

/** The card in the first intro panel: live work a visitor can check. */
export interface ProofCard {
  subtitle: string
  label: string
  /** Project names in a title link to their case studies. */
  items: { title: string; text: string }[]
  quote: string
  quoteBy: string
}

export const MAX_PROOF_ITEMS = 5
export const defaultProofCard: ProofCard = {
  subtitle: 'Part of BBW Multi-Skills Ltd.',
  label: 'Live now. Try them yourself.',
  items: [
    { title: 'Enzito & Prezpa', text: 'Live on Google Play' },
    { title: 'ZinZool', text: 'Live beta, tested by real users' },
    { title: 'Fifi Installations', text: 'Client website with WhatsApp booking' },
  ],
  quote: '',
  quoteBy: '',
}

export const defaultProcessSteps: ProcessStep[] = PROCESS_STEPS
export const defaultTechnologies = TECHNOLOGIES
export const defaultCompanyDetails: CompanyDetails = { email: 'bbwmultiskillsltd@gmail.com', location: 'Lagos, Nigeria' }
export const defaultPrivacyPolicy: PrivacyPolicyContent = {
  introduction: 'This policy explains how BBW Tech Innovations, the technology arm of BBW Multi-Skills Ltd, handles information submitted through this website.',
  lastUpdated: 'September 5, 2026',
  sections: [
    { heading: 'Information we collect', body: 'When you contact BBW Tech Innovations, we may collect your name, email address, phone number, project message, and any optional video you choose to submit.' },
    { heading: 'How we use information', body: 'We use enquiry information to review your request, communicate with you, prepare a proposal where appropriate, and operate and secure our website.' },
    { heading: 'Service providers', body: 'We use trusted service providers to operate the website and enquiries, including Vercel, Supabase, and Resend. They process data only as needed to provide their services.' },
    { heading: 'Sharing and retention', body: 'We do not sell personal information. We retain enquiry information only for as long as reasonably necessary for communication, record-keeping, legal obligations, and business operations.' },
    { heading: 'Your choices', body: 'You may ask us to access, correct, or delete personal information we hold about you, subject to applicable law and legitimate business requirements.' },
    { heading: 'Cookies', body: 'We use essential cookies for website security and sign-in. Optional preference and analytics cookies are used only when you choose to allow them. You can change your cookie preferences at any time from the website footer.' },
    { heading: 'Contact', body: 'For privacy questions or requests, email bbwmultiskillsltd@gmail.com.' },
  ],
}
