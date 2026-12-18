import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { signIn } from 'next-auth/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/contexts/auth'
import SignInPage from '@/app/sign-in/page'
import { SignIn } from './SignIn'

vi.mock('next-auth/react', () => ({ signIn: vi.fn(() => new Promise(() => {})) }))
vi.mock('@/components/Logo', () => ({ LogoIcon: () => null, Logo: () => null }))
vi.mock('@/lib/analytics', () => ({ trackLearningEvent: vi.fn() }))

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({ isModalOpen: false })
})
afterEach(cleanup)

it('the modal shows both sign-in options and returns to the current page', () => {
  render(<SignIn />)
  expect(screen.queryByRole('button', { name: /continue with github/i })).toBeNull()

  act(() => useAuthStore.getState().openModal())
  expect(screen.getByRole('button', { name: /continue with google/i })).toBeEnabled()
  expect(screen.queryByRole('alert')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: /continue with github/i }))
  expect(signIn).toHaveBeenCalledWith('github', undefined)
})

it('the sign-in page explains a failed sign-in and returns to where it started', async () => {
  render(
    await SignInPage({
      searchParams: Promise.resolve({
        error: 'OAuthCallback',
        callbackUrl: 'https://www.memoized.io/courses/js-track',
      }),
    }),
  )
  expect(screen.getByRole('alert')).toHaveTextContent(/couldn't finish signing you in/)

  fireEvent.click(screen.getByRole('button', { name: /continue with google/i }))
  expect(signIn).toHaveBeenCalledWith('google', { callbackUrl: '/courses/js-track' })
})

it('the sign-in page never sends someone to another site', async () => {
  render(
    await SignInPage({
      searchParams: Promise.resolve({ callbackUrl: 'https://evil.example/x' }),
    }),
  )
  expect(screen.queryByRole('alert')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /continue with github/i }))
  expect(signIn).toHaveBeenCalledWith('github', { callbackUrl: '/' })
})
