import React from 'react';
import { useDropzone } from 'react-dropzone';

const FileUpload = ({ onDrop, isDragging, setIsDragging }) => {
  const { getRootProps, getInputProps } = useDropzone({ onDrop, multiple: true });

  return (
    <div
      {...getRootProps()}
      className={`drop-zone ${isDragging ? 'dragover' : ''}`}
      onDragEnter={() => setIsDragging(true)}
      onDragLeave={() => setIsDragging(false)}
    >
      <input {...getInputProps()} />
      <div className="dropzone-content">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <h3>Glissez-déposez vos fichiers ici</h3>
        <p>ou cliquez pour parcourir</p>
      </div>
    </div>
  );
};

export default FileUpload;