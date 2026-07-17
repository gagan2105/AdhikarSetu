import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { eligibilityApi } from '../../api/eligibility.api';
import { useUiStore } from '../../store/uiStore';
import { Button } from '../shared/Button';
import { X, Copy, Check, Save } from 'lucide-react';

export const ApplicationDraftModal = ({
  isOpen,
  onClose,
  initialDraft = null
}) => {
  const [draftText, setDraftText] = useState('');
  const [status, setStatus] = useState('draft');
  const [copied, setCopied] = useState(false);
  
  const { addToast } = useUiStore();

  // Load initial draft data when it changes
  useEffect(() => {
    if (initialDraft) {
      setDraftText(initialDraft.draftText || '');
      setStatus(initialDraft.status || 'draft');
    }
  }, [initialDraft]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => eligibilityApi.updateApplication(id, data),
    onSuccess: (updatedData) => {
      addToast('Application draft saved successfully', 'success');
      setStatus(updatedData.status);
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to save changes', 'error');
    }
  });

  if (!isOpen || !initialDraft) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      addToast('Draft copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  const handleSave = (newStatus = 'edited') => {
    updateMutation.mutate({
      id: initialDraft._id,
      data: {
        draftText,
        status: newStatus
      }
    });
  };

  return (
    <div 
      className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-paper border border-ink/10 rounded-post w-full max-w-2xl shadow-xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-green-deep text-paper rounded-t-lg border-b-4 border-yellow">
          <h3 id="modal-title" className="font-display text-2xl text-paper tracking-wider uppercase m-0 leading-none">
            Your Cover Letter Application
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-paper-dim hover:text-paper hover:bg-green transition-colors outline-none"
            aria-label="Close modal dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-4">
          <p className="font-sans text-xs sm:text-[13px] text-ink-soft">
            Review and personalize the cover letter application below. Be sure to replace brackets like <code>[Your Name]</code> before submitting.
          </p>

          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            disabled={updateMutation.isLoading}
            className="w-full h-80 bg-white border border-ink/15 rounded-lg p-4 font-mono text-[13px] text-ink focus:outline-none focus:ring-4 focus:ring-sky focus:ring-offset-2 focus:ring-offset-paper transition-all resize-none leading-relaxed"
            aria-label="Cover letter body text"
          />

          <div className="flex items-center justify-between text-xs font-mono text-ink-soft">
            <span>Status: <strong className="uppercase text-rust">{status}</strong></span>
            <span>Word count: {draftText.split(/\s+/).filter(Boolean).length} words</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 bg-paper-dim border-t border-ink/10 rounded-b-sm select-none">
          <Button
            variant="secondary"
            onClick={handleCopy}
            className="flex items-center gap-1.5 py-2 px-4"
          >
            {copied ? <Check className="w-4 h-4 text-green" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => handleSave('edited')}
            loading={updateMutation.isLoading}
            className="flex items-center gap-1.5 py-2 px-4"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </Button>

          <Button
            variant="primary"
            onClick={() => handleSave('submitted')}
            loading={updateMutation.isLoading}
            className="flex items-center gap-1.5 py-2.5 px-5"
          >
            <span>Mark Submitted</span>
          </Button>
        </div>

      </div>
    </div>
  );
};
export default ApplicationDraftModal;
