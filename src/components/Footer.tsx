'use client'

import Link from 'next/link'

import { BLOG_PREFIX, BRAND_SOCIAL_LINKS, SUPPORT_EMAIL } from '@/constants'
import type { IconType } from 'react-icons'
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import { useAuthStore } from '@/contexts/auth'
import { useAccess } from '@/hooks/useAccess'
import { usePages } from '@/hooks/usePages'
import clsx from 'clsx'
import { CONTENT_COLUMN_CLASSES } from '@/constants/content-layout'
import { PageNavigation } from '@/components/PageNavigation'

function FooterPageNavigation() {
  const { previousPage, currentPage, nextPage, isLesson } = usePages()
  const userData = useAuthStore((state) => state.user)

  const hasAccess = useAccess(userData, currentPage?.access)

  if (isLesson || (!previousPage && !nextPage) || !hasAccess) {
    return null
  }

  return <PageNavigation previousPage={previousPage} nextPage={nextPage} />
}

const SOCIAL_LINKS: {
  href: string
  label: string
  icon: IconType
}[] = [
  { href: BRAND_SOCIAL_LINKS.x, label: 'Memoized on X', icon: FaXTwitter },
  { href: BRAND_SOCIAL_LINKS.linkedin, label: 'Memoized on LinkedIn', icon: FaLinkedinIn },
  { href: BRAND_SOCIAL_LINKS.instagram, label: 'Memoized on Instagram', icon: FaInstagram },
  { href: BRAND_SOCIAL_LINKS.facebook, label: 'Memoized on Facebook', icon: FaFacebookF },
]

function SocialLinks() {
  return (
    <ul className="flex items-center justify-center gap-1 sm:justify-end" aria-label="Memoized on social media">
      {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-900/5 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  )
}

function SmallPrint() {
  return (
    <div className="flex flex-col items-center justify-between gap-5 border-t border-zinc-200 pt-8 sm:flex-row dark:border-white/5">
      <div>
        <p className="text-center text-xs text-zinc-600 sm:text-left dark:text-zinc-400 p-2">
          Contact:{' '}
          <a
            className="text-zinc-900 dark:text-white"
            href={`mailto:${SUPPORT_EMAIL}`}
          >
            {SUPPORT_EMAIL}
          </a>
        </p>
        <p className="text-center text-xs text-zinc-600 sm:text-left dark:text-zinc-400 p-2">
          &copy; Copyright {new Date().getFullYear()}. All rights reserved.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <SocialLinks />
        <div className="flex justify-center gap-4 sm:justify-end">
          <Link
            className="p-2 text-xs text-zinc-600 dark:text-zinc-400"
            href={BLOG_PREFIX}
          >
            Blog
          </Link>
          <Link
            className="p-2 text-xs text-zinc-600 dark:text-zinc-400"
            href="/privacy"
          >
            Privacy
          </Link>
          <Link
            className="p-2 text-xs text-zinc-600 dark:text-zinc-400"
            href="/terms"
          >
            Terms
          </Link>
        </div>
      </div>
    </div>
  )
}

export type FooterWidth = 'full' | 'wide' | 'prose'

export type FooterProps = {
  /** @deprecated Use `width` instead */
  fullWidth?: boolean
  width?: FooterWidth
}

const widthClasses: Record<FooterWidth, string> = {
  full: 'sm:px-6 lg:px-8',
  wide: 'max-w-7xl',
  prose: CONTENT_COLUMN_CLASSES,
}

export function Footer({ fullWidth, width }: FooterProps) {
  // Support legacy fullWidth prop, default to 'full'
  const resolvedWidth = width ?? (fullWidth === false ? 'prose' : 'full')

  return (
    <footer
      className={clsx(
        'mx-auto w-full space-y-10 pb-8',
        widthClasses[resolvedWidth],
      )}
    >
      <FooterPageNavigation />
      <SmallPrint />
    </footer>
  )
}
