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
  /** The homepage FAQ (admin: FAQ). Same reason: this setting is public, so no migration. Unset: `defaultFaqs`; empty: no FAQ section. */
  faqs?: Faq[]
  /** Header logo taps that open the hidden admin sign-in (3–20, default 5). Admin: Company details. */
  adminTapCount?: number
}

/** The tap count, kept between 3 and 20. */
export const adminTapCount = (details: CompanyDetails) => Math.min(20, Math.max(3, Math.round(details.adminTapCount ?? 5)))

export interface Faq { question: string; answer: string }

/** The FAQ until it is saved in the admin: the owner's answers (from his portfolio), in BBW's "we" voice. */
export const defaultFaqs: Faq[] = [
  {
    question: 'What kinds of projects do you take on?',
    answer: 'We build business websites, CRMs, CMSs, management platforms, internal workforce tools, booking and ordering systems, mobile apps, PWAs and backends. If your business needs a system, we can build it. We can also fix or improve an existing app or website. Our focus is complete products: design, build, launch and support.',
  },
  {
    question: 'How do you price a project?',
    answer: 'We quote per project, not hourly. Every project is different, so we first understand what you need, then give you one clear price before we start. Payment is in milestones: a deposit to begin, a payment at the midpoint, and the final payment before launch.',
  },
  {
    question: 'How long does a project take?',
    answer: 'A small business website typically takes 1–3 weeks. A mobile app typically takes 4–8 weeks, depending on features. For example, Prezpa went from idea to Google Play in about six weeks. We give you a clear timeline before we start and update you at every stage.',
  },
  {
    question: 'Do you work with clients outside Nigeria?',
    answer: 'Yes, we work with clients outside Nigeria, fully remotely. We are based in Ibadan, Nigeria (WAT, UTC+1), which overlaps well with UK and European working hours. We communicate by WhatsApp, email and video calls, and payment details are agreed before the project starts.',
  },
  {
    question: 'Can we meet in person?',
    answer: 'Yes. We meet clients in Ibadan and Lagos, and most meetings happen on Google Meet.',
  },
  {
    question: 'Do you offer support after launch?',
    answer: 'Yes. After launch we offer support and maintenance: fixing issues, small updates and guidance on using your product. The support period and cost are agreed in your project quote, and ongoing maintenance can be arranged monthly.',
  },
]

/** The FAQ the site shows: saved answers (empty ones dropped), else the defaults. */
export const shownFaqs = (details: Pick<CompanyDetails, 'faqs'>): Faq[] =>
  (details.faqs ?? defaultFaqs).filter(faq => faq.question.trim() && faq.answer.trim())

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
