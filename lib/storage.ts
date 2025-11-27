/**
 * Local storage utilities for session history
 */

export interface Session {
  id: string;
  timestamp: number;
  label?: string;
  subtotal: number;
  tipPercent: number;
  numberOfPeople: number;
  total: number;
  perPersonAmount: number;
  mode: 'even-split' | 'custom-split' | 'my-share';
}

const STORAGE_KEY = 'splitnote_sessions';
const MAX_SESSIONS = 10;

/**
 * Get all sessions from local storage
 */
export function getSessions(): Session[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading sessions:', error);
    return [];
  }
}

/**
 * Save a new session to local storage
 */
export function saveSession(session: Omit<Session, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return;
  
  try {
    const sessions = getSessions();
    const newSession: Session = {
      ...session,
      id: generateId(),
      timestamp: Date.now(),
    };
    
    // Add to beginning of array
    sessions.unshift(newSession);
    
    // Keep only last MAX_SESSIONS
    const trimmedSessions = sessions.slice(0, MAX_SESSIONS);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedSessions));
  } catch (error) {
    console.error('Error saving session:', error);
  }
}

/**
 * Update session label
 */
export function updateSessionLabel(sessionId: string, label: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const sessions = getSessions();
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    
    if (sessionIndex !== -1) {
      sessions[sessionIndex].label = label;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  } catch (error) {
    console.error('Error updating session label:', error);
  }
}

/**
 * Delete a session
 */
export function deleteSession(sessionId: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const sessions = getSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting session:', error);
  }
}

/**
 * Clear all sessions
 */
export function clearSessions(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing sessions:', error);
  }
}

/**
 * Generate a unique ID for sessions
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format session for sharing/copying
 */
export function formatSessionForSharing(session: Session): string {
  const date = new Date(session.timestamp).toLocaleDateString();
  const label = session.label ? `${session.label} - ` : '';
  
  return `${label}${date}
Total: ${formatCurrency(session.total)}
Tip: ${session.tipPercent}%
${session.numberOfPeople} ${session.numberOfPeople === 1 ? 'person' : 'people'} → ${formatCurrency(session.perPersonAmount)} each`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Currency preferences
 */
const CURRENCY_KEY = 'splitnote_currency';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'CA$',
  AUD: 'A$',
};

export function getCurrency(): Currency {
  if (typeof window === 'undefined') return 'USD';
  try {
    const stored = localStorage.getItem(CURRENCY_KEY);
    return (stored as Currency) || 'USD';
  } catch {
    return 'USD';
  }
}

export function setCurrency(currency: Currency): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CURRENCY_KEY, currency);
  } catch (error) {
    console.error('Error saving currency:', error);
  }
}

/**
 * Draft state for auto-save
 */
const DRAFT_KEY = 'splitnote_draft';

export interface Draft {
  mode: 'split' | 'myshare';
  subtotal: string;
  numberOfPeople?: number;
  tipPercent: number;
  taxRate?: number;
  timestamp: number;
}

export function saveDraft(draft: Omit<Draft, 'timestamp'>): void {
  if (typeof window === 'undefined') return;
  try {
    const draftWithTimestamp: Draft = {
      ...draft,
      timestamp: Date.now(),
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draftWithTimestamp));
  } catch (error) {
    console.error('Error saving draft:', error);
  }
}

export function getDraft(): Draft | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(DRAFT_KEY);
    if (!stored) return null;
    const draft = JSON.parse(stored) as Draft;
    // Only return drafts from last 24 hours
    if (Date.now() - draft.timestamp > 24 * 60 * 60 * 1000) {
      clearDraft();
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch (error) {
    console.error('Error clearing draft:', error);
  }
}
