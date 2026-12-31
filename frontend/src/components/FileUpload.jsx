import React, { useCallback, useState } from 'react';
import './FileUpload.css';

const FileUpload = ({ onUpload, isLoading, error }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  }, [onUpload]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div className="upload-container glass-panel">
      <div 
        className={`drop-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-icon">📄</div>
        <h3>Drag & Drop your PDF</h3>
        <p className="upload-subtext">or click to browse from your computer</p>
        
        <input 
          type="file" 
          id="file-upload" 
          className="file-input"
          accept=".pdf,application/pdf"
          onChange={handleChange}
          disabled={isLoading}
        />
        <label htmlFor="file-upload" className="btn-primary">
          {isLoading ? 'Extracting Data...' : 'Select File'}
        </label>
      </div>
      
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
