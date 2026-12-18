'use client'

import { SignInPanel } from '@/components/SignInPanel'
import { useAuthStore } from '@/contexts/auth'
import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { IoClose } from 'react-icons/io5'

export const SignIn = () => {
  const isModalOpen = useAuthStore((state) => state.isModalOpen)
  const closeModal = useAuthStore((state) => state.closeModal)
  const modalRef = useRef<HTMLDivElement>(null)
  const [shouldRender, setShouldRender] = useState(isModalOpen)
  const [isFullyVisible, setIsFullyVisible] = useState(false)

  useEffect(() => {
    if (isModalOpen) {
      setShouldRender(true)
      setTimeout(() => setIsFullyVisible(true), 10)
      document.body.style.overflow = 'hidden'
    } else {
      setIsFullyVisible(false)
      document.body.style.overflow = ''
      setTimeout(() => setShouldRender(false), 300)
    }
  }, [isModalOpen])

  useEffect(() => {
    if (isModalOpen) {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          modalRef.current &&
          !modalRef.current.contains(event.target as Node)
        ) {
          closeModal()
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isModalOpen, closeModal])

  if (!shouldRender) return null

  return (
    <div
      className={clsx(
        'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300',
        isFullyVisible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        className={clsx(
          'relative mx-4 w-full max-w-sm transform rounded-2xl border border-zinc-700/50 bg-zinc-900 p-8 shadow-2xl transition-all duration-300',
          isFullyVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        )}
        ref={modalRef}
      >
        {/* Close button */}
        <button
          onClick={closeModal}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          <IoClose className="h-5 w-5" />
        </button>

        <SignInPanel />
      </div>
    </div>
  )
}
