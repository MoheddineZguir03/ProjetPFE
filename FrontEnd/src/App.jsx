import React, { useState, useEffect, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import FileList from './components/FileList';
import FilePreview from './components/FilePreview';
import Auth from './components/Auth';
import History from './components/History';
import ExtractedData from './components/ExtractedData';
import { useFileUpload } from './hooks/useFileUpload';
import { API_URL } from './utils/api.js';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('files');

  const {
    files, isDragging, setIsDragging,
    addFiles, removeFile, clearAll,
    uploadProgress, deletingFileId, fetchFiles
  } = useFileUpload();

  const [previewFile, setPreviewFile] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) { setAuthLoading(false); return; }
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(u => { setUser(u); setAuthLoading(false); })
      .catch(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (user) fetchFiles();
  }, [user, fetchFiles]);

  const handleLogin = (userData) => setUser(userData);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('app_user');
    setUser(null);
    setActiveTab('files');
  };

  const handleDrop = useCallback((acceptedFiles) => {
    addFiles(acceptedFiles);
  }, [addFiles]);

  const handleRemoveFile = (id) => setShowDeleteConfirm(id);
  const confirmDelete = () => {
    if (showDeleteConfirm) removeFile(showDeleteConfirm);
    setShowDeleteConfirm(null);
  };

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="history-loading">Vérification de la session...</div>
      </div>
    );
  }

  if (!user) return <Auth onLogin={handleLogin} />;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>DocExtract AI</h1>
          <nav className="header-tabs">
            <button
              className={`tab-btn${activeTab === 'files' ? ' active' : ''}`}
              onClick={() => setActiveTab('files')}
            >
              Fichiers
            </button>
            <button
              className={`tab-btn${activeTab === 'history' ? ' active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              Historique
              {historyCount > 0 && (
                <span className="tab-badge">{historyCount}</span>
              )}
            </button>
            <button
              className={`tab-btn${activeTab === 'data' ? ' active' : ''}`}
              onClick={() => setActiveTab('data')}
            >
              Données extraites
              {files.filter(f => f.extraction_status === 'done' && f.ai_summary).length > 0 && (
                <span className="tab-badge">
                  {files.filter(f => f.extraction_status === 'done' && f.ai_summary).length}
                </span>
              )}
            </button>
          </nav>
        </div>
        <div className="header-actions">
          <span className="user-name">{user.name}</span>
          <button className="btn-logout" onClick={handleLogout}>Déconnexion</button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'files' && (
          <>
            <FileUpload
              onDrop={handleDrop}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
            />
            <FileList
              files={files}
              onRemove={handleRemoveFile}
              onPreview={file => setPreviewFile(file)}
              uploadProgress={uploadProgress}
              deletingFileId={deletingFileId}
            />
            {files.length > 0 && (
              <div className="clear-row">
                <button className="btn-clear" onClick={clearAll}>Tout effacer</button>
              </div>
            )}
          </>
        )}
        {activeTab === 'history' && <History onCountChange={setHistoryCount} />}
        {activeTab === 'data' && <ExtractedData files={files} />}
      </main>

      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}

      {showDeleteConfirm && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal delete-confirm-content">
            <div className="delete-icon">🗑️</div>
            <h3>Supprimer ce fichier ?</h3>
            <p>Cette action est irréversible.</p>
            <div className="delete-actions">
              <button className="btn-cancel" onClick={() => setShowDeleteConfirm(null)}>Annuler</button>
              <button className="btn-confirm" onClick={confirmDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
