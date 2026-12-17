import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/contexts/auth'
import { AuthButton } from './AuthButton'

const session = { user: { name: 'Ada Lovelace', email: 'ada@example.invalid', image: null }, userId: 'u1', expires: '2099-01-01' }
let finishSignOut: () => void = () => {}
vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: session, status: 'authenticated' }),
  // A slow connection: the session ends only when the server answers.
  signOut: vi.fn(() => new Promise<void>((done) => { finishSignOut = done })),
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/actions/createPortal', () => ({ createPortal: vi.fn() }))

const signedIn = { name: 'Ada Lovelace', email: 'ada@example.invalid', image: null } as never

beforeEach(() => useAuthStore.setState({ user: signedIn, signingOut: false }))
afterEach(() => { cleanup(); finishSignOut() })

it('shows a disabled "Signing out" from the click until the session ends', async () => {
  render(<AuthButton />)
  fireEvent.click(screen.getByRole('button', { name: /open user menu/i }))
  fireEvent.click(screen.getByRole('button', { name: /sign out/i }))
  const busy = await screen.findByRole('button', { name: 'Signing out' })
  expect(busy).toBeDisabled()
  expect(screen.queryByRole('button', { name: /open user menu/i })).toBeNull()
})

it('names the signed-in person while their account data is still loading', () => {
  useAuthStore.setState({ user: undefined })
  render(<AuthButton />)
  const trigger = screen.getByRole('button', { name: /open user menu/i })
  expect(trigger).toHaveTextContent('AL')
})

it('lets the person try again if signing out fails', async () => {
  const { signOut } = await import('next-auth/react')
  vi.mocked(signOut).mockRejectedValueOnce(new Error('offline'))
  render(<AuthButton />)
  fireEvent.click(screen.getByRole('button', { name: /open user menu/i }))
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /sign out/i })) })
  expect(useAuthStore.getState().signingOut).toBe(false)
})
