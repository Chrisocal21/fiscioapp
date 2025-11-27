'use client';

import { useState } from 'react';
import BillSplitter from './BillSplitter';
import MyShareCalculator from './MyShareCalculator';
import History from './History';
import PWAInstaller from './PWAInstaller';

type Mode = 'split' | 'myshare' | 'history';

export default function AppContainer() {
  const [mode, setMode] = useState<Mode>('split');

  return (
    <div className="min-h-screen">
      <PWAInstaller />
      {/* Main Content */}
      <div className="pb-20">
        {mode === 'split' && <BillSplitter />}
        {mode === 'myshare' && <MyShareCalculator />}
        {mode === 'history' && <History />}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-neutral-900 border-t border-neutral-800 shadow-lg">
        <div className="max-w-md mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <button
              onClick={() => setMode('split')}
              className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
                mode === 'split'
                  ? 'text-accent-600'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="text-xs font-medium">Split</span>
            </button>

            <button
              onClick={() => setMode('myshare')}
              className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
                mode === 'myshare'
                  ? 'text-accent-600'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="text-xs font-medium">My Share</span>
            </button>

            <button
              onClick={() => setMode('history')}
              className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
                mode === 'history'
                  ? 'text-accent-600'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-xs font-medium">History</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}
