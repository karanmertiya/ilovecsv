import React, { useState } from 'react';

const TransformBuilder = ({ onComplete }) => {
  const [calcFields, setCalcFields] = useState([]);
  const [calcName, setCalcName] = useState('');
  const [calcExpr, setCalcExpr] = useState('');

  const addCalcField = () => {
    if (calcName && calcExpr) {
      setCalcFields([...calcFields, { name: calcName, expr: calcExpr }]);
      setCalcName('');
      setCalcExpr('');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', marginTop: '2rem' }}>
      <h2>4. Calculations & Logic</h2>
      <p className="instruction">Define new variables based on math or logical conditions.</p>
      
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
          placeholder="Formula (e.g. {marks_obt} / {total_marks} * 100 OR IF {marks_obt} < 35 THEN 'FAIL' ELSE 'PASS')"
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
            </li>
          ))}
        </ul>
      )}

      <button className="btn-primary" style={{ width: '100%', marginTop: '2rem' }} onClick={() => onComplete(calcFields)}>
        Generate Dashboard 🚀
      </button>
    </div>
  );
};

export default TransformBuilder;
