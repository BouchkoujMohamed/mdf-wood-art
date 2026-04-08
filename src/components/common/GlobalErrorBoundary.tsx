import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] border border-stone-100 shadow-xl p-10 text-center space-y-8">
        <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto text-red-500">
          <AlertTriangle className="w-10 h-10" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-serif text-wood-950">Something went wrong</h1>
          <p className="text-stone-500 text-sm leading-relaxed">
            We apologize for the inconvenience. An unexpected error has occurred.
          </p>
          <div className="mt-4 p-4 bg-stone-50 rounded-2xl text-left overflow-auto max-h-32">
            <code className="text-[10px] text-red-600 font-mono">{error.message}</code>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={resetErrorBoundary}
            className="w-full bg-wood-950 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-wood-800 transition-all shadow-lg"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            to="/"
            onClick={resetErrorBoundary}
            className="w-full py-4 text-stone-500 font-bold flex items-center justify-center gap-2 hover:bg-stone-50 rounded-2xl transition-all"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function GlobalErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Reset the state of your app so the error doesn't happen again
        window.location.href = '/';
      }}
    >
      {children}
    </ErrorBoundary>
  );
}
