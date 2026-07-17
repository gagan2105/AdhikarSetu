import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SchemeCard } from '../components/eligibility/SchemeCard';

// Mock Zustand Session Store to provide a preferred language
vi.mock('../store/sessionStore', () => ({
  useSessionStore: () => ({
    preferredLanguage: 'hi-IN'
  })
}));

const mockScheme = {
  schemeId: 'CS001',
  name: 'Pradhan Mantri Kisan Samman Nidhi',
  category: 'Agriculture',
  level: 'Central',
  applicationMode: 'Online',
  benefitAmount: 'Rs. 6,000 per year',
  benefitType: 'Direct Benefit Transfer (cash)',
  documentsRequired: ['Aadhaar card', 'Land records']
};

const mockMatchInfo = {
  confidence: 'High',
  why: 'Citizen matches small farmer status with 2 acres of land.'
};

describe('SchemeCard Component tests', () => {
  test('Should render scheme details and confidence tags correctly', () => {
    render(
      <SchemeCard
        scheme={mockScheme}
        matchInfo={mockMatchInfo}
        onDraftClick={vi.fn()}
      />
    );

    // Verify presence of title, category, and match percentage tag
    expect(screen.getByText('Pradhan Mantri Kisan Samman Nidhi')).toBeInTheDocument();
    expect(screen.getByText('Agriculture · Central · Online')).toBeInTheDocument();
    expect(screen.getByText('High Match')).toBeInTheDocument();
    expect(screen.getByText(/Citizen matches small farmer/)).toBeInTheDocument();
  });

  test('Should invoke text-to-speech speak on "Hear This" click', () => {
    const speakSpy = vi.spyOn(global.speechSynthesis, 'speak');

    render(
      <SchemeCard
        scheme={mockScheme}
        matchInfo={mockMatchInfo}
        onDraftClick={vi.fn()}
      />
    );

    const speakBtn = screen.getByRole('button', { name: /Hear/i });
    fireEvent.click(speakBtn);

    expect(speakSpy).toHaveBeenCalled();
  });

  test('Should trigger onDraftClick callback when draft button is pressed', () => {
    const draftMock = vi.fn();
    
    render(
      <SchemeCard
        scheme={mockScheme}
        matchInfo={mockMatchInfo}
        onDraftClick={draftMock}
      />
    );

    const draftBtn = screen.getByRole('button', { name: /Draft/i });
    fireEvent.click(draftBtn);

    expect(draftMock).toHaveBeenCalled();
  });
});
