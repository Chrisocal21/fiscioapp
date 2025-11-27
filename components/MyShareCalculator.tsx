'use client';

import { useState } from 'react';
import { calculateMyShare, formatCurrency } from '@/lib/calculations';

export default function MyShareCalculator() {
  const [mySubtotal, setMySubtotal] = useState<string>('');
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [tipPercent, setTipPercent] = useState<number>(18);
  const [stealthMode, setStealthMode] = useState<boolean>(false);

  const numericSubtotal = parseFloat(mySubtotal) || 0;
  const calculation = calculateMyShare(numericSubtotal, taxRate, tipPercent);

  const handleSubtotalChange = (value: string) => {
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setMySubtotal(value);
    }
  };

  const adjustTax = (delta: number) => {
    setTaxRate(prev => Math.max(0, Math.min(100, prev + delta)));
  };

  const adjustTip = (delta: number) => {
    setTipPercent(prev => Math.max(0, Math.min(100, prev + delta)));
  };

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-lg font-medium text-neutral-400">
            {stealthMode ? 'Session 1' : 'My Share'}
          </h1>
          <button
            onClick={() => setStealthMode(!stealthMode)}
            className="text-xs text-neutral-500 hover:text-neutral-300 px-3 py-1.5 rounded-md hover:bg-neutral-900 transition-colors"
          >
            {stealthMode ? '👁️' : '🔒'}
          </button>
        </div>

        {/* Input Section */}
        <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-6 mb-4">
          {/* My Subtotal */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-400 mb-2">
              {stealthMode ? 'Base Amount' : 'My Subtotal'}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-neutral-400">
                $
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={mySubtotal}
                onChange={(e) => handleSubtotalChange(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-4 text-2xl font-medium text-white bg-neutral-800 border-2 border-neutral-700 rounded-xl focus:outline-none focus:border-accent-400 transition-colors placeholder:text-neutral-600"
              />
            </div>
          </div>

          {/* Tax Rate */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-400 mb-2">
              {stealthMode ? 'Rate A (%)' : 'Tax Rate (%)'}
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustTax(-0.5)}
                className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <input
                  type="text"
                  inputMode="decimal"
                  value={taxRate}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) setTaxRate(Math.max(0, Math.min(100, val)));
                  }}
                  className="w-full text-2xl font-semibold text-center text-neutral-900 bg-transparent border-0 focus:outline-none"
                />
              </div>
              <button
                onClick={() => adjustTax(0.5)}
                className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Tip Percent */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-400 mb-2">
              {stealthMode ? 'Rate B (%)' : 'Tip (%)'}
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustTip(-1)}
                className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <input
                  type="text"
                  inputMode="decimal"
                  value={tipPercent}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) setTipPercent(Math.max(0, Math.min(100, val)));
                  }}
                  className="w-full text-2xl font-semibold text-center text-neutral-900 bg-transparent border-0 focus:outline-none"
                />
              </div>
              <button
                onClick={() => adjustTip(1)}
                className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-6 mb-4">
          <div className="space-y-4">
            {/* Tax Amount */}
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">
                {stealthMode ? 'Amount A' : 'My Tax'}
              </span>
              <span className="text-lg font-semibold text-neutral-900">
                {formatCurrency(calculation.myTax)}
              </span>
            </div>

            {/* Tip Amount */}
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">
                {stealthMode ? 'Amount B' : 'My Tip'}
              </span>
              <span className="text-lg font-semibold text-neutral-900">
                {formatCurrency(calculation.myTip)}
              </span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center pt-3 border-t-2 border-neutral-700">
              <span className="text-neutral-300 font-medium">
                {stealthMode ? 'Total' : 'I Owe'}
              </span>
              <span className="text-2xl font-bold text-accent-600">
                {formatCurrency(calculation.myTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              const text = `My share: ${formatCurrency(calculation.myTotal)} (Subtotal: ${formatCurrency(calculation.mySubtotal)} + Tax: ${formatCurrency(calculation.myTax)} + Tip: ${formatCurrency(calculation.myTip)})`;
              navigator.clipboard.writeText(text);
            }}
            disabled={numericSubtotal === 0}
            className="flex-1 py-4 bg-accent-600 hover:bg-accent-700 disabled:bg-neutral-800 disabled:text-neutral-600 text-white font-medium rounded-xl transition-colors"
          >
            Copy
          </button>
          <button
            onClick={() => {
              setMySubtotal('');
              setTaxRate(8.5);
              setTipPercent(18);
            }}
            className="px-6 py-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium rounded-xl transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
