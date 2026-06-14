export const getFileType = (file) => {
  if (!file) return 'other';
  const type = file.type || file.mimetype;
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('word') || type.includes('document')) return 'document';
  if (type.includes('sheet') || type.includes('excel')) return 'spreadsheet';
  if (type.includes('zip') || type.includes('compressed')) return 'archive';
  if (type.startsWith('text/')) return 'text';
  return 'other';
};

export const getFileIcon = (type) => {
  const icons = {
    image: '🖼️', video: '🎬', audio: '🎵', pdf: '📄',
    document: '📝', spreadsheet: '📊', archive: '📦', text: '📃'
  };
  return icons[type] || '📁';
};

export const getFileColor = (type) => {
  const colors = {
    image: '#3b82f6', video: '#8b5cf6', audio: '#ec489a',
    pdf: '#ef4444', document: '#f59e0b', spreadsheet: '#10b981'
  };
  return colors[type] || '#6b7280';
};

export const formatFileSize = (bytes) => {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};