import { AnimatePresence, motion } from 'motion/react'
import { dismissToast, useToasts } from '../lib/toast'

export function Toasts() {
  const toasts = useToasts()
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
            className="pointer-events-auto flex items-center gap-4 rounded-lg border border-line bg-raised py-2 pr-2 pl-4 text-[13px] shadow-[0_12px_32px_-8px_rgb(0_0_0/0.4)]"
          >
            <span>{t.message}</span>
            {t.action ? (
              <button
                onClick={() => {
                  t.action!.run()
                  dismissToast(t.id)
                }}
                className="rounded-md px-2 py-1 font-medium text-fg hover:bg-surface"
              >
                {t.action.label}
              </button>
            ) : (
              <span className="w-1" />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
