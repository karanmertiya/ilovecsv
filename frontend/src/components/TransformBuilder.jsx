import React, { useState } from 'react';

const TransformBuilder = ({ onComplete, onBack, error }) => {
  const [calcFields, setCalcFields] = useState([]);
  const [calcName, setCalcName] = useState('');
  const [calcExpr, setCalcExpr] = useState('');

  const addCalcField = () => {
    if (calcName.trim() && calcExpr.trim()) {
      setCalcFields([...calcFields, { name: calcName.trim(), expr: calcExpr.trim() }]);
      setCalcName('');
      setCalcExpr('');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', marginTop: '2rem' }}>
      <h2>Calculated columns</h2>
      <p className="instruction">Optional arithmetic using field names in braces, such as {'{total_obt} / {max_marks} * 100'}.</p>
      
      <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
        <input 
          type="text" 
          className="styled-input" 
          placeholder="New Column Name (e.g. percentage or result)"
          value={calcName}
          onChange={e => setCalcName(e.target.value)}
        />
        <input 
          type="text" 
          className="styled-input" 
          placeholder="Formula (e.g. {total_obt} / {max_marks} * 100)"
          value={calcExpr}
          onChange={e => setCalcExpr(e.target.value)}
        />
        <button className="btn-secondary" onClick={addCalcField} disabled={!calcName || !calcExpr}>
          Add Transform Rule
        </button>
      </div>

      {calcFields.length > 0 && (
        <ul className="var-list mt-3">
          {calcFields.map((c, i) => (
            <li key={i}>
              <span className="var-name">{c.name}</span>
              <span className="var-expr">{c.expr}</span>
              <button className="btn-secondary" onClick={() => setCalcFields(prev => prev.filter((_, index) => index !== i))}>Remove</button>
            </li>
          ))}
        </ul>
      )}

      {error && <p role="alert">{error}</p>}
      <button className="btn-secondary" onClick={onBack}>Back</button>{' '}
      <button className="btn-primary" onClick={() => onComplete(calcFields)}>
        Preview CSV
      </button>
    </div>
  );
};

export default TransformBuilder;
