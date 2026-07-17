import React from 'react';

export const MicButton = ({
  isListening,
  onClick,
  isSupported = true,
  ariaLabel = "Toggle voice input"
}) => {
  // Graceful degradation: do not render a non-functional button if Web Speech is unsupported
  if (!isSupported) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-12 h-12 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-250 select-none outline-none ${
        isListening
          ? 'bg-rust border-rust text-paper mic-listening'
          : 'bg-paper border-green-deep text-green-deep hover:bg-paper-dim'
      }`}
      aria-label={ariaLabel}
      aria-pressed={isListening}
    >
      <span className="text-xl" role="img" aria-hidden="true">
        {isListening ? '🛑' : '🎙️'}
      </span>
    </button>
  );
};
export default MicButton;
