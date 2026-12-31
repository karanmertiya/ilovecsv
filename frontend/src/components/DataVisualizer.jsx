import React from 'react';
import './DataVisualizer.css';

export default function DataVisualizer({ data, onReset }) {
  const headers = [...new Set(data.flatMap(row => Object.keys(row)))];
  function download() {
    const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const csv = [headers.map(quote).join(','), ...data.map(row => headers.map(key => quote(row[key])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'marksheet.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="visualizer-container">
    <div className="visualizer-header">
      <h3>CSV preview</h3>
      <div><button className="btn-primary" onClick={download} disabled={!data.length}>Download CSV</button>{' '}
        <button className="btn-secondary" onClick={onReset}>Upload another</button></div>
    </div>
    <div className="table-view glass-panel"><div className="table-wrapper">
      <table><thead><tr>{headers.map(key => <th key={key}>{key}</th>)}</tr></thead>
        <tbody>{data.slice(0, 100).map((row, i) => <tr key={i}>
          {headers.map(key => <td key={key}>{String(row[key] ?? '')}</td>)}
        </tr>)}</tbody>
      </table>
    </div>{data.length > 100 && <p>Showing 100 of {data.length} rows. The CSV includes every row.</p>}</div>
  </div>;
}
