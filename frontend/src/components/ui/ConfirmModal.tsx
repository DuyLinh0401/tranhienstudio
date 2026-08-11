'use client';

import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title = 'Xác Nhận Thao Tác',
  message = 'Bạn có chắc chắn muốn thực hiện thao tác này?',
  confirmText = 'Xác Nhận Xóa',
  cancelText = 'Hủy Thao Tác',
  isDanger = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-luxury-border max-w-md w-full p-6 md:p-8 shadow-2xl space-y-6 relative rounded-none">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
              isDanger ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-luxury-wood/10 text-luxury-wood border border-luxury-wood/30'
            }`}
          >
            {isDanger ? <Trash2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </div>

          <div className="space-y-1.5 pt-1">
            <h3 className="font-serif text-xl font-semibold text-luxury-dark">{title}</h3>
            <p className="text-xs text-luxury-muted leading-relaxed font-light">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-luxury-border/60">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-luxury-border text-xs uppercase tracking-wider font-semibold hover:bg-cream-100 transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-6 py-2.5 text-white text-xs uppercase tracking-widest font-semibold transition-colors shadow-md flex items-center gap-1.5 ${
              isDanger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-luxury-dark hover:bg-luxury-wood'
            }`}
          >
            {isDanger && <Trash2 className="w-3.5 h-3.5" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
