'use client';

import { useState, useEffect } from 'react';
import { calculateMyShare, formatCurrency, triggerHaptic } from '@/lib/calculations';
import { saveDraft, getDraft, getCurrency, setCurrency, CURRENCY_SYMBOLS, type Currency } from '@/lib/storage';

export default function MyShareCalculator() {
  const [mySubtotal, setMySubtotal] = useState<string>('');
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [tipPercent, setTipPercent] = useState<number>(18);
  const [stealthMode, setStealthMode] = useState<boolean>(false);
  const [currency, setCurrencyState] = useState<Currency>('USD');
  const [showCurrencyMenu, setShowCurrencyMenu] = useState<boolean>(false);

  const numericSubtotal = parseFloat(mySubtotal) || 0;
  const calculation = calculateMyShare(numericSubtotal, taxRate, tipPercent);

  // Load currency and draft on mount
  useEffect(() => {
    setCurrencyState(getCurrency());
    const draft = getDraft();
    if (draft && draft.mode === 'myshare') {
      setMySubtotal(draft.subtotal);
      setTipPercent(draft.tipPercent);
      if (draft.taxRate) setTaxRate(draft.taxRate);
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (mySubtotal) {
      const timeoutId = setTimeout(() => {
        saveDraft({
          mode: 'myshare',
          subtotal: mySubtotal,
          tipPercent,
          taxRate,
        });
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [mySubtotal, tipPercent, taxRate]);

  const handleSubtotalChange = (value: string) => {
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setMySubtotal(value);
    }
  };

  const adjustTax = (delta: number) => {
    triggerHaptic('light');
    setTaxRate(prev => Math.max(0, Math.min(100, prev + delta)));
  };

  const adjustTip = (delta: number) => {
    triggerHaptic('light');
    setTipPercent(prev => Math.max(0, Math.min(100, prev + delta)));
  };

  const handleCurrencyChange = (newCurrency: Currency) => {
    triggerHaptic('medium');
    setCurrency(newCurrency);
    setCurrencyState(newCurrency);
    setShowCurrencyMenu(false);
  };

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-lg font-medium text-neutral-400">
            {stealthMode ? 'Session 1' : 'My Share'}
          </h1>
          <div className="flex items-center gap-2">
            {/* Currency Selector */}
            <div className="relative">
              <button
                onClick={() => {
                  triggerHaptic('light');
                  setShowCurrencyMenu(!showCurrencyMenu);
                }}
                className="text-sm text-neutral-400 hover:text-neutral-300 px-3 py-1.5 rounded-md hover:bg-neutral-900 transition-colors font-medium"
                aria-label="Change currency"
              >
                {CURRENCY_SYMBOLS[currency]}
              </button>
              {showCurrencyMenu && (
                <div className="absolute right-0 top-full mt-2 bg-neutral-900 border border-neutral-800 rounded-lg shadow-lg py-1 z-10 min-w-[100px]">
                  {(Object.keys(CURRENCY_SYMBOLS) as Currency[]).map((curr) => (
                    <button
                      key={curr}
                      onClick={() => handleCurrencyChange(curr)}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        currency === curr
                          ? 'bg-accent-600 text-white'
                          : 'text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      {CURRENCY_SYMBOLS[curr]} {curr}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                triggerHaptic('light');
                setStealthMode(!stealthMode);
              }}
              className="text-xs text-neutral-500 hover:text-neutral-300 px-3 py-1.5 rounded-md hover:bg-neutral-900 transition-colors"
            >
              {stealthMode ? '👁️' : '🔒'}
            </button>
          </div>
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
                {CURRENCY_SYMBOLS[currency]}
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
              triggerHaptic('medium');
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
              triggerHaptic('medium');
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
