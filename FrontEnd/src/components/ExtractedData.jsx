import React, { useState } from 'react';
import { getFileType, getFileIcon, getFileColor } from '../utils/fileUtils';

const ExtractedData = ({ files }) => {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});

  const processed  = files.filter(f => f.extraction_status === 'done' && f.ai_summary);
  const processing = files.filter(f => f.extraction_status === 'processing');
  const noKey      = files.filter(f => f.extraction_status === 'no_api_key');

  const totalEntities = processed.reduce((acc, f) => {
    try { return acc + JSON.parse(f.ai_entities || '[]').length; } catch { return acc; }
  }, 0);
  const totalKeyData = processed.reduce((acc, f) => {
    try {
      const kd = JSON.parse(f.ai_key_data || '{}');
      return acc + Object.values(kd).filter(v => v && v !== 'N/A' && v !== 'null').length;
    } catch { return acc; }
  }, 0);

  const filtered = search
    ? processed.filter(f =>
        f.name?.toLowerCase().includes(search.toLowerCase()) ||
        f.ai_summary?.toLowerCase().includes(search.toLowerCase())
      )
    : processed;

  const toggle = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  if (files.length === 0) {
    return (
      <div className="extracted-empty">
        <div className="extracted-empty-icon">📂</div>
        <p>Aucun fichier déposé. Commencez par uploader un document dans l'onglet Fichiers.</p>
      </div>
    );
  }

  return (
    <div className="extracted-panel">
      {/* Header */}
      <div className="extracted-header">
        <div>
          <h2>Données extraites par l'IA</h2>
          <p className="extracted-subtitle">Résumés, entités et données clés détectés dans vos documents</p>
        </div>
        <div className="extracted-counts">
          <span className="count-badge done">{processed.length} analysé{processed.length !== 1 ? 's' : ''}</span>
          {processing.length > 0 && (
            <span className="count-badge processing">{processing.length} en cours</span>
          )}
          {noKey.length > 0 && (
            <span className="count-badge warn">Clé API manquante</span>
          )}
        </div>
      </div>

      {/* Stats bar */}
      {processed.length > 0 && (
        <div className="extracted-stats-bar">
          <div className="extracted-stat">
            <span className="extracted-stat-value">{processed.length}</span>
            <span className="extracted-stat-label">Document{processed.length > 1 ? 's' : ''} analysé{processed.length > 1 ? 's' : ''}</span>
          </div>
          <div className="extracted-stat-divider" />
          <div className="extracted-stat">
            <span className="extracted-stat-value">{totalEntities}</span>
            <span className="extracted-stat-label">Entités détectées</span>
          </div>
          <div className="extracted-stat-divider" />
          <div className="extracted-stat">
            <span className="extracted-stat-value">{totalKeyData}</span>
            <span className="extracted-stat-label">Données clés extraites</span>
          </div>
        </div>
      )}

      {/* Search */}
      {processed.length > 0 && (
        <div className="extracted-search-bar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher dans les données extraites..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="extracted-search-clear" onClick={() => setSearch('')}>✕</button>
          )}
        </div>
      )}

      {/* Processing / no-key cards */}
      {processing.length > 0 && (
        <div className="extracted-section">
          {processing.map(f => (
            <div key={f.id} className="extracted-card processing-card">
              <div className="extracted-card-icon processing-icon">⏳</div>
              <div className="extracted-card-info">
                <span className="extracted-file-name">{f.name}</span>
                <span className="extracted-card-status processing">Extraction IA en cours...</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {noKey.length > 0 && (
        <div className="extracted-section">
          {noKey.map(f => (
            <div key={f.id} className="extracted-card warn-card">
              <div className="extracted-card-icon warn-icon">⚠️</div>
              <div className="extracted-card-info">
                <span className="extracted-file-name">{f.name}</span>
                <span className="extracted-card-status warn">Clé API Anthropic non configurée</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {search && filtered.length === 0 && (
        <div className="extracted-no-results">
          Aucun résultat pour <strong>"{search}"</strong>
        </div>
      )}

      {!search && processed.length === 0 && processing.length === 0 && (
        <div className="extracted-no-results">
          Aucune extraction IA disponible pour l'instant.
        </div>
      )}

      {/* Full extraction cards */}
      <div className="extracted-list">
        {filtered.map(f => {
          let entities = [];
          let keyData  = {};
          try { entities = JSON.parse(f.ai_entities || '[]'); } catch {}
          try { keyData  = JSON.parse(f.ai_key_data  || '{}'); } catch {}

          const filteredKeyData = Object.entries(keyData).filter(([, v]) => v && v !== 'N/A' && v !== 'null');
          const fileType = getFileType({ type: f.mimetype });
          const color    = getFileColor(fileType);
          const icon     = getFileIcon(fileType);
          const isOpen   = expanded[f.id] !== false;

          return (
            <div key={f.id} className="extracted-card full-card">
              <div
                className="extracted-card-header clickable"
                onClick={() => toggle(f.id)}
              >
                <div className="extracted-file-icon" style={{ backgroundColor: `${color}18`, color }}>
                  {icon}
                </div>
                <div className="extracted-file-meta">
                  <span className="extracted-file-name">{f.name}</span>
                  <span className="extracted-file-ext">{f.extension}</span>
                </div>
                <div className="extracted-card-badges">
                  {entities.length > 0 && (
                    <span className="extracted-mini-chip">{entities.length} entité{entities.length > 1 ? 's' : ''}</span>
                  )}
                  {filteredKeyData.length > 0 && (
                    <span className="extracted-mini-chip accent">{filteredKeyData.length} données clés</span>
                  )}
                  <span className="extracted-card-status done">✅ Analysé</span>
                </div>
                <span className={`extracted-chevron${isOpen ? ' open' : ''}`}>›</span>
              </div>

              {isOpen && (
                <div className="extracted-card-body">
                  <div className="extracted-section-block">
                    <h4 className="extracted-section-title">
                      <span className="section-icon">📝</span> Résumé
                    </h4>
                    <p className="extracted-summary-text">{f.ai_summary}</p>
                  </div>

                  {entities.length > 0 && (
                    <div className="extracted-section-block">
                      <h4 className="extracted-section-title">
                        <span className="section-icon">🏷️</span> Entités détectées
                        <span className="section-count">{entities.length}</span>
                      </h4>
                      <div className="extracted-entity-tags">
                        {entities.map((e, i) => (
                          <span key={i} className="entity-tag">{e}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {filteredKeyData.length > 0 && (
                    <div className="extracted-section-block">
                      <h4 className="extracted-section-title">
                        <span className="section-icon">🔑</span> Données clés
                        <span className="section-count">{filteredKeyData.length}</span>
                      </h4>
                      <div className="extracted-keydata-grid">
                        {filteredKeyData.map(([k, v]) => (
                          <div key={k} className="keydata-row">
                            <span className="keydata-label">{k.replace(/_/g, ' ')}</span>
                            <span className="keydata-value">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExtractedData;
