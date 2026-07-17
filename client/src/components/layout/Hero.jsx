import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BridgeSVG } from './BridgeSVG';
import { Mic, ArrowRight } from 'lucide-react';

export const Hero = () => {
  const navigate = useNavigate();

  return (
    <header className="py-12 md:py-16 overflow-hidden bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust/10 border border-rust/20 rounded-full w-fit mb-4">
              <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-rust">
                3,000+ schemes · one voice · zero forms
              </span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold text-green-deep leading-[0.9] uppercase mb-6">
              Speak your <br />
              <span className="text-yellow-deep">situation.</span> <br />
              Know your <br />
              <span className="text-rust">rights.</span>
            </h1>

            <p className="font-sans text-base md:text-lg text-ink-soft max-w-[48ch] leading-relaxed mb-8">
              Tell AdhikarSetu what is happening in your life in your own regional language—out loud or typed. It reads between the lines to find government welfare schemes you qualify for, drafts your application, and writes appeal letters if you've been rejected.
            </p>

            <div className="flex flex-wrap gap-4 select-none">
              <button
                onClick={() => navigate('/eligibility')}
                className="btn-primary flex items-center justify-center gap-2 group"
                aria-label="Discover welfare schemes"
              >
                <Mic className="w-5 h-5 text-yellow" />
                <span>Find My Schemes</span>
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => navigate('/rejection')}
                className="btn-secondary flex items-center justify-center gap-2"
                aria-label="Upload or type rejection notice"
              >
                <span>Explain My Rejection</span>
              </button>
            </div>
          </div>

          {/* Hero Right Graphic */}
          <div className="lg:col-span-5 flex justify-center mt-6 lg:mt-0">
            <BridgeSVG />
          </div>

        </div>
      </div>
    </header>
  );
};
export default Hero;
