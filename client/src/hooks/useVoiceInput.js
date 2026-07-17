import { useState, useEffect, useRef } from 'react';

export const useVoiceInput = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState(null);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Web Speech API interfaces
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      rec.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      rec.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onerror = (event) => {
        setIsListening(false);
        setError(event.error);
        console.error('Speech recognition error:', event.error);
      };

      recognitionRef.current = rec;
    } else {
      setIsSupported(false);
    }
  }, []);

  const startListening = (lang = 'hi-IN') => {
    if (!isSupported || !recognitionRef.current) return;
    
    // Clear transcript before new recording starts
    setTranscript('');
    recognitionRef.current.lang = lang;
    
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('SpeechRecognition start failed or already active:', err);
    }
  };

  const stopListening = () => {
    if (!isSupported || !recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.warn('SpeechRecognition stop failed:', err);
    }
  };

  return {
    isSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
    error
  };
};
export default useVoiceInput;
