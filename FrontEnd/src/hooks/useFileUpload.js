import { useState, useCallback } from 'react';
import { API_URL } from '../utils/api.js';

const API_BASE = `${API_URL}/api/files`;

function getToken() {
  return localStorage.getItem('auth_token');
}

function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export const useFileUpload = () => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [deletingFileId, setDeletingFileId] = useState(null);

  const pollExtraction = useCallback((fileId) => {
    let attempts = 0;
    const poll = async () => {
      if (attempts++ >= 60) return;
      try {
        const res = await fetch(`${API_BASE}/${fileId}/extraction`, { headers: authHeaders() });
        if (!res.ok) { setTimeout(poll, 3000); return; }
        const data = await res.json();
        if (data.status !== 'processing') {
          setFiles(prev => prev.map(f =>
            f.id === fileId
              ? {
                  ...f,
                  extraction_status: data.status,
                  ai_summary: data.ai_summary,
                  ai_entities: JSON.stringify(data.ai_entities ?? []),
                  ai_key_data: JSON.stringify(data.ai_key_data ?? {})
                }
              : f
          ));
          return;
        }
      } catch {}
      setTimeout(poll, 3000);
    };
    setTimeout(poll, 3000);
  }, []);

  const addFiles = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      const tempId = Math.random().toString(36).substr(2, 9);
      const formData = new FormData();
      formData.append('file', file);

      setFiles(prev => [...prev, {
        id: tempId, originalName: file.name, name: file.name,
        size: file.size, mimetype: file.type,
        extension: file.name.split('.').pop().toUpperCase(),
        status: 'uploading', temp: true
      }]);

      try {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_BASE}/upload`);
        xhr.setRequestHeader('Authorization', `Bearer ${getToken()}`);

        xhr.upload.onprogress = e => {
          if (e.lengthComputable) {
            const pct = Math.round((e.loaded * 100) / e.total);
            setUploadProgress(prev => ({ ...prev, [tempId]: pct }));
          }
        };

        const result = await new Promise((resolve, reject) => {
          xhr.onload  = () => resolve(JSON.parse(xhr.responseText));
          xhr.onerror = () => reject(new Error('Upload failed'));
          xhr.send(formData);
        });

        if (xhr.status < 200 || xhr.status >= 300) {
          throw new Error(result.error || 'Erreur upload');
        }

        setFiles(prev => prev.map(f =>
          f.id === tempId
            ? { ...result, name: result.original_name, status: 'completed' }
            : f
        ));
        setUploadProgress(prev => { const p = { ...prev }; delete p[tempId]; return p; });
        localStorage.setItem('docextract_last_upload', Date.now().toString());

        if (result.extraction_status === 'processing') {
          pollExtraction(result.id);
        }
      } catch {
        setFiles(prev => prev.map(f => f.id === tempId ? { ...f, status: 'error' } : f));
      }
    }
  }, [pollExtraction]);

  const removeFile = useCallback(async (id) => {
    setDeletingFileId(id);
    try {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE', headers: authHeaders() });
      setFiles(prev => prev.filter(f => f.id !== id));
    } catch {
      console.error('Erreur suppression');
    } finally {
      setDeletingFileId(null);
    }
  }, []);

  const clearAll = useCallback(async () => {
    for (const file of files) {
      if (!file.temp) {
        await fetch(`${API_BASE}/${file.id}`, { method: 'DELETE', headers: authHeaders() });
      }
    }
    setFiles([]);
    setUploadProgress({});
  }, [files]);

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch(API_BASE, { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setFiles(data.map(f => ({ ...f, name: f.original_name, status: 'completed' })));
    } catch {}
  }, []);

  return {
    files, isDragging, setIsDragging,
    addFiles, removeFile, clearAll,
    uploadProgress, deletingFileId,
    fetchFiles
  };
};
