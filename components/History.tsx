'use client';

import { useState, useEffect } from 'react';
import { getSessions, deleteSession, updateSessionLabel, formatSessionForSharing, type Session } from '@/lib/storage';
import { formatCurrency } from '@/lib/calculations';

export default function History() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState<string>('');

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    setSessions(getSessions());
  };

  const handleDelete = (id: string) => {
    deleteSession(id);
    loadSessions();
  };

  const handleEditLabel = (session: Session) => {
    setEditingId(session.id);
    setEditLabel(session.label || '');
  };

  const handleSaveLabel = (id: string) => {
    updateSessionLabel(id, editLabel);
    setEditingId(null);
    loadSessions();
  };

  const handleShare = (session: Session) => {
    const text = formatSessionForSharing(session);
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-lg font-medium text-neutral-400">History</h1>
          <div className="text-sm text-neutral-500">
            {sessions.length} / 10
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="bg-neutral-900 rounded-2xl shadow-sm border border-neutral-800 p-8 text-center">
            <div className="text-neutral-600 mb-2">📋</div>
            <div className="text-neutral-400">No sessions yet</div>
            <div className="text-sm text-neutral-500 mt-1">
              Your calculations will appear here
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-neutral-900 rounded-xl shadow-sm border border-neutral-800 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    {editingId === session.id ? (
                      <input
                        type="text"
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                        onBlur={() => handleSaveLabel(session.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveLabel(session.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-full px-2 py-1 text-sm font-medium text-white bg-neutral-800 border border-neutral-700 rounded focus:outline-none focus:border-accent-400"
                        autoFocus
                      />
                    ) : (
                      <div
                        onClick={() => handleEditLabel(session)}
                        className="text-sm font-medium text-white cursor-pointer hover:text-accent-400"
                      >
                        {session.label || 'Untitled'}
                      </div>
                    )}
                    <div className="text-xs text-neutral-500 mt-1">
                      {new Date(session.timestamp).toLocaleDateString()} at{' '}
                      {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(session.id)}
                    className="text-neutral-400 hover:text-red-500 transition-colors ml-2"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Subtotal:</span>
                    <span className="font-medium text-white">
                      {formatCurrency(session.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Tip:</span>
                    <span className="font-medium text-white">
                      {session.tipPercent}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">People:</span>
                    <span className="font-medium text-white">
                      {session.numberOfPeople}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-neutral-800">
                    <span className="text-neutral-300 font-medium">Total:</span>
                    <span className="font-bold text-white">
                      {formatCurrency(session.total)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-300 font-medium">Per Person:</span>
                    <span className="font-bold text-accent-600">
                      {formatCurrency(session.perPersonAmount)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleShare(session)}
                  className="w-full mt-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm font-medium rounded-lg transition-colors"
                >
                  Copy Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
