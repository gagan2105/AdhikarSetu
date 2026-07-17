import React from 'react';
import { Hero } from '../components/layout/Hero';
import { MilestoneNav } from '../components/layout/MilestoneNav';

export const HomePage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 py-8">
        
        <div className="border-l-4 border-yellow pl-3 mb-6 select-none">
          <h2 className="font-display text-3xl text-green-deep leading-none uppercase m-0">
            How AdhikarSetu Works
          </h2>
          <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
            Access your welfare rights in two simple steps:
          </p>
        </div>

        <MilestoneNav />

        {/* Informative Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 select-none">
          <div className="bg-white border border-ink/5 rounded-post p-5 shadow-sm">
            <div className="text-2xl mb-2">🎙️</div>
            <h4 className="font-display text-xl text-green-deep uppercase tracking-wider mb-2">
              Voice First
            </h4>
            <p className="font-sans text-[13px] text-ink-soft leading-relaxed">
              No need to navigate complex English web filters. Just speak naturally in Hindi, Telugu, Marathi, Tamil, or other local dialects.
            </p>
          </div>

          <div className="bg-white border border-ink/5 rounded-post p-5 shadow-sm">
            <div className="text-2xl mb-2">🧠</div>
            <h4 className="font-display text-xl text-green-deep uppercase tracking-wider mb-2">
              AI-Powered Match
            </h4>
            <p className="font-sans text-[13px] text-ink-soft leading-relaxed">
              Our reasoning layer evaluates overlapping parameters (state, age, BPL categories) so you receive direct answers.
            </p>
          </div>

          <div className="bg-white border border-ink/5 rounded-post p-5 shadow-sm">
            <div className="text-2xl mb-2">📄</div>
            <h4 className="font-display text-xl text-green-deep uppercase tracking-wider mb-2">
              Close the Loop
            </h4>
            <p className="font-sans text-[13px] text-ink-soft leading-relaxed">
              If rejected, upload notice letters immediately to generate appeals and grievance submissions.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
};
export default HomePage;
