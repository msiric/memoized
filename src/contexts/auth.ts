import { UserWithSubscriptionsAndProgress } from '@/types'
import { create } from 'zustand'

interface AuthStore {
  user: UserWithSubscriptionsAndProgress | null | undefined
  isModalOpen: boolean
  /** Set from the sign-out click until the page reloads signed out. */
  signingOut: boolean
  setSigningOut: (value: boolean) => void
  setUser: (data: UserWithSubscriptionsAndProgress | null) => void
  toggleModal: () => void
  openModal: () => void
  closeModal: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: undefined,
  isModalOpen: false,
  signingOut: false,
  setSigningOut: (value) => set({ signingOut: value }),
  setUser: (data) => set({ user: data }),
  toggleModal: () => set((state) => ({ isModalOpen: !state.isModalOpen })),
  openModal: () => set({ isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false }),
}))
