import React from 'react';
import { validateRows } from '../lib/workflow';

export default function AnomalyResolver({ schema, rows, setRows, onResolved, onBack }) {
  const issues = validateRows(rows, schema);
  function update(index, name, value) {
    setRows(prev => prev.map((row, i) => i === index ? { ...row, [name]: value } : row));
  }
  return <div className="glass-panel" style={{ padding: '2rem' }}>
    <h2>Validate data</h2>
    <p>{issues.length ? 'Correct the values below or leave them blank.' : 'All rows match the selected types.'}</p>
    {issues.map(({ index, name, type }) => <div key={`${index}:${name}`} style={{ margin: '1rem 0' }}>
      <label>Row {index + 1}, {name} ({type}){' '}
        <input className="styled-input" value={rows[index][name] ?? ''} onChange={e => update(index, name, e.target.value)} />
      </label>{' '}
      <button className="btn-secondary" onClick={() => update(index, name, null)}>Clear</button>{' '}
      <button className="btn-secondary" onClick={() => setRows(prev => prev.filter((_, i) => i !== index))}>Drop row</button>
    </div>)}
    <button className="btn-secondary" onClick={onBack}>Back</button>{' '}
    <button className="btn-primary" disabled={issues.length > 0} onClick={onResolved}>Continue</button>
  </div>;
}
