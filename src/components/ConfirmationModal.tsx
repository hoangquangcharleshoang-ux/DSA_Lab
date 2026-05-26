import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, RotateCw, CheckCircle, ShieldAlert } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info' | 'success';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy bỏ',
  type = 'warning',
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative bg-zinc-910 border border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl z-10 text-left font-sans"
          >
            <div className="flex items-start gap-4">
              {/* Icon Container depending on type */}
              <div
                className={`p-3 rounded-xl shrink-0 ${
                  type === 'danger'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    : type === 'warning'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-505/20'
                }`}
              >
                {type === 'danger' && <Trash2 className="w-6 h-6" />}
                {type === 'warning' && <AlertTriangle className="w-6 h-6" />}
                {type === 'success' && <CheckCircle className="w-6 h-6" />}
                {type === 'info' && <ShieldAlert className="w-6 h-6" />}
              </div>

              {/* Title and Message */}
              <div className="space-y-1.5 flex-1">
                <h3 className="text-base font-bold text-zinc-100 font-display">
                  {title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {message}
                </p>
              </div>
            </div>

            {/* Actions button row */}
            <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-zinc-850/60">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200 text-zinc-350 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`px-4.5 py-2 text-zinc-50 text-xs font-bold rounded-xl transition shadow-md cursor-pointer ${
                  type === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-505 active:bg-rose-700'
                    : type === 'warning'
                    ? 'bg-amber-600 hover:bg-amber-505 active:bg-amber-700'
                    : type === 'success'
                    ? 'bg-emerald-600 hover:bg-emerald-505 active:bg-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-555 active:bg-indigo-700'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
