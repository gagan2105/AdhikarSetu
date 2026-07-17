import React, { useState } from 'react';
import { MilestoneNav } from '../components/layout/MilestoneNav';
import { NoticeInputForm } from '../components/rejection/NoticeInputForm';
import { ExplanationBlock } from '../components/rejection/ExplanationBlock';
import { AppealLetterBlock } from '../components/rejection/AppealLetterBlock';

export const RejectionPage = () => {
  const [explanationResult, setExplanationResult] = useState(null);

  const handleExplanationResults = (data) => {
    setExplanationResult(data);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      
      {/* Page Header */}
      <div className="border-l-4 border-yellow pl-3 mb-6 select-none">
        <h2 className="font-display text-3xl text-green-deep leading-none uppercase m-0">
          Explain My Rejection Notice
        </h2>
        <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
          Milestone 2 — Resolve denials and auto-draft appeals
        </p>
      </div>

      <MilestoneNav />

      {/* Notice intake input forms */}
      <div className="mt-4">
        <NoticeInputForm onExplanation={handleExplanationResults} />
      </div>

      {/* Explanations & Appeals output blocks */}
      {explanationResult && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <ExplanationBlock
            plainReason={explanationResult.plainReason}
            nextStep={explanationResult.nextStep}
            schemeGuess={explanationResult.schemeGuess}
          />
          <AppealLetterBlock
            appealLetterText={explanationResult.appealLetterDraft}
          />
        </div>
      )}

    </main>
  );
};
export default RejectionPage;
