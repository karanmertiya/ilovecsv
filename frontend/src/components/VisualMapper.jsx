import React, { useState, useRef, useEffect } from 'react';
import './VisualMapper.css';

const VisualMapper = ({ rawText, onComplete }) => {
  const [variables, setVariables] = useState([]);
  
  const [selection, setSelection] = useState(null);
  const [varName, setVarName] = useState('');
  const [varType, setVarType] = useState('String');
  const [anchorBefore, setAnchorBefore] = useState('');
  const [anchorAfter, setAnchorAfter] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [regexPattern, setRegexPattern] = useState('');
  
  const varNameInputRef = useRef(null);

  // Auto-focus when selection is made
  useEffect(() => {
    if (selection && varNameInputRef.current) {
      varNameInputRef.current.focus();
    }
  }, [selection]);

  const handleMouseUp = () => {
    const selectionObj = window.getSelection();
    const text = selectionObj.toString();
    if (text.trim().length > 0) {
      const selectedText = text.trim();
      setSelection(selectedText);
      setVarName('');
      
      // Auto-calculate default anchors based on the rawText
      try {
        const escapedSelection = selectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Look for the word right before and right after the selection
        const regex = new RegExp(`(?:^|\\s)(\\S+)\\s+${escapedSelection}\\s+(\\S+)(?:\\s|$)`);
        const match = rawText.match(regex);
        if (match) {
          setAnchorBefore(match[1]);
          setAnchorAfter(match[2]);
        } else {
          setAnchorBefore('');
          setAnchorAfter('');
        }
      } catch (e) {
        setAnchorBefore('');
        setAnchorAfter('');
      }
      
      setUseRegex(false);
      setRegexPattern('');
    }
  };

  const addVariable = () => {
    if (varName && selection) {
      setVariables([...variables, { 
        name: varName, 
        value: selection, 
        type: varType,
        anchorBefore,
        anchorAfter,
        useRegex,
        regexPattern
      }]);
      setSelection(null);
      setVarName('');
    }
  };
  


  // Very basic highlighted text rendering
  const renderText = () => {
    let html = rawText;
    variables.forEach(v => {
      // Escape for regex
      const escaped = v.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'g');
      html = html.replace(regex, `<span class="highlighted-var" title="${v.name} (${v.type})">$1</span>`);
    });
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="mapper-container animate-fade-in">
      <div className="text-viewer glass-panel" onMouseUp={handleMouseUp}>
        <h3>1. Highlight Data to Map</h3>
        <p className="instruction">Select text below to create a placeholder mapping.</p>
        <div className="raw-text-content">
          {renderText()}
        </div>
      </div>
      
      <div className="sidebar">
        {selection && (
          <div className="glass-panel mapping-panel animate-fade-in">
            <h3>Map Selection</h3>
            <div className="selected-text">"{selection}"</div>
            
            <label>Variable Name</label>
            <input 
              type="text" 
              className="styled-input" 
              placeholder="e.g. candidate_name (Press Enter to add)"
              value={varName}
              onChange={e => setVarName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && varName) {
                  addVariable();
                }
              }}
              ref={varNameInputRef}
            />
            
            <div className="anchors-grid mt-2">
              <div>
                <label>Anchor Before (Optional)</label>
                <input 
                  type="text" 
                  className="styled-input" 
                  placeholder="e.g. NAME : "
                  value={anchorBefore}
                  onChange={e => setAnchorBefore(e.target.value)}
                />
              </div>
              <div>
                <label>Anchor After (Optional)</label>
                <input 
                  type="text" 
                  className="styled-input" 
                  placeholder="e.g. ROLL No."
                  value={anchorAfter}
                  onChange={e => setAnchorAfter(e.target.value)}
                />
              </div>
            </div>

            <div className="regex-section mt-2">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={useRegex}
                  onChange={e => setUseRegex(e.target.checked)}
                />
                Use Custom Regex Extraction
              </label>
              {useRegex && (
                <input 
                  type="text" 
                  className="styled-input mt-2" 
                  placeholder="e.g. \d+"
                  value={regexPattern}
                  onChange={e => setRegexPattern(e.target.value)}
                />
              )}
            </div>
            
            <label className="mt-3 block">Data Type</label>
            <select className="styled-select" value={varType} onChange={e => setVarType(e.target.value)}>
              <option value="String">String</option>
              <option value="Number">Number</option>
              <option value="Date">Date</option>
            </select>
            
            <button className="btn-primary mt-3" onClick={addVariable} disabled={!varName}>
              Add Mapping
            </button>
            <button className="btn-secondary mt-3 ml-2" onClick={() => setSelection(null)}>
              Cancel
            </button>
          </div>
        )}
        
        <div className="glass-panel schema-panel">
          <h3>2. Schema Definition</h3>
          {variables.length === 0 ? (
            <p className="empty-state">No variables mapped yet.</p>
          ) : (
            <ul className="var-list">
              {variables.map((v, i) => (
                <li key={i}>
                  <span className="var-name">{v.name}</span>
                  <span className="var-type">{v.type}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        <button 
          className="btn-primary process-btn mt-4" 
          disabled={variables.length === 0}
          onClick={() => onComplete({ variables })}
        >
          Validate Data Quality 🚀
        </button>
      </div>
    </div>
  );
};

export default VisualMapper;
