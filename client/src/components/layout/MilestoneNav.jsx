import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const MilestoneNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isEligActive = location.pathname === '/eligibility';
  const isRejectActive = location.pathname === '/rejection';

  return (
    <div className="flex flex-col sm:flex-row gap-6 my-6 select-none">
      
      {/* Mile 01: Eligibility Card */}
      <button
        onClick={() => navigate('/eligibility')}
        className={`flex-1 text-left milestone-post p-6 cursor-pointer transition-all duration-200 outline-none ${
          isEligActive
            ? 'bg-yellow-deep border-b-[#8C5B00] text-paper shadow-lg scale-[1.01]'
            : 'bg-green border-b-green-deep text-paper hover:-translate-y-1 hover:shadow-md'
        }`}
      >
        <div className="font-mono text-xs opacity-75 uppercase tracking-widest mb-1">
          MILE 01
        </div>
        <h3 className="font-display text-2xl md:text-3xl font-semibold text-paper m-0 uppercase leading-tight">
          Find My Schemes
        </h3>
        <p className="text-[13.5px] opacity-90 leading-relaxed font-sans mt-2">
          Describe your situation out loud or in writing. Get a ranked list of schemes you qualify for, accompanied by a ready-to-use application cover note.
        </p>
      </button>

      {/* Mile 02: Rejection Card */}
      <button
        onClick={() => navigate('/rejection')}
        className={`flex-1 text-left milestone-post p-6 cursor-pointer transition-all duration-200 outline-none ${
          isRejectActive
            ? 'bg-yellow-deep border-b-[#8C5B00] text-paper shadow-lg scale-[1.01]'
            : 'bg-green border-b-green-deep text-paper hover:-translate-y-1 hover:shadow-md'
        }`}
      >
        <div className="font-mono text-xs opacity-75 uppercase tracking-widest mb-1">
          MILE 02
        </div>
        <h3 className="font-display text-2xl md:text-3xl font-semibold text-paper m-0 uppercase leading-tight">
          Explain My Rejection
        </h3>
        <p className="text-[13.5px] opacity-90 leading-relaxed font-sans mt-2">
          Submit or read aloud a confusing government rejection notice. Get a plain-language translation of the reason along with a drafted formal appeal.
        </p>
      </button>

    </div>
  );
};
export default MilestoneNav;
