import React from 'react';

export const StatusLine = ({
  message,
  loading = false,
  error = false,
  className = ''
}) => {
  if (!message) return null;

  return (
    <div 
      className={`flex items-center gap-3 p-3 text-sm font-sans rounded-lg ${
        error 
          ? 'text-rust bg-rust/5 border border-rust/15' 
          : 'text-ink-soft bg-paper-dim/40'
      } ${className}`}
      aria-live="polite"
      role="status"
    >
      {loading && (
        <span 
          className="w-4 h-4 border-2 border-ink/20 border-t-green-deep rounded-full animate-spin-custom flex-shrink-0"
          aria-hidden="true" 
        />
      )}
      <span className="leading-none">{message}</span>
    </div>
  );
};
export default StatusLine;
