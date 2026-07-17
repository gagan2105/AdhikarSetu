import React from 'react';
import { useVoiceOutput } from '../../hooks/useVoiceOutput';
import { useSessionStore } from '../../store/sessionStore';
import { Button } from '../shared/Button';
import { Volume2, VolumeX, AlertTriangle, ShieldCheck } from 'lucide-react';

export const ExplanationBlock = ({
  plainReason,
  nextStep,
  schemeGuess
}) => {
  const { preferredLanguage } = useSessionStore();
  const { speak, isSpeaking, stop } = useVoiceOutput();

  const handleAudioPlayback = () => {
    if (isSpeaking) {
      stop();
    } else {
      const speech = `Here is why this happened: ${plainReason}. What to do next: ${nextStep}.`;
      speak(speech, preferredLanguage);
    }
  };

  return (
    <div className="bg-[#FBEFE0]/60 border border-yellow-deep/20 border-l-[6px] border-l-yellow-deep rounded-r-lg rounded-l-sm p-6 shadow-sm flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-deep flex-shrink-0" />
          <h4 className="font-display text-[22px] text-yellow-deep uppercase m-0 leading-none tracking-wide">
            Why This Happened
          </h4>
        </div>

        {schemeGuess && (
          <div className="inline-flex items-center gap-1 bg-sky/10 border border-sky/20 text-sky px-2.5 py-0.5 rounded font-mono text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Scheme: {schemeGuess}</span>
          </div>
        )}
      </div>

      <div className="font-sans text-[14.5px] text-ink leading-relaxed">
        <p className="mb-3">{plainReason}</p>
        <p className="font-medium bg-white/40 p-3 rounded-lg border border-yellow-deep/10 text-ink">
          <strong className="text-yellow-deep">What to do next:</strong> {nextStep}
        </p>
      </div>

      <div className="flex select-none border-t border-yellow-deep/10 pt-3">
        <Button
          variant="small-audio"
          onClick={handleAudioPlayback}
          className="flex items-center gap-1.5"
          aria-label={isSpeaking ? "Stop voice explanation audio playback" : "Hear voice explanation of this notice"}
        >
          {isSpeaking ? (
            <>
              <VolumeX className="w-4 h-4" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              <span>Hear This Explained</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
export default ExplanationBlock;
