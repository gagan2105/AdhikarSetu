import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EligibilityForm } from '../components/eligibility/EligibilityForm';

// Mock Zustand stores to avoid localStorage read-write complexity during tests
vi.mock('../store/sessionStore', () => ({
  useSessionStore: () => ({
    preferredLanguage: 'hi-IN',
    user: null,
    startGuest: vi.fn(),
    accessToken: null
  })
}));

vi.mock('../store/uiStore', () => ({
  useUiStore: () => ({
    addToast: vi.fn()
  })
}));

describe('EligibilityForm Component tests', () => {
  test('Should render input text area and microphone button', () => {
    render(<EligibilityForm onResults={vi.fn()} />);

    expect(screen.getByLabelText(/What is going/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Find/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Speak/i })).toBeInTheDocument();
  });

  test('Should update textarea value on user typing', () => {
    render(<EligibilityForm onResults={vi.fn()} />);

    const textarea = screen.getByLabelText(/What is going/i);
    fireEvent.change(textarea, { target: { value: 'Bihar citizen' } });

    expect(textarea.value).toBe('Bihar citizen');
  });

  test('Should invoke submit action on find button click', () => {
    const handleResults = vi.fn();
    render(<EligibilityForm onResults={handleResults} />);

    const textarea = screen.getByLabelText(/What is going/i);
    fireEvent.change(textarea, { target: { value: 'Bihar citizen' } });

    const submitBtn = screen.getByRole('button', { name: /Find/i });
    fireEvent.click(submitBtn);

    // Submission will call API, we expect state changes or toast reports
    expect(submitBtn).toBeDisabled();
  });
});
