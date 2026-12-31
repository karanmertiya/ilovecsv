import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import VisualMapper from './components/VisualMapper';
import AnomalyResolver from './components/AnomalyResolver';
import TransformBuilder from './components/TransformBuilder';
import Dashboard from './components/Dashboard';
import { mapRows, coerceRows, applyCalculations } from './lib/workflow';
import './App.css';

export default function App() {
  const [step, setStep] = useState('upload');
  const [data, setData] = useState([]);
  const [rawText, setRawText] = useState('');
  const [schema, setSchema] = useState([]);
  const [rows, setRows] = useState([]);
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function upload(file) {
    setLoading(true); setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const origin = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
      const response = await fetch(`${origin}/api/extract`, { method: 'POST', body: form });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error || 'Extraction failed.');
      if (!Array.isArray(body.data) || !body.data.length) throw new Error('No supported marksheet rows were found.');
      setData(body.data); setRawText(body.raw_text || ''); setStep('mapping');
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Could not connect to the extraction API.' : err.message);
    } finally { setLoading(false); }
  }
  function map(fields) {
    setSchema(fields); setRows(mapRows(data, fields)); setStep('validate');
  }
  function calculate(rules) {
    try {
      const calculated = applyCalculations(coerceRows(rows, schema), rules);
      setResult(calculated); setError(''); setStep('dashboard');
      return true;
    } catch (err) { setError(err.message); return false; }
  }
  function reset() {
    setStep('upload'); setData([]); setRawText(''); setSchema([]); setRows([]); setResult([]); setError('');
  }
  return <div className="app-container animate-fade-in">
    <header className="app-header">
      <h1>Marksheet to CSV</h1>
      <p>Extract, review and export supported university marksheets.</p>
    </header>
    <main className="app-main">
      {step === 'upload' && <FileUpload onUpload={upload} isLoading={loading} error={error} />}
      {step === 'mapping' && <VisualMapper data={data} rawText={rawText} onComplete={map} onBack={reset} />}
      {step === 'validate' && <AnomalyResolver schema={schema} rows={rows} setRows={setRows}
        onBack={() => setStep('mapping')} onResolved={() => { setError(''); setStep('transform'); }} />}
      {step === 'transform' && <TransformBuilder onComplete={calculate} error={error} onBack={() => setStep('validate')} />}
      {step === 'dashboard' && <Dashboard data={result} onReset={reset} />}
    </main>
  </div>;
}
