import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/shared/Button';
import { Home, AlertCircle } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="max-w-md mx-auto px-4 py-20 flex-1 flex flex-col items-center justify-center text-center">
      <AlertCircle className="w-16 h-16 text-rust mb-4 animate-bounce" />
      <h2 className="font-display text-4xl text-green-deep uppercase tracking-wider mb-2">
        Page Not Found
      </h2>
      <p className="font-sans text-ink-soft text-base leading-relaxed mb-8 max-w-[32ch]">
        The page you are looking for does not exist, or has been moved to another location.
      </p>
      <Button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5"
      >
        <Home className="w-4 h-4 text-yellow" />
        <span>Return to Home</span>
      </Button>
    </main>
  );
};
export default NotFoundPage;
