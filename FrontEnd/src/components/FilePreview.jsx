import React from 'react';
import { API_URL } from '../utils/api.js';

function getToken() {
  return localStorage.getItem('auth_token') || '';
}

const FilePreview = ({ file, onClose }) => {
  if (!file) return null;

  const token = getToken();
  const url = file?.id
    ? `${API_URL}/api/files/${file.id}/data?token=${token}`
    : null;

  const isImage = file.mimetype?.startsWith('image/');
  const isVideo = file.mimetype?.startsWith('video/');
  const isAudio = file.mimetype?.startsWith('audio/');
  const isPdf   = file.mimetype === 'application/pdf';

  return (
    <div className="preview-overlay" onClick={onClose}>
      <div className="preview-content" onClick={e => e.stopPropagation()}>
        <div className="preview-header">
          <h3>{file.name}</h3>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>
        <div className="preview-body">
          {isImage && (
            <img className="preview-image" src={url} alt={file.name} />
          )}
          {isVideo && (
            <video className="preview-video" src={url} controls />
          )}
          {isAudio && (
            <audio className="preview-audio" src={url} controls />
          )}
          {isPdf && (
            <iframe className="preview-pdf" src={url} title={file.name} />
          )}
          {!isImage && !isVideo && !isAudio && !isPdf && (
            <div className="preview-text">
              <p>Aperçu non disponible pour ce type de fichier.</p>
              <p className="file-details">
                {file.extension} — {file.name}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreview;
