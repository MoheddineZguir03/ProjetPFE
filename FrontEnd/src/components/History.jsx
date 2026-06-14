import React, { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../utils/api.js';

const API_BASE = `${API_URL}/api/history`;

function getToken() {
  return localStorage.getItem('auth_token');
}

function actionIcon(action) {
  if (action === 'upload') return '⬆️';
  if (action === 'delete') return '🗑️';
  return '📄';
}

function formatDate(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function History({ onCountChange }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_BASE, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      setHistory(data);
      onCountChange?.(data.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const deleteItem = async (id) => {
    try {
      await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setHistory(prev => {
        const next = prev.filter(h => h.id !== id);
        onCountChange?.(next.length);
        return next;
      });
    } catch {}
  };

  const clearAll = async () => {
    try {
      await fetch(`${API_BASE}/all`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setHistory([]);
      onCountChange?.(0);
    } catch {}
  };

  if (loading) {
    return (
      <div className="history-container">
        <div className="history-loading">Chargement de l'historique...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-container">
        <div className="auth-error">{error}</div>
        <button className="auth-submit" style={{ marginTop: 12 }} onClick={fetchHistory}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>Historique des activités</h2>
        {history.length > 0 && (
          <button className="btn-clear" onClick={clearAll}>Tout effacer</button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <p>Aucune activité pour le moment</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map(item => (
            <div key={item.id} className={`history-item history-action-${item.action}`}>
              <span className="history-icon">{actionIcon(item.action)}</span>
              <div className="history-info">
                <p className="history-details">{item.details || item.action}</p>
                {item.original_name && item.action !== 'delete' && (
                  <span className="history-filename">{item.original_name}</span>
                )}
                <span className="history-date">{formatDate(item.created_at)}</span>
              </div>
              <button
                className="btn btn-delete"
                onClick={() => deleteItem(item.id)}
                title="Supprimer cette entrée"
              >✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
