import React, { useState, useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { useUiStore } from '../../store/uiStore';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { MicButton } from '../shared/MicButton';
import { TextAreaInput } from '../shared/TextAreaInput';
import { Button } from '../shared/Button';
import { StatusLine } from '../shared/StatusLine';

export const EligibilityForm = ({ onResults }) => {
  const [inputText, setInputText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { preferredLanguage, user, startGuest, accessToken } = useSessionStore();
  const { addToast } = useUiStore();
  const { isSupported, isListening, transcript, startListening, stopListening, error: voiceError } = useVoiceInput();

  // Watch for incoming Speech-to-Text transcript changes
  useEffect(() => {
    if (transcript) {
      setInputText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
      addToast('Speech transcribed successfully', 'success');
    }
  }, [transcript]);

  // Handle voice errors
  useEffect(() => {
    if (voiceError) {
      addToast(`Voice Error: ${voiceError}`, 'error');
    }
  }, [voiceError]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(preferredLanguage);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) {
      addToast('Please input details about your situation first', 'error');
      return;
    }

    setIsLoading(true);
    setStatusMessage('Reading your description and extracting key facts...');

    try {
      // 1. Ensure user has a guest session if they are not logged in
      let currentToken = accessToken;
      if (!user) {
        setStatusMessage('Starting guest session...');
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/guest`, {
          method: 'POST'
        });
        const resJson = await response.json();
        if (resJson.success) {
          startGuest(resJson.data.guestId, resJson.data.guestToken);
          currentToken = resJson.data.guestToken;
        } else {
          throw new Error('Failed to create guest session');
        }
      }

      // 2. Query eligibility matching API
      setStatusMessage('Analyzing rules and matching welfare schemes...');
      const evalResponse = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/eligibility/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({
          rawInputText: inputText,
          inputLanguage: preferredLanguage
        })
      });

      const evalData = await evalResponse.json();
      
      setIsLoading(false);
      setStatusMessage('');

      if (evalData.success) {
        onResults(evalData.data);
        addToast('Scheme search completed!', 'success');
      } else {
        addToast(evalData.message || 'Evaluation failed. Please try again.', 'error');
      }
    } catch (err) {
      setIsLoading(false);
      setStatusMessage('');
      addToast(err.message || 'Network error occurred. Please try again.', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-white border border-ink/10 rounded-post p-6 shadow-sm">
      <div className="relative">
        <TextAreaInput
          id="situation"
          label="What is going on with you right now?"
          placeholder="e.g. Main Bihar ka kisan hoon. Mere paas do acre kheti ki zameen hai. Mera saalana income 80,000 rupaye hai..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          rows={5}
        />
      </div>

      {/* Voice feedback fallbacks */}
      {!isSupported && (
        <p className="text-xs text-ink-soft/70 font-mono italic">
          ⚠️ Voice dictation is not supported on this browser. Please type your query above.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
        <div className="flex items-center gap-3">
          <MicButton
            isListening={isListening}
            onClick={handleMicToggle}
            isSupported={isSupported}
            ariaLabel="Speak your situation"
          />
          {isSupported && (
            <span className="font-mono text-xs text-ink-soft">
              {isListening ? '🔴 Recording... Tap again to stop' : '🎙️ Tap to speak in your language'}
            </span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          Find Matching Schemes →
        </Button>
      </div>

      {/* Async Loading announcement */}
      {statusMessage && (
        <StatusLine message={statusMessage} loading={isLoading} className="mt-2" />
      )}
    </form>
  );
};
export default EligibilityForm;
