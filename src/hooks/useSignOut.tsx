'use client'

import { signOut as nextAuthSignOut } from 'next-auth/react'
import { useAuthStore } from '@/contexts/auth'
import { useContentStore } from '@/contexts/progress'

export const useSignOut = () => {
  const signOut = () => {
    useContentStore.getState().setProgressOwner(null)
    const auth = useAuthStore.getState()
    // The session ends only when the server answers; until then the header
    // shows a disabled "Signing out" in place of the account menu, whose
    // user data was just cleared (on a slow connection it was an empty,
    // still-clickable button).
    auth.setSigningOut(true)
    auth.setUser(null)
    nextAuthSignOut().catch(() => auth.setSigningOut(false))
  }

  return { signOut }
}
