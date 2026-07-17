import React from 'react';

export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'secondary':
        return 'btn-secondary';
      case 'small':
        return 'btn-small';
      case 'small-audio':
        return 'btn-small-audio';
      case 'primary':
      default:
        return 'btn-primary';
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${getVariantClass()} ${className}`}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-paper-dim border-t-current rounded-full animate-spin-custom mr-1.5" />
      )}
      {children}
    </button>
  );
};
export default Button;
