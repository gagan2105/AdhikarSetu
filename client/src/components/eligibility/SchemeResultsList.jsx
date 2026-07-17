import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { schemeApi } from '../../api/scheme.api';
import { SchemeCard } from './SchemeCard';

export const SchemeResultsList = ({
  matchedList = [],
  onDraftClick
}) => {
  // Fetch and cache the full schemes list (26 items)
  const { data, isLoading, isError } = useQuery({
    queryKey: ['schemesList'],
    queryFn: () => schemeApi.getSchemes({ limit: 100 }),
    staleTime: 10 * 60 * 1000, // 10 minutes cache as per NFRs
    cacheTime: 15 * 60 * 1000
  });

  if (matchedList.length === 0) return null;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-3" aria-live="polite">
        <span className="w-8 h-8 border-4 border-ink/10 border-t-green-deep rounded-full animate-spin-custom" />
        <span className="font-mono text-xs text-ink-soft">Loading scheme descriptions...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-rust/5 border border-rust/15 rounded-post p-4 text-center mt-6">
        <p className="font-sans text-rust text-[14px]">Failed to load matching scheme details. Please refresh the page.</p>
      </div>
    );
  }

  const allSchemes = data?.schemes || [];

  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="border-l-4 border-yellow pl-3">
        <h3 className="font-display text-2xl md:text-3xl text-green-deep leading-none uppercase m-0">
          Welfare Schemes For You
        </h3>
        <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
          Based on your profile, here are the programs you are eligible to claim:
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {matchedList.map((match) => {
          // Cross-reference local cached schemes list to pull full details
          const fullScheme = allSchemes.find(s => s.schemeId === match.schemeId);
          if (!fullScheme) return null;

          return (
            <SchemeCard
              key={match.schemeId}
              scheme={fullScheme}
              matchInfo={match}
              onDraftClick={() => onDraftClick(match.schemeId)}
            />
          );
        })}
      </div>
    </div>
  );
};
export default SchemeResultsList;
