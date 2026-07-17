import React, { forwardRef } from 'react';

export const TextAreaInput = forwardRef(({
  label,
  id,
  error,
  value,
  onChange,
  placeholder = '',
  rows = 4,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label 
          htmlFor={id} 
          className="font-sans text-[14px] font-semibold text-ink"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-paper border border-ink/15 rounded-lg px-3.5 py-3 text-base text-ink placeholder-ink-soft/50 font-sans focus:outline-none focus:ring-4 focus:ring-sky focus:ring-offset-2 focus:ring-offset-paper transition-all resize-y"
        {...props}
      />
      {error && (
        <span 
          className="text-xs text-rust font-sans mt-0.5" 
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
});

TextAreaInput.displayName = 'TextAreaInput';

export default TextAreaInput;
