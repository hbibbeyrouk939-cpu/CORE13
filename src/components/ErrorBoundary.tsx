import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060D1F] text-white flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="text-2xl font-bold">CORE — Protein &amp; Creatine</h1>
          <p className="text-sm text-white/80 max-w-md">
            حدث خلل غير متوقع أثناء عرض الصفحة. يرجى إعادة التحميل.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] rounded-full bg-white text-[#0B132B] px-6 py-2.5 text-sm font-bold hover:bg-sky-200 transition-colors"
          >
            إعادة التحميل / Recharger
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
