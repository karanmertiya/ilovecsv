import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import DataVisualizer from './DataVisualizer';

export default function Dashboard({ data, onReset }) {
  const subjects = useMemo(() => {
    const groups = new Map();
    for (const row of data) {
      if (!row.subject_name || row.total_obt == null || !Number.isFinite(Number(row.total_obt))) continue;
      const group = groups.get(row.subject_name) || { total: 0, count: 0 };
      group.total += Number(row.total_obt);
      group.count++;
      groups.set(row.subject_name, group);
    }
    return [...groups].map(([subject, group]) => ({ subject, average: group.total / group.count }));
  }, [data]);
  return <div>
    <h2>Extracted data</h2>
    <p>{data.length} rows</p>
    {subjects.length > 0 && <div className="glass-panel" style={{ height: 320, padding: '1rem' }}>
      <h3>Average total marks by subject</h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={subjects}><XAxis dataKey="subject" hide /><YAxis /><Tooltip /><Bar dataKey="average" fill="#3b82f6" /></BarChart>
      </ResponsiveContainer>
    </div>}
    <DataVisualizer data={data} onReset={onReset} />
  </div>;
}
