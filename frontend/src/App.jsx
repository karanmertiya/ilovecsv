import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import VisualMapper from './components/VisualMapper';
import AnomalyResolver from './components/AnomalyResolver';
import TransformBuilder from './components/TransformBuilder';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [appState, setAppState] = useState('upload'); // 'upload', 'mapping', 'preview'
  const [extractedData, setExtractedData] = useState(null);
  const [rawText, setRawText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (file) => {
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('https://extractify-egdeafaudeh8frbd.eastasia-01.azurewebsites.net/api/extract', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        setExtractedData(result.data);
        setRawText(result.raw_text);
        setAppState('mapping');
      } else {
        setError(result.error || 'Failed to extract data');
      }
    } catch (err) {
      setError('Could not connect to the extraction engine API.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMappingComplete = (schema) => {
    console.log("User defined schema:", schema);
    setAppState('validation');
  };

  const handleValidationComplete = () => {
    setAppState('transform');
  };

  const handleTransformComplete = (calcFields) => {
    console.log("User defined transforms:", calcFields);
    setAppState('dashboard');
  };

  return (
    <div className="app-container animate-fade-in">
      <header className="app-header">
        <h1>Unstructured to Pristine CSV</h1>
        <p>Upload a messy PDF marksheet and watch the extraction engine map the placeholders instantly.</p>
      </header>

      <main className="app-main">
        {appState === 'upload' && (
          <FileUpload 
            onUpload={handleFileUpload} 
            isLoading={isLoading} 
            error={error} 
          />
        )}
        
        {appState === 'mapping' && (
          <VisualMapper 
            rawText={rawText}
            onComplete={handleMappingComplete}
          />
        )}
        
        {appState === 'validation' && (
          <AnomalyResolver 
            schema={null} 
            onResolved={handleValidationComplete} 
          />
        )}

        {appState === 'transform' && (
          <TransformBuilder 
            onComplete={handleTransformComplete} 
          />
        )}
        
        {appState === 'dashboard' && (
          <Dashboard 
            data={extractedData} 
            onReset={() => {
              setAppState('upload');
              setExtractedData(null);
              setRawText("");
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
