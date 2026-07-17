import React from 'react';
import { useUiStore } from '../../store/uiStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export const ToastItem = ({ id, message, type }) => {
  const removeToast = useUiStore((state) => state.removeToast);

  const getStyle = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-paper border-green text-green-deep',
          icon: <CheckCircle className="w-5 h-5 text-green" />
        };
      case 'error':
        return {
          bg: 'bg-paper border-rust text-rust',
          icon: <AlertCircle className="w-5 h-5 text-rust" />
        };
      case 'info':
      default:
        return {
          bg: 'bg-paper border-sky text-sky',
          icon: <Info className="w-5 h-5 text-sky" />
        };
    }
  };

  const { bg, icon } = getStyle();

  return (
    <div
      role="alert"
      className={`flex items-center gap-3 w-80 max-w-full p-4 rounded-lg border-l-4 shadow-md transition-all duration-300 transform translate-x-0 ${bg}`}
    >
      <div className="flex-shrink-0">{icon}</div>
      <div className="flex-1 font-sans text-xs sm:text-[13.5px] font-medium leading-tight">
        {message}
      </div>
      <button
        onClick={() => removeToast(id)}
        className="flex-shrink-0 p-1 text-ink-soft/40 hover:text-ink-soft hover:bg-ink/5 rounded-full transition-colors outline-none"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastContainer = () => {
  const toasts = useUiStore((state) => state.toasts);

  if (toasts.length === 0) return null;

  return (
    <div 
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 select-none"
      aria-live="assertive"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  );
};

export default ToastContainer;
