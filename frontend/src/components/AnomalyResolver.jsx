import React, { useState, useEffect } from 'react';

const AnomalyResolver = ({ schema, onResolved }) => {
  const [anomalies, setAnomalies] = useState([
    // Mock anomaly for UI display
    { row: 14, column: 'marks_obt', value: '*23', issue: 'Expected Number, got string with special characters.' },
    { row: 42, column: 'marks_obt', value: '-', issue: 'Expected Number, got "-".' },
  ]);

  const handleResolve = () => {
    // In a real app, this would send resolutions back to the backend
    onResolved();
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', marginTop: '2rem' }}>
      <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>⚠️ Data Anomalies Detected</h2>
      <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>
        The extraction engine found data that does not match your schema types. Please define how to handle these cases.
      </p>

      {anomalies.map((anomaly, idx) => (
        <div key={idx} style={{ background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid #ef4444', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <strong>Column: {anomaly.column}</strong>
            <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Row {anomaly.row}</span>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <span style={{ color: '#ef4444' }}>Value: </span>
            <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px' }}>{anomaly.value}</code>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>{anomaly.issue}</p>
          </div>
          
          <select className="styled-select" style={{ width: '100%' }}>
            <option>Select Resolution...</option>
            <option>Strip all non-numeric characters</option>
            <option>Replace with 0</option>
            <option>Drop the row</option>
          </select>
        </div>
      ))}

      <button className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handleResolve}>
        Apply Resolutions & Proceed
      </button>
    </div>
  );
};

export default AnomalyResolver;
