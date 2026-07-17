import React, { useState, useEffect } from 'react';
import { Button } from '../shared/Button';
import { useUiStore } from '../../store/uiStore';
import { Copy, Check, FileText } from 'lucide-react';

export const AppealLetterBlock = ({
  appealLetterText = ''
}) => {
  const [editableLetter, setEditableLetter] = useState('');
  const [copied, setCopied] = useState(false);
  const { addToast } = useUiStore();

  useEffect(() => {
    if (appealLetterText) {
      setEditableLetter(appealLetterText);
    }
  }, [appealLetterText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editableLetter);
      setCopied(true);
      addToast('Appeal letter copied!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  return (
    <div className="bg-[#EAF1EC]/60 border border-green/20 border-l-[6px] border-l-green rounded-r-lg rounded-l-sm p-6 shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5 text-green-deep flex-shrink-0" />
        <h4 className="font-display text-[22px] text-green-deep uppercase m-0 leading-none tracking-wide">
          Draft Appeal Letter
        </h4>
      </div>

      <p className="font-sans text-xs sm:text-[13px] text-ink-soft">
        Edit this letter below to include details like names or reference IDs before copying.
      </p>

      <textarea
        value={editableLetter}
        onChange={(e) => setEditableLetter(e.target.value)}
        rows={10}
        className="w-full bg-white border border-green/10 rounded-lg p-4 font-mono text-[13px] text-ink leading-relaxed focus:outline-none focus:ring-4 focus:ring-sky focus:ring-offset-2 focus:ring-offset-paper transition-all resize-y"
        aria-label="Appeal letter text body"
      />

      <div className="flex select-none border-t border-green/10 pt-3">
        <Button
          variant="primary"
          onClick={handleCopy}
          className="flex items-center gap-1.5"
        >
          {copied ? <Check className="w-4 h-4 text-yellow" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied to Clipboard' : 'Copy Appeal Letter'}</span>
        </Button>
      </div>
    </div>
  );
};
export default AppealLetterBlock;
