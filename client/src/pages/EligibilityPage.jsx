import React, { useState } from 'react';
import { MilestoneNav } from '../components/layout/MilestoneNav';
import { EligibilityForm } from '../components/eligibility/EligibilityForm';
import { ExtractedFactsPanel } from '../components/eligibility/ExtractedFactsPanel';
import { SchemeResultsList } from '../components/eligibility/SchemeResultsList';
import { ApplicationDraftModal } from '../components/eligibility/ApplicationDraftModal';
import { useUiStore } from '../store/uiStore';
import { useSessionStore } from '../store/sessionStore';
import { StatusLine } from '../components/shared/StatusLine';

export const EligibilityPage = () => {
  const [queryResult, setQueryResult] = useState(null);
  const [activeDraft, setActiveDraft] = useState(null);
  const [isDrafting, setIsDrafting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { addToast } = useUiStore();
  const { accessToken } = useSessionStore();

  const handleQueryResults = (data) => {
    setQueryResult(data);
  };

  const handleDraftGeneration = async (schemeId) => {
    if (!queryResult?._id) return;
    
    setIsDrafting(true);
    addToast('Generating your personalized application draft...', 'info');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/applications/draft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          eligibilityQueryId: queryResult._id,
          schemeId
        })
      });

      const resJson = await response.json();
      setIsDrafting(false);

      if (resJson.success) {
        setActiveDraft(resJson.data);
        setIsModalOpen(true);
        addToast('Application draft letter generated successfully!', 'success');
      } else {
        addToast(resJson.message || 'Drafting failed. Please retry.', 'error');
      }
    } catch (err) {
      setIsDrafting(false);
      addToast('Network error generating draft. Please try again.', 'error');
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      
      {/* Page Header */}
      <div className="border-l-4 border-yellow pl-3 mb-6 select-none">
        <h2 className="font-display text-3xl text-green-deep leading-none uppercase m-0">
          Find My Welfare Schemes
        </h2>
        <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
          Milestone 1 — Enter details to evaluate eligibility rules
        </p>
      </div>

      <MilestoneNav />

      {/* Main Intake Form */}
      <EligibilityPageContent onResults={handleQueryResults} />

      {/* Extracted Profile Chips */}
      {queryResult?.extractedFacts && (
        <ExtractedFactsPanel facts={queryResult.extractedFacts} />
      )}

      {/* Drafting loader indicator */}
      {isDrafting && (
        <StatusLine message="Connecting to AI writer and drafting application..." loading={true} className="mt-4" />
      )}

      {/* Schemes Results list */}
      {queryResult?.matchedSchemes && (
        <SchemeResultsList
          matchedList={queryResult.matchedSchemes}
          onDraftClick={handleDraftGeneration}
        />
      )}

      {/* Application Cover Letter Modal editor */}
      <ApplicationDraftModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialDraft={activeDraft}
      />

    </main>
  );
};

// Extracted for clean rendering
const EligibilityPageContent = ({ onResults }) => {
  return (
    <div className="mt-4">
      <EligibilityForm onResults={onResults} />
    </div>
  );
};

export default EligibilityPage;
