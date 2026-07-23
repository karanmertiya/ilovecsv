import React, { useState, useMemo } from 'react';
import './DataVisualizer.css';

const DataVisualizer = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState('mapping');
  const [selectedStudent, setSelectedStudent] = useState(data[0]?.roll_no || '');
  
  // Group data by student for the mapping view
  const students = useMemo(() => {
    const map = new Map();
    data.forEach(row => {
      if (!map.has(row.roll_no)) {
        map.set(row.roll_no, {
          meta: {
            candidate_name: row.candidate_name,
            roll_no: row.roll_no,
            enrollment_no: row.enrollment_no,
            sgpa: row.sgpa,
            result: row.result
          },
          subjects: []
        });
      }
      map.get(row.roll_no).subjects.push({
        subject_code: row.subject_code,
        subject_name: row.subject_name,
        max_marks: row.max_marks,
        min_marks: row.min_marks,
        marks_obt: row.marks_obt,
        int_obt: row.int_obt,
        total_obt: row.total_obt,
        grade: row.grade,
        credit_point: row.credit_point,
      });
    });
    return Array.from(map.values());
  }, [data]);
  
  const currentStudent = students.find(s => s.meta.roll_no === selectedStudent) || students[0];
  const allHeaders = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="visualizer-container animate-fade-in">
      <div className="visualizer-header">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'mapping' ? 'active' : ''}`}
            onClick={() => setActiveTab('mapping')}
          >
            🧩 Placeholder Mapping
          </button>
          <button 
            className={`tab ${activeTab === 'table' ? 'active' : ''}`}
            onClick={() => setActiveTab('table')}
          >
            📊 CSV Data Preview ({data.length} rows)
          </button>
        </div>
        <button className="btn-secondary" onClick={onReset}>Upload Another</button>
      </div>

      {activeTab === 'mapping' && (
        <div className="mapping-view">
          <div className="student-selector">
            <label>Previewing Data For: </label>
            <select 
              value={selectedStudent} 
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="styled-select"
            >
              {students.map(s => (
                <option key={s.meta.roll_no} value={s.meta.roll_no}>
                  {s.meta.candidate_name} ({s.meta.roll_no})
                </option>
              ))}
            </select>
          </div>
          
          <div className="split-pane">
            <div className="pane glass-panel">
              <h3>Student Metadata Extraction</h3>
              <div className="mapped-fields">
                {Object.entries(currentStudent.meta).map(([key, value]) => (
                  <div className="field-row" key={key}>
                    <span className="placeholder-tag">{key}</span>
                    <span className="mapped-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pane glass-panel subject-pane">
              <h3>Subject Matrix Extraction ({currentStudent.subjects.length} subjects)</h3>
              <div className="subject-cards">
                {currentStudent.subjects.map((subj, idx) => (
                  <div className="subject-card" key={idx}>
                    <div className="subject-header">
                      <span className="subj-code">{subj.subject_code}</span>
                      <span className="subj-name">{subj.subject_name}</span>
                    </div>
                    <div className="subject-stats">
                      <div className="stat"><label>Marks</label><span>{subj.marks_obt || '-'}</span></div>
                      <div className="stat"><label>Int</label><span>{subj.int_obt || '-'}</span></div>
                      <div className="stat"><label>Total</label><span>{subj.total_obt || '-'}</span></div>
                      <div className="stat highlight"><label>Grade</label><span>{subj.grade}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'table' && (
        <div className="table-view glass-panel">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {allHeaders.map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 100).map((row, idx) => (
                  <tr key={idx}>
                    {allHeaders.map(h => (
                      <td key={h}>{row[h] === null ? <span className="null-val">null</span> : row[h]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.length > 100 && (
            <div className="table-footer">Showing first 100 rows of {data.length} total rows.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataVisualizer;
