import React from 'react';

export const Chip = ({
  label,
  value,
  className = ''
}) => {
  if (value === null || value === undefined || value === '') return null;

  return (
    <span className={`inline-flex items-center bg-paper border border-ink/15 rounded-full px-3 py-1 text-[13px] font-mono text-ink shadow-sm select-none ${className}`}>
      <span className="text-ink-soft mr-1.5 font-sans font-medium">{label}:</span>
      <strong className="text-green-deep font-semibold">{value.toString()}</strong>
    </span>
  );
};
export default Chip;
