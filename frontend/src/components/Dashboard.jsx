import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DataVisualizer from './DataVisualizer';

const Dashboard = ({ data, onReset }) => {
  // We use dummy data for the dashboard demo, but in real life it would aggregate `data`.
  const barData = [
    { subject: 'WAVE PROPAGATION', avgMarks: 65 },
    { subject: 'AC MACHINE', avgMarks: 58 },
    { subject: 'CONTROL SYSTEM', avgMarks: 72 },
    { subject: 'DATA STRUCTURES', avgMarks: 81 },
  ];

  const pieData = [
    { name: 'PASS', value: 400 },
    { name: 'FAIL', value: 50 },
  ];
  const COLORS = ['#10b981', '#ef4444'];

  return (
    <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', height: '350px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Average Marks per Subject</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" />
              <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
              <Bar dataKey="avgMarks" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', height: '350px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Pass / Fail Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataVisualizer data={data} onReset={onReset} />
    </div>
  );
};

export default Dashboard;
