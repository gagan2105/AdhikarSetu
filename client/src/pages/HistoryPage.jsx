import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { eligibilityApi } from '../../api/eligibility.api';
import { rejectionApi } from '../../api/rejection.api';
import { Calendar, Layers, AlertCircle, FileText, ArrowRight } from 'lucide-react';

export const HistoryPage = () => {
  const [activeTab, setActiveTab] = useState('schemes');

  // Fetch eligibility queries history
  const { 
    data: eligHistory = [], 
    isLoading: eligLoading,
    isError: eligError
  } = useQuery({
    queryKey: ['eligibilityHistory'],
    queryFn: eligibilityApi.getHistory,
    refetchOnWindowFocus: true
  });

  // Fetch rejection notices history
  const { 
    data: rejectHistory = [], 
    isLoading: rejectLoading,
    isError: rejectError
  } = useQuery({
    queryKey: ['rejectionHistory'],
    queryFn: rejectionApi.getHistory,
    refetchOnWindowFocus: true
  });

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      {/* Page Header */}
      <div className="border-l-4 border-yellow pl-3 mb-6 select-none">
        <h2 className="font-display text-3xl text-green-deep leading-none uppercase m-0">
          My Case History
        </h2>
        <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
          Review your past AI assessments, demographic facts, and drafted letters
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ink/10 mb-6 font-sans text-sm font-semibold select-none">
        <button
          onClick={() => setActiveTab('schemes')}
          className={`px-4 py-2 border-b-2 transition-all outline-none ${
            activeTab === 'schemes'
              ? 'border-green-deep text-green-deep'
              : 'border-transparent text-ink-soft hover:text-ink hover:border-ink/20'
          }`}
        >
          Scheme Discovery ({eligHistory.length})
        </button>
        <button
          onClick={() => setActiveTab('rejections')}
          className={`px-4 py-2 border-b-2 transition-all outline-none ${
            activeTab === 'rejections'
              ? 'border-green-deep text-green-deep'
              : 'border-transparent text-ink-soft hover:text-ink hover:border-ink/20'
          }`}
        >
          Rejections Explained ({rejectHistory.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'schemes' && (
          <EligibilityHistoryList
            history={eligHistory}
            loading={eligLoading}
            error={eligError}
          />
        )}

        {activeTab === 'rejections' && (
          <RejectionHistoryList
            history={rejectHistory}
            loading={rejectLoading}
            error={rejectError}
          />
        )}
      </div>

    </main>
  );
};

// Subcomponent: Eligibility History List
const EligibilityHistoryList = ({ history, loading, error }) => {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Failed to load eligibility search history." />;
  if (history.length === 0) return <EmptyState text="No scheme searches found in your history yet." />;

  return (
    <div className="flex flex-col gap-6">
      {history.map((item) => (
        <div key={item._id} className="bg-white border border-ink/10 rounded-post p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 pb-3">
            <span className="flex items-center gap-1.5 font-mono text-xs text-ink-soft select-none">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(item.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-paper-dim text-ink-soft select-none">
              Lang: {item.inputLanguage}
            </span>
          </div>

          <div className="mt-3 font-sans">
            <div className="text-xs text-ink-soft font-semibold select-none">Your input situation:</div>
            <p className="text-[14px] text-ink italic leading-relaxed mt-1">"{item.rawInputText}"</p>
          </div>

          {/* Facts chips */}
          <div className="mt-4">
            <div className="text-xs text-ink-soft font-semibold select-none mb-1.5">Extracted Profile:</div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(item.extractedFacts || {})
                .filter(([_, v]) => v !== null && v !== undefined && v !== '')
                .map(([k, v]) => (
                  <span key={k} className="font-mono text-[11px] bg-paper border border-ink/10 rounded px-2 py-0.5 text-ink-soft select-none">
                    <strong>{k.replace(/_/g, ' ')}:</strong> {v.toString()}
                  </span>
                ))}
            </div>
          </div>

          {/* Scheme Matches */}
          <div className="mt-4">
            <div className="text-xs text-ink-soft font-semibold select-none mb-2">Matched Entitlements:</div>
            <div className="flex flex-col gap-2">
              {item.matchedSchemes.map((scheme, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs font-sans p-2 rounded bg-paper/30 border border-ink/5">
                  <span className={`font-mono text-[10px] uppercase font-bold text-white px-1.5 py-0.5 rounded flex-shrink-0 select-none ${
                    scheme.confidence === 'High' ? 'bg-green' : scheme.confidence === 'Medium' ? 'bg-yellow-deep' : 'bg-rust'
                  }`}>
                    {scheme.confidence}
                  </span>
                  <div>
                    <strong className="text-green-deep">{scheme.schemeId}</strong>: {scheme.why}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Subcomponent: Rejection History List
const RejectionHistoryList = ({ history, loading, error }) => {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Failed to load rejection notices history." />;
  if (history.length === 0) return <EmptyState text="No rejection explanations found in your history yet." />;

  return (
    <div className="flex flex-col gap-6">
      {history.map((item) => (
        <div key={item._id} className="bg-white border border-ink/10 rounded-post p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 pb-3">
            <span className="flex items-center gap-1.5 font-mono text-xs text-ink-soft select-none">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(item.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-rust/10 text-rust select-none uppercase font-bold tracking-wider">
              {item.inputMethod} NOTICE
            </span>
          </div>

          <div className="mt-3 font-sans">
            <div className="text-xs text-ink-soft font-semibold select-none">Rejection notice text:</div>
            <p className="text-[13.5px] text-ink italic leading-relaxed mt-1 line-clamp-3">"{item.originalText}"</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 font-sans text-xs sm:text-[13.5px]">
            {/* Reason */}
            <div className="bg-[#FBEFE0]/40 border-l-4 border-l-yellow-deep p-3 rounded-r-lg">
              <span className="font-semibold text-yellow-deep block select-none">Plain Explanation</span>
              <p className="text-ink mt-1 leading-normal">{item.plainReason}</p>
            </div>
            
            {/* Next Action */}
            <div className="bg-[#FBEFE0]/40 border-l-4 border-l-yellow-deep p-3 rounded-r-lg">
              <span className="font-semibold text-yellow-deep block select-none">Next Steps</span>
              <p className="text-ink mt-1 leading-normal">{item.nextStep}</p>
            </div>
          </div>

          {/* Generated Appeal Letter Summary */}
          <div className="mt-4 pt-3 border-t border-ink/5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-sans text-xs text-ink-soft font-medium">
              <FileText className="w-4 h-4 text-green" />
              Appeal letter draft prepared ({item.schemeGuess || 'Unknown Scheme'})
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Utilities
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-20 gap-3" aria-live="polite">
    <span className="w-8 h-8 border-4 border-ink/10 border-t-green-deep rounded-full animate-spin-custom" />
    <span className="font-mono text-xs text-ink-soft">Loading history records...</span>
  </div>
);

const ErrorMessage = ({ message }) => (
  <div className="bg-rust/5 border border-rust/15 rounded-post p-5 text-center mt-6">
    <AlertCircle className="w-8 h-8 text-rust mx-auto mb-2" />
    <p className="font-sans text-rust text-[14px] font-semibold">{message}</p>
  </div>
);

const EmptyState = ({ text }) => (
  <div className="border border-dashed border-ink/20 rounded-post p-12 text-center text-ink-soft/70 select-none">
    <Layers className="w-10 h-10 mx-auto mb-2 text-ink-soft/40" />
    <p className="font-sans text-sm">{text}</p>
  </div>
);

export default HistoryPage;
