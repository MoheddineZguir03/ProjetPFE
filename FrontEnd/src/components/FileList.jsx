import React from 'react';
import FileItem from './FileItem';

const FileList = ({ files, onRemove, onPreview, uploadProgress, deletingFileId }) => {
  return (
    <div className="file-list">
      {files.length === 0 ? (
        <div className="empty-state">
          <p>Aucun fichier pour le moment</p>
        </div>
      ) : (
        files.map(file => (
          <FileItem
            key={file.id}
            file={file}
            onRemove={() => onRemove(file.id)}
            onPreview={() => onPreview(file)}
            progress={uploadProgress[file.id] || 0}
            isDeleting={deletingFileId === file.id}
          />
        ))
      )}
    </div>
  );
};

export default FileList;
