'use client'

import type { ReactNode } from 'react'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { AnimatePresence, m } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/utils/theme'
import { focusRing } from '@/utils/ui'
import { dialog, fadeIn } from '@/utils/motion'

interface AppDialogProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** Centred modal with focus trapping, Escape to close and a scrollable body. */
export default function AppDialog({ isOpen, onClose, title, children }: AppDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog static open onClose={onClose} className="relative z-[60]">
          <m.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={fadeIn}
            aria-hidden="true"
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
              <DialogPanel
                as={m.div}
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={dialog}
                className="relative w-full max-w-md space-y-4 rounded-2xl bg-[var(--theme-surface)] p-5 text-[var(--theme-text)] shadow-2xl sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <DialogTitle className="min-w-0 break-words text-xl font-bold">{title}</DialogTitle>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className={cn(
                      'grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]',
                      focusRing
                    )}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                {children}
              </DialogPanel>
            </div>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  )
}
