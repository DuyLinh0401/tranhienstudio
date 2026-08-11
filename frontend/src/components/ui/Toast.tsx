'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

type ToastListener = (toasts: ToastMessage[]) => void;

let toastsState: ToastMessage[] = [];
const listeners: Set<ToastListener> = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener([...toastsState]));
};

export const toast = {
  success: (message: string, duration = 3500) => {
    toast.show('success', message, duration);
  },
  error: (message: string, duration = 4000) => {
    toast.show('error', message, duration);
  },
  warning: (message: string, duration = 4000) => {
    toast.show('warning', message, duration);
  },
  info: (message: string, duration = 3500) => {
    toast.show('info', message, duration);
  },
  show: (type: ToastType, message: string, duration = 3500) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5);
    const newToast: ToastMessage = { id, type, message, duration };
    toastsState = [newToast, ...toastsState.slice(0, 4)];
    notifyListeners();

    if (duration > 0) {
      setTimeout(() => {
        toast.dismiss(id);
      }, duration);
    }
  },
  dismiss: (id: string) => {
    toastsState = toastsState.filter((t) => t.id !== id);
    notifyListeners();
  },
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const listener: ToastListener = (updatedToasts) => {
      setToasts(updatedToasts);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] space-y-3 max-w-md w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto p-4 rounded border shadow-2xl backdrop-blur-md flex items-start justify-between gap-3 transition-all duration-300 animate-in slide-in-from-top-4 ${
            t.type === 'success'
              ? 'bg-luxury-dark text-white border-luxury-wood/50'
              : t.type === 'error'
              ? 'bg-red-950 text-white border-red-500/50'
              : t.type === 'warning'
              ? 'bg-amber-950 text-white border-amber-500/50'
              : 'bg-luxury-dark text-cream-100 border-luxury-border'
          }`}
        >
          <div className="flex items-start gap-3">
            {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
            {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-luxury-wood shrink-0 mt-0.5" />}

            <div className="space-y-0.5">
              <p className="text-xs font-semibold tracking-wide">
                {t.type === 'success' && 'Thành Công'}
                {t.type === 'error' && 'Cảnh Báo / Lỗi'}
                {t.type === 'warning' && 'Thông Báo'}
                {t.type === 'info' && 'Thông Tin'}
              </p>
              <p className="text-xs font-light leading-relaxed text-white/90">{t.message}</p>
            </div>
          </div>

          <button
            onClick={() => toast.dismiss(t.id)}
            className="text-white/60 hover:text-white transition-colors p-1 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
