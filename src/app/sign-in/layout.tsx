import { MinimalLayout } from '@/layouts/minimal'
import { pageMetadata } from '@/lib/seo'
import '@/styles/tailwind.css'
import type { ReactNode } from 'react'

export const metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to save your learning progress.',
  path: '/sign-in',
  index: false,
})

export default function SignInLayout({ children }: { children: ReactNode }) {
  return <MinimalLayout centered>{children}</MinimalLayout>
}
