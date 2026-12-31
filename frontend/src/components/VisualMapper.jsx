import React, { useState } from 'react';
import './VisualMapper.css';
import { createSchema } from '../lib/workflow';

export default function VisualMapper({ rawText, data, onComplete, onBack }) {
  const [fields, setFields] = useState(() => createSchema(data));
  const [error, setError] = useState('');
  const update = (index, patch) => setFields(prev => prev.map((field, i) => i === index ? { ...field, ...patch } : field));
  function proceed() {
    const names = fields.filter(f => f.included).map(f => f.name.trim());
    if (!names.length || names.some(n => !n) || new Set(names).size !== names.length) {
      setError('Include at least one field and give each included field a unique name.');
      return;
    }
    onComplete(fields);
  }
  return <div className="glass-panel" style={{ padding: '2rem' }}>
    <h2>Map extracted columns</h2>
    <p>Choose columns, edit their output names and set the expected types.</p>
    <div style={{ display: 'grid', gap: '.75rem', margin: '1rem 0' }}>
      {fields.map((field, i) => <div key={field.source} style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="checkbox" aria-label={`Include ${field.source}`} checked={field.included} onChange={e => update(i, { included: e.target.checked })} />
        <span>{field.source}</span>
        <input className="styled-input" aria-label={`Output name for ${field.source}`} value={field.name} onChange={e => update(i, { name: e.target.value })} disabled={!field.included} />
        <select className="styled-select" aria-label={`Type for ${field.source}`} value={field.type} onChange={e => update(i, { type: e.target.value })} disabled={!field.included}>
          <option>String</option><option>Number</option><option>Date</option>
        </select>
      </div>)}
    </div>
    <details><summary>Extracted text preview</summary><pre style={{ whiteSpace: 'pre-wrap' }}>{rawText}</pre></details>
    {error && <p role="alert">{error}</p>}
    <button className="btn-secondary" onClick={onBack}>Back</button>{' '}
    <button className="btn-primary" onClick={proceed}>Validate columns</button>
  </div>;
}
