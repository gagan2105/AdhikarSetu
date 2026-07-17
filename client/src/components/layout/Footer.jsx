import React from 'react';

export const Footer = () => {
  return (
    <footer className="bg-green-deep text-paper-dim border-t-4 border-yellow py-8 mt-12 shadow-inner select-none font-sans text-xs sm:text-[13px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-center sm:text-left leading-relaxed">
            AdhikarSetu is an AI-powered welfare assistant prototype. 
            All scheme matching results and appeal drafts are generated for guidance. Please cross-verify details at the official portal{' '}
            <a 
              href="https://www.myscheme.gov.in" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-yellow underline hover:text-yellow-deep transition-colors"
            >
              myscheme.gov.in
            </a>{' '}
            before submitting actual claims.
          </div>
          <div className="text-center sm:text-right font-mono tracking-wider text-[11px] text-paper-dim/80 whitespace-nowrap">
            IDEA2IMPACT ONLINE HACKATHON 2026
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
