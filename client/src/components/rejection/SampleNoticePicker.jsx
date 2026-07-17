import React from 'react';

const SAMPLE_NOTICES = [
  {
    label: 'PM-KISAN (Land Linkage)',
    text: 'Applicant reference no. BR-PMK-2026-441209: Your application under PM-KISAN has been REJECTED at the Revenue Officer verification stage. Reason code: LR-04 (Land record not seeded / Aadhaar-Land linkage mismatch). Applicant is advised to visit the concerned Tehsil office with original land ownership documents (Khatauni/Khasra) for re-verification.'
  },
  {
    label: 'Ayushman Bharat (Not Found)',
    text: 'Beneficiary Search Result: NOT FOUND in SECC-2011 / PMJAY database for the entered Aadhaar/Ration Card combination. Card generation request UP-PMJAY-889213 stands CLOSED. Applicant may approach the nearest Common Service Centre (CSC) for manual grievance registration.'
  },
  {
    label: 'Scholarship (Expired Paperwork)',
    text: 'NSP Application ID 2026CG0079231: Application status - REJECTED by Institute Verification Officer. Remarks: "Income certificate submitted is dated prior to current financial year and does not conform to Annexure-II format prescribed. Bonafide certificate also missing signature of competent authority."'
  },
  {
    label: 'PMAY-G (Vehicle Exclusion)',
    text: 'Gram Sabha Notice dated 12-06-2026: The name of the applicant has been EXCLUDED from the PMAY-G permanent waitlist 2026-27 under exclusion criterion E-3 (household possesses a three/four-wheeler motorized vehicle as per socio-economic survey record).'
  }
];

export const SampleNoticePicker = ({ onSelect, disabled }) => {
  return (
    <div className="flex flex-col gap-2 mt-2 select-none">
      <span className="font-mono text-[11px] text-ink-soft">
        Or test using a typical sample notice:
      </span>
      <div className="flex flex-wrap gap-2">
        {SAMPLE_NOTICES.map((sample, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(sample.text)}
            className="font-mono text-[11px] bg-paper-dim border border-ink/10 hover:border-yellow hover:bg-yellow hover:text-green-deep rounded px-2.5 py-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all leading-tight active:scale-[0.98]"
          >
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
};
export default SampleNoticePicker;
