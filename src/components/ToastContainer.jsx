import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { usePhotobooth } from '../context/PhotoboothContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = usePhotobooth();

  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'success'
              ? CheckCircle2
              : toast.type === 'error'
              ? AlertCircle
              : Info;
          const badgeColor =
            toast.type === 'success'
              ? 'bg-[#B9D9C2]'
              : toast.type === 'error'
              ? 'bg-[#EEA6BA]'
              : 'bg-[#C5D6F5]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-[#493D48] bg-[#FFF8F3] dark:bg-[#2F242D] px-3.5 py-2.5 shadow-sticker"
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${badgeColor} text-[#493D48]`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-xs sm:text-sm font-semibold text-[#493D48] dark:text-[#FFF8F3]">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="ml-1 rounded-lg p-1 text-[#493D48]/60 hover:text-[#493D48] dark:text-[#FFF8F3]/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
