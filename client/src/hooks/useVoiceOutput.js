import { useState, useEffect } from 'react';

export const useVoiceOutput = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (window.speechSynthesis) {
      setIsSupported(true);
    }
  }, []);

  const speak = (text, lang = 'hi-IN') => {
    if (!isSupported || !window.speechSynthesis) return;

    // Cancel any active speech before starting new speech
    window.speechSynthesis.cancel();

    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95; // Slightly slower rate for clarity

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      setIsSpeaking(false);
      console.error('Speech synthesis error:', e);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stop = () => {
    if (!isSupported || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop
  };
};
export default useVoiceOutput;
