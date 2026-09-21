import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Modal } from './Modal';
import { BottomSheet } from './BottomSheet';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const confirmBtnStyles = {
    danger: 'bg-rose-600 active:bg-rose-700 text-white',
    warning: 'bg-amber-600 active:bg-amber-700 text-white',
    primary: 'bg-blue-600 active:bg-blue-700 text-white',
  }[variant];

  const content = (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-full shrink-0 ${
          variant === 'danger' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400' : 'bg-amber-100 text-amber-600'
        }`}>
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {message}
          </p>
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="flex items-center gap-2.5 w-full sm:w-auto">
      <button
        onClick={onClose}
        disabled={loading}
        className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 active:bg-slate-100 dark:active:bg-slate-800"
      >
        {cancelLabel}
      </button>
      <button
        onClick={onConfirm}
        disabled={loading}
        className={`flex-1 sm:flex-initial min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-colors ${confirmBtnStyles}`}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile: BottomSheet */}
      <div className="sm:hidden">
        <BottomSheet
          isOpen={isOpen}
          onClose={onClose}
          title={title}
          footer={footer}
        >
          {content}
        </BottomSheet>
      </div>

      {/* Desktop/Tablet: Centered Modal */}
      <div className="hidden sm:block">
        <Modal
          isOpen={isOpen}
          onClose={onClose}
          title={title}
          footer={footer}
          maxWidth="md"
        >
          {content}
        </Modal>
      </div>
    </>
  );
};
