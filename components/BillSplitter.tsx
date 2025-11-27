'use client';

import { useState, useEffect } from 'react';
import { calculateBill, formatCurrency, formatPercent, triggerHaptic } from '@/lib/calculations';
import { saveSession, saveDraft, getDraft, getCurrency, setCurrency, CURRENCY_SYMBOLS, type Currency } from '@/lib/storage';

type RoundingDirection = 'up' | 'down' | 'nearest';

const TIP_PRESETS = [15, 18, 20, 25];

export default function BillSplitter() {
  const [subtotal, setSubtotal] = useState<string>('');
  const [numberOfPeople, setNumberOfPeople] = useState<number>(1);
  const [tipPercent, setTipPercent] = useState<number>(18);
  const [roundingDirection, setRoundingDirection] = useState<RoundingDirection>('nearest');
  const [stealthMode, setStealthMode] = useState<boolean>(false);
  const [currency, setCurrencyState] = useState<Currency>('USD');
  const [showCurrencyMenu, setShowCurrencyMenu] = useState<boolean>(false);

  const numericSubtotal = parseFloat(subtotal) || 0;
  const calculation = calculateBill(numericSubtotal, tipPercent, numberOfPeople, roundingDirection);

  // Load currency and draft on mount
  useEffect(() => {
    setCurrencyState(getCurrency());
    const draft = getDraft();
    if (draft && draft.mode === 'split') {
      setSubtotal(draft.subtotal);
      setNumberOfPeople(draft.numberOfPeople || 1);
      setTipPercent(draft.tipPercent);
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (subtotal) {
      const timeoutId = setTimeout(() => {
        saveDraft({
          mode: 'split',
          subtotal,
          numberOfPeople,
          tipPercent,
        });
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [subtotal, numberOfPeople, tipPercent]);

  // Save to history when calculation changes (debounced)
  useEffect(() => {
    if (numericSubtotal > 0 && numberOfPeople > 0) {
      const timeoutId = setTimeout(() => {
        saveSession({
          subtotal: calculation.subtotal,
          tipPercent: calculation.tipPercent,
          numberOfPeople: calculation.numberOfPeople,
          total: calculation.total,
          perPersonAmount: calculation.perPersonAmount,
          mode: 'even-split',
        });
      }, 2000);

      return () => clearTimeout(timeoutId);
    }
  }, [calculation.subtotal, calculation.tipPercent, calculation.numberOfPeople, calculation.total, calculation.perPersonAmount, numericSubtotal, numberOfPeople]);

  const handleSubtotalChange = (value: string) => {
    // Allow empty string, numbers, and single decimal point
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setSubtotal(value);
    }
  };

  const adjustPeople = (delta: number) => {
    triggerHaptic('light');
    setNumberOfPeople(prev => Math.max(1, prev + delta));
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

  const copyToClipboard = () => {
    triggerHaptic('medium');
    const text = `Total: ${formatCurrency(calculation.total)} | Tip: ${formatPercent(calculation.tipPercent)} | ${calculation.numberOfPeople} ${calculation.numberOfPeople === 1 ? 'person' : 'people'} → ${formatCurrency(calculation.perPersonRounded)} each`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-lg font-medium text-neutral-400">
            {stealthMode ? 'Session 1' : 'Split'}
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
              aria-label="Toggle stealth mode"
            >
              {stealthMode ? '👁️' : '🔒'}
            </button>
          </div>
        </div>

        {/* Main Input Section */}
        <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-6 mb-4">
          {/* Bill Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-400 mb-2">
              {stealthMode ? 'Amount A' : 'Bill Total'}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-neutral-400">
                {CURRENCY_SYMBOLS[currency]}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={subtotal}
                onChange={(e) => handleSubtotalChange(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-4 text-2xl font-medium text-white bg-neutral-800 border-2 border-neutral-700 rounded-xl focus:outline-none focus:border-accent-400 transition-colors placeholder:text-neutral-600"
              />
            </div>
          </div>

          {/* People Counter */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-400 mb-2">
              {stealthMode ? 'Count' : 'Number of People'}
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustPeople(-1)}
                disabled={numberOfPeople <= 1}
                className="w-14 h-14 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 disabled:bg-neutral-900 disabled:text-neutral-700 text-neutral-300 rounded-xl font-medium text-xl transition-colors"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <div className="text-3xl font-semibold text-white">
                  {numberOfPeople}
                </div>
              </div>
              <button
                onClick={() => adjustPeople(1)}
                className="w-14 h-14 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-medium text-xl transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Tip Section */}
        <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-6 mb-4">
          <label className="block text-sm font-medium text-neutral-400 mb-3">
            {stealthMode ? 'Adjustment' : 'Tip'}
          </label>
          
          {/* Tip Presets */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {TIP_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  triggerHaptic('light');
                  setTipPercent(preset);
                }}
                className={`py-3 px-2 rounded-lg font-medium transition-all ${
                  tipPercent === preset
                    ? 'bg-accent-500 text-white shadow-sm'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>

          {/* Custom Tip Slider */}
          <div className="mb-3">
            <input
              type="range"
              min="0"
              max="50"
              step="0.5"
              value={tipPercent}
              onChange={(e) => setTipPercent(parseFloat(e.target.value))}
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-accent-500"
            />
          </div>

          {/* Tip Fine Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => adjustTip(-1)}
              className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
            >
              −
            </button>
            <div className="flex-1 text-center">
              <div className="text-2xl font-semibold text-white">
                {formatPercent(tipPercent)}
              </div>
            </div>
            <button
              onClick={() => adjustTip(1)}
              className="w-12 h-12 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-6 mb-4">
          <div className="space-y-4">
            {/* Tip Amount */}
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">
                {stealthMode ? 'Adjustment Amount' : 'Tip Amount'}
              </span>
              <span className="text-lg font-semibold text-white">
                {formatCurrency(calculation.tipAmount)}
              </span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center pt-3 border-t border-neutral-800">
              <span className="text-neutral-400">
                {stealthMode ? 'Amount B' : 'Total with Tip'}
              </span>
              <span className="text-xl font-bold text-white">
                {formatCurrency(calculation.total)}
              </span>
            </div>

            {/* Per Person */}
            <div className="flex justify-between items-center pt-3 border-t-2 border-neutral-700">
              <span className="text-neutral-300 font-medium">
                {stealthMode ? 'Per Unit' : 'Per Person'}
              </span>
              <span className="text-2xl font-bold text-accent-600">
                {formatCurrency(calculation.perPersonAmount)}
              </span>
            </div>

            {/* Rounding Options */}
            <div className="pt-3 border-t border-neutral-800">
              <div className="text-xs text-neutral-500 mb-2">Round to:</div>
              <div className="flex gap-2">
                {(['down', 'nearest', 'up'] as const).map((direction) => (
                  <button
                    key={direction}
                    onClick={() => {
                      triggerHaptic('light');
                      setRoundingDirection(direction);
                    }}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      roundingDirection === direction
                        ? 'bg-accent-600 text-white'
                        : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                    }`}
                  >
                    {direction === 'down' && '↓'}
                    {direction === 'nearest' && '≈'}
                    {direction === 'up' && '↑'}
                    <span className="ml-1">{formatCurrency(calculation.perPersonRounded)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={copyToClipboard}
            disabled={numericSubtotal === 0}
            className="flex-1 py-4 bg-accent-600 hover:bg-accent-700 disabled:bg-neutral-800 disabled:text-neutral-600 text-white font-medium rounded-xl transition-colors"
          >
            Copy
          </button>
          <button
            onClick={() => {
              triggerHaptic('medium');
              setSubtotal('');
              setNumberOfPeople(1);
              setTipPercent(18);
              setRoundingDirection('nearest');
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
