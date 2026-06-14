import React, { useState } from 'react';
import { getFileType, getFileIcon, getFileColor, formatFileSize } from '../utils/fileUtils';

const FileItem = ({ file, onRemove, onPreview, progress, isDeleting }) => {
  const [showAI, setShowAI] = useState(true);
  const fileType = getFileType({ type: file.mimetype });
  const color    = getFileColor(fileType);
  const icon     = getFileIcon(fileType);

  const extractionStatus = file.extraction_status;
  const hasAI = extractionStatus === 'done';

  let entities = [];
  let keyData  = {};
  try { entities = JSON.parse(file.ai_entities || '[]'); } catch {}
  try { keyData  = JSON.parse(file.ai_key_data  || '{}'); } catch {}

  const filteredKeyData = Object.entries(keyData).filter(([, v]) => v && v !== 'N/A' && v !== 'null');

  return (
    <div className={`file-item ${file.status} ${isDeleting ? 'deleting' : ''}`}>
      <div className="file-icon" style={{ backgroundColor: `${color}15`, color }}>
        {icon}
      </div>

      <div className="file-info">
        <div className="file-name">{file.name}</div>
        <div className="file-meta">
          <span>{file.extension}</span>
          <span>•</span>
          <span>{formatFileSize(file.size)}</span>
          {hasAI && entities.length > 0 && (
            <>
              <span>•</span>
              <span className="ai-mini-badge">🤖 {entities.length} entité{entities.length > 1 ? 's' : ''}</span>
            </>
          )}
        </div>

        {file.status === 'uploading' && (
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${progress}%`, backgroundColor: color }} />
          </div>
        )}
        {file.status === 'completed' && !hasAI && extractionStatus !== 'processing' && (
          <span className="status-badge success">✔️ Terminé</span>
        )}
        {file.status === 'error' && <span className="status-badge error">❌ Erreur</span>}

        {extractionStatus === 'processing' && (
          <div className="ai-status processing">
            <span className="ai-spinner" />
            Extraction OCR en cours...
          </div>
        )}
        {extractionStatus === 'no_api_key' && (
          <div className="ai-status warn">⚠️ Extraction non disponible</div>
        )}
        {extractionStatus === 'error' && (
          <div className="ai-status warn">⚠️ Erreur lors de l'extraction OCR</div>
        )}

        {hasAI && (
          <button className="ai-toggle-btn" onClick={() => setShowAI(v => !v)}>
            <span>📄</span>
            <span>{showAI ? 'Masquer le texte extrait' : 'Voir le texte extrait'}</span>
            <span className={`ai-chevron${showAI ? ' open' : ''}`}>›</span>
          </button>
        )}

        {hasAI && showAI && (
          <div className="ai-panel">
            <div className="ai-panel-section">
              <div className="ai-panel-label">📝 Texte extrait (OCR)</div>
              <p className="ai-summary">{file.ai_summary || 'Aucun texte détecté dans ce document.'}</p>
            </div>

            {entities.length > 0 && (
              <div className="ai-panel-section">
                <div className="ai-panel-label">🏷️ Entités détectées · {entities.length}</div>
                <div className="ai-entities">
                  {entities.map((e, i) => <span key={i} className="entity-tag">{e}</span>)}
                </div>
              </div>
            )}

            {filteredKeyData.length > 0 && (
              <div className="ai-panel-section">
                <div className="ai-panel-label">🔑 Données clés · {filteredKeyData.length}</div>
                <div className="ai-keydata-inline">
                  {filteredKeyData.map(([k, v]) => (
                    <div key={k} className="ai-keydata-row">
                      <span className="key-label">{k.replace(/_/g, ' ')}</span>
                      <span className="key-value">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="file-actions">
        <button className="btn btn-preview" onClick={onPreview} title="Aperçu">👁️</button>
        <button className="btn btn-delete" onClick={onRemove} title="Supprimer" disabled={isDeleting}>🗑️</button>
      </div>
    </div>
  );
};

export default FileItem;
