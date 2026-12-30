'use client';

// Reusable confirmation modal (replaces the browser's native confirm()).
// Usage:
//   {showModal && (
//     <ConfirmDialog
//       title="Cancel Order"
//       message="This will cancel your order. Continue?"
//       confirmLabel="Cancel Order"
//       danger
//       onConfirm={handleConfirm}
//       onClose={handleClose}
//     />
//   )}

import { AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        onClick={busy ? undefined : onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-gray-100"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start gap-4">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                danger ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h3 id="confirm-dialog-title" className="text-lg font-bold text-gray-900">
                {title}
              </h3>
              <p className="mt-1 text-sm leading-6 text-gray-500">{message}</p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              // Focus the SAFE action so Enter/Space cannot trigger a
              // destructive confirm by accident.
              autoFocus
              className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand hover:bg-brand-dark'
              }`}
            >
              {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
