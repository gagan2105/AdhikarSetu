import React, { useState, useEffect, useRef } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { useUiStore } from '../../store/uiStore';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { MicButton } from '../shared/MicButton';
import { TextAreaInput } from '../shared/TextAreaInput';
import { Button } from '../shared/Button';
import { StatusLine } from '../shared/StatusLine';
import { Upload, File, FileImage, X } from 'lucide-react';
import { SampleNoticePicker } from './SampleNoticePicker';

export const NoticeInputForm = ({ onExplanation }) => {
  const [inputText, setInputText] = useState('');
  const [file, setFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fileInputRef = useRef(null);

  const { preferredLanguage, user, startGuest, accessToken } = useSessionStore();
  const { addToast } = useUiStore();
  const { isSupported, isListening, transcript, startListening, stopListening, error: voiceError } = useVoiceInput();

  // STT hook response watch
  useEffect(() => {
    if (transcript) {
      setInputText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
      addToast('Speech transcribed', 'success');
    }
  }, [transcript]);

  // Voice errors watch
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

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(selectedFile.type)) {
        addToast('Only photo uploads (JPEG/PNG/WEBP) are supported for OCR', 'error');
        return;
      }
      setFile(selectedFile);
      addToast(`Photo selected: ${selectedFile.name}`, 'info');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(droppedFile.type)) {
        addToast('Only photo uploads (JPEG/PNG/WEBP) are supported for OCR', 'error');
        return;
      }
      setFile(droppedFile);
      addToast(`Photo dropped: ${droppedFile.name}`, 'info');
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSampleSelect = (sampleText) => {
    setInputText(sampleText);
    setFile(null);
    addToast('Sample notice loaded', 'success');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim() && !file) {
      addToast('Please type the notice text, speak it, or upload a photo first', 'error');
      return;
    }

    setIsLoading(true);
    setStatusMessage(file ? 'Uploading notice photo and executing OCR scan...' : 'Analyzing the notice and translating rules...');

    try {
      // 1. Create a guest session if they do not exist
      let currentToken = accessToken;
      if (!user) {
        setStatusMessage('Creating guest session...');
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

      // 2. Perform either text query or file OCR upload query
      let resJson;
      const headers = { 'Authorization': `Bearer ${currentToken}` };

      if (file) {
        setStatusMessage('Scanning image and running OCR (Sharp + Tesseract)...');
        const formData = new FormData();
        formData.append('file', file);
        
        const uploadRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/rejections/explain`, {
          method: 'POST',
          headers,
          body: formData
        });
        resJson = await uploadRes.json();
      } else {
        setStatusMessage('Explaining notice details (Claude 3.5 Sonnet)...');
        const textRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/rejections/explain`, {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            originalText: inputText
          })
        });
        resJson = await textRes.json();
      }

      setIsLoading(false);
      setStatusMessage('');

      if (resJson.success) {
        onExplanation(resJson.data);
        addToast('Notice successfully parsed and explained!', 'success');
      } else {
        addToast(resJson.message || 'Analysis failed. Please verify content.', 'error');
      }

    } catch (err) {
      setIsLoading(false);
      setStatusMessage('');
      addToast(err.message || 'Connection error. Please try again.', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-white border border-ink/10 rounded-post p-6 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: Text Area & Voice */}
        <div className="flex flex-col gap-3">
          <TextAreaInput
            id="rejectionText"
            label="Type or Speak your rejection notice text"
            placeholder="Paste the confusing letter or document details here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading || !!file}
            rows={6}
          />
          <div className="flex items-center gap-3">
            <MicButton
              isListening={isListening}
              onClick={handleMicToggle}
              isSupported={isSupported && !file}
              ariaLabel="Speak your notice"
            />
            {isSupported && !file && (
              <span className="font-mono text-[11px] text-ink-soft select-none">
                {isListening ? '🔴 Recording...' : '🎙️ Tap to read notice aloud'}
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Photo uploads drop-zone */}
        <div className="flex flex-col">
          <span className="font-sans text-[14px] font-semibold text-ink mb-1.5">
            Or upload a photo of the notice letter
          </span>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 min-h-[160px] ${
              file
                ? 'border-green bg-green/5'
                : 'border-ink/20 bg-paper/30 hover:bg-paper-dim/40'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={isLoading}
            />

            {file ? (
              <div className="flex flex-col items-center gap-2">
                <FileImage className="w-10 h-10 text-green" />
                <span className="font-sans text-xs font-semibold text-ink break-all max-w-[200px]">
                  {file.name}
                </span>
                <span className="font-mono text-[10px] text-ink-soft">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile();
                  }}
                  className="flex items-center gap-1 text-[11px] text-rust hover:underline mt-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 select-none">
                <Upload className="w-8 h-8 text-ink-soft/60" />
                <span className="font-sans text-xs font-medium text-ink">
                  Drag and drop a photo here, or click to browse
                </span>
                <span className="font-mono text-[10px] text-ink-soft/70">
                  Supports PNG, JPG, JPEG up to 5MB
                </span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Sample Tags Pickers */}
      <SampleNoticePicker onSelect={handleSampleSelect} disabled={isLoading} />

      <div className="flex items-center justify-end border-t border-ink/5 pt-3">
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          Explain Rejection →
        </Button>
      </div>

      {statusMessage && (
        <StatusLine message={statusMessage} loading={isLoading} className="mt-2" />
      )}
    </form>
  );
};
export default NoticeInputForm;
