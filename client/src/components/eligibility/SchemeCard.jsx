import React from 'react';
import { useVoiceOutput } from '../../hooks/useVoiceOutput';
import { useSessionStore } from '../../store/sessionStore';
import { Button } from '../shared/Button';
import { Volume2, VolumeX, FileText } from 'lucide-react';

export const SchemeCard = ({
  scheme,
  matchInfo,
  onDraftClick
}) => {
  const { preferredLanguage } = useSessionStore();
  const { speak, isSpeaking, stop } = useVoiceOutput();

  const confidence = matchInfo?.confidence || 'Medium';
  const whyReason = matchInfo?.why || 'Matches based on your demographic profile';

  // Determine bottom border color based on confidence score
  const getBorderColor = () => {
    switch (confidence) {
      case 'High':
        return 'border-b-green';
      case 'Medium':
        return 'border-b-yellow-deep';
      case 'Low':
      default:
        return 'border-b-rust';
    }
  };

  const handleAudioPlayback = () => {
    if (isSpeaking) {
      stop();
    } else {
      const speechText = `${scheme.name}. ${whyReason}. Benefits include: ${scheme.benefitAmount}. Documents required: ${scheme.documentsRequired.join(', ')}.`;
      speak(speechText, preferredLanguage);
    }
  };

  return (
    <div className={`bg-white border border-ink/10 milestone-post ${getBorderColor()} p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}>
      <div>
        <div className="flex justify-between items-start gap-4">
          <div>
            <h4 className="font-display text-2xl text-green-deep tracking-wide leading-tight m-0 normal-case">
              {scheme.name}
            </h4>
            <span className="font-mono text-[11px] text-ink-soft bg-paper-dim px-2.5 py-0.5 rounded-full mt-1.5 inline-block">
              {scheme.category} · {scheme.level} · {scheme.applicationMode}
            </span>
          </div>
          <span className={`font-mono text-xs px-2.5 py-1 rounded font-bold uppercase tracking-wider text-paper select-none ${
            confidence === 'High' ? 'bg-green' : confidence === 'Medium' ? 'bg-yellow-deep' : 'bg-rust'
          }`}>
            {confidence} Match
          </span>
        </div>

        {/* Why user qualifies */}
        <p className="text-sm font-sans text-ink leading-relaxed mt-4 bg-paper-dim/20 p-3 rounded-lg border-l-4 border-sky">
          <strong>Why you qualify:</strong> {whyReason}
        </p>

        {/* Scheme benefits & details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 font-sans text-[13.5px]">
          <div className="bg-paper/40 p-3 rounded-lg border border-ink/5">
            <span className="font-semibold text-ink-soft block mb-1">Benefit Details</span>
            <span className="text-ink font-medium">{scheme.benefitAmount} ({scheme.benefitType})</span>
          </div>
          <div className="bg-paper/40 p-3 rounded-lg border border-ink/5">
            <span className="font-semibold text-ink-soft block mb-1">Documents Needed</span>
            <span className="text-ink font-medium">{scheme.documentsRequired.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-2 select-none border-t border-ink/5">
        <Button
          variant="small-audio"
          onClick={handleAudioPlayback}
          className="flex items-center gap-1.5"
          aria-label={isSpeaking ? "Stop speech audio description" : "Hear audio description of this scheme"}
        >
          {isSpeaking ? (
            <>
              <VolumeX className="w-4 h-4" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              <span>Hear This</span>
            </>
          )}
        </Button>

        <Button
          variant="small"
          onClick={onDraftClick}
          className="flex items-center gap-1.5"
          aria-label="Generate application cover letter draft"
        >
          <FileText className="w-4 h-4" />
          <span>Draft Application</span>
        </Button>
      </div>
    </div>
  );
};
export default SchemeCard;
