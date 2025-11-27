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
