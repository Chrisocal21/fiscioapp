/**
 * Core calculation utilities for bill splitting and tip calculation
 */

export interface BillCalculation {
  subtotal: number;
  tipPercent: number;
  tipAmount: number;
  total: number;
  numberOfPeople: number;
  perPersonAmount: number;
  perPersonRounded: number;
}

export interface CustomSplit {
  personId: string;
  name?: string;
  amount: number;
}

export interface MyShareCalculation {
  mySubtotal: number;
  taxRate: number;
  tipPercent: number;
  myTax: number;
  myTip: number;
  myTotal: number;
}

/**
 * Calculate tip amount from bill and percentage
 */
export function calculateTip(bill: number, tipPercent: number): number {
  return bill * (tipPercent / 100);
}

/**
 * Calculate total with tip
 */
export function calculateTotalWithTip(bill: number, tipPercent: number): number {
  return bill + calculateTip(bill, tipPercent);
}

/**
 * Calculate per-person amount
 */
export function calculatePerPerson(total: number, numberOfPeople: number): number {
  if (numberOfPeople === 0) return 0;
  return total / numberOfPeople;
}

/**
 * Round amount to nearest dollar
 */
export function roundToNearestDollar(amount: number, direction: 'up' | 'down' | 'nearest' = 'nearest'): number {
  switch (direction) {
    case 'up':
      return Math.ceil(amount);
    case 'down':
      return Math.floor(amount);
    case 'nearest':
    default:
      return Math.round(amount);
  }
}

/**
 * Main bill calculation with all details
 */
export function calculateBill(
  subtotal: number,
  tipPercent: number,
  numberOfPeople: number,
  roundingDirection: 'up' | 'down' | 'nearest' = 'nearest'
): BillCalculation {
  const tipAmount = calculateTip(subtotal, tipPercent);
  const total = subtotal + tipAmount;
  const perPersonAmount = calculatePerPerson(total, numberOfPeople);
  const perPersonRounded = roundToNearestDollar(perPersonAmount, roundingDirection);

  return {
    subtotal,
    tipPercent,
    tipAmount,
    total,
    numberOfPeople,
    perPersonAmount,
    perPersonRounded,
  };
}

/**
 * Calculate custom split (uneven amounts per person)
 */
export function calculateCustomSplit(
  customAmounts: CustomSplit[],
  tipPercent: number
): { splits: Array<CustomSplit & { tip: number; total: number }>, totalBill: number, totalTip: number } {
  const subtotal = customAmounts.reduce((sum, person) => sum + person.amount, 0);
  const totalTip = calculateTip(subtotal, tipPercent);
  
  // Proportionally distribute tip based on each person's subtotal
  const splits = customAmounts.map(person => {
    const personTipPortion = (person.amount / subtotal) * totalTip;
    return {
      ...person,
      tip: personTipPortion,
      total: person.amount + personTipPortion,
    };
  });

  return {
    splits,
    totalBill: subtotal + totalTip,
    totalTip,
  };
}

/**
 * Calculate "My Share Only" - when you know your subtotal and need to add tax + tip
 */
export function calculateMyShare(
  mySubtotal: number,
  taxRate: number,
  tipPercent: number
): MyShareCalculation {
  const myTax = mySubtotal * (taxRate / 100);
  const mySubtotalWithTax = mySubtotal + myTax;
  const myTip = mySubtotalWithTax * (tipPercent / 100);
  const myTotal = mySubtotalWithTax + myTip;

  return {
    mySubtotal,
    taxRate,
    tipPercent,
    myTax,
    myTip,
    myTotal,
  };
}

/**
 * Calculate discount (for Phase 3)
 */
export function calculateDiscount(originalPrice: number, discountPercent: number): {
  originalPrice: number;
  discountPercent: number;
  discountAmount: number;
  finalPrice: number;
  savings: number;
} {
  const discountAmount = originalPrice * (discountPercent / 100);
  const finalPrice = originalPrice - discountAmount;

  return {
    originalPrice,
    discountPercent,
    discountAmount,
    finalPrice,
    savings: discountAmount,
  };
}

/**
 * Calculate percentage of a number
 */
export function calculatePercentOf(percent: number, amount: number): number {
  return amount * (percent / 100);
}

/**
 * Reverse calculate original amount before percentage was applied
 */
export function reversePercent(finalAmount: number, percentAdded: number): number {
  return finalAmount / (1 + percentAdded / 100);
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format percentage for display
 */
export function formatPercent(percent: number): string {
  return `${percent.toFixed(1)}%`;
}

/**
 * Trigger haptic feedback (mobile devices)
 */
export function triggerHaptic(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    const patterns = {
      light: 10,
      medium: 20,
      heavy: 30,
    };
    navigator.vibrate(patterns[style]);
  }
}
