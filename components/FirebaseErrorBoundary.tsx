'use client';

import React from 'react';

interface FirebaseErrorBoundaryProps {
  children: React.ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): FirebaseErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected archive error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Monograph ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F2EA] p-6 text-[#1C1B19]">
          <div className="max-w-md border border-[#1C1B19]/25 bg-[#FAF8F3] p-8 editorial-card-shadow">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A7B4F]">
              MONOGRAPH ARCHIVE NOTICE
            </p>
            <h2 className="mt-3 font-serif text-2xl text-[#1C1B19]">
              Unable to complete studio archive operation.
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[#5C5852]">
              Please retry or refresh the monograph. If this occurred inside the Studio Ledger, verify you are signed in with the studio administrator account.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-6 bg-[#1C1B19] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] cursor-pointer"
            >
              RETURN TO MONOGRAPH
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
