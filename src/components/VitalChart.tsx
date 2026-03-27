import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { VitalRecord } from '../types';

interface VitalChartProps {
  data: VitalRecord[];
  type: 'heartRate' | 'bloodPressure' | 'temperature' | 'oxygenLevel';
}

const VitalChart: React.FC<VitalChartProps> = ({ data, type }) => {
  const chartData = [...data].sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  ).map(record => ({
    ...record,
    date: new Date(record.createdAt).toLocaleDateString(),
    time: new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }));

  const getChartConfig = () => {
    switch (type) {
      case 'heartRate':
        return {
          lines: [{ key: 'heartRate', color: '#ef4444', name: 'Heart Rate (bpm)' }],
          yDomain: [40, 180]
        };
      case 'bloodPressure':
        return {
          lines: [
            { key: 'bloodPressureSys', color: '#3b82f6', name: 'Systolic' },
            { key: 'bloodPressureDia', color: '#60a5fa', name: 'Diastolic' }
          ],
          yDomain: [40, 200]
        };
      case 'temperature':
        return {
          lines: [{ key: 'temperature', color: '#f59e0b', name: 'Temp (°C)' }],
          yDomain: [35, 42]
        };
      case 'oxygenLevel':
        return {
          lines: [{ key: 'oxygenLevel', color: '#10b981', name: 'SpO2 (%)' }],
          yDomain: [80, 100]
        };
      default:
        return { lines: [], yDomain: [0, 100] };
    }
  };

  const config = getChartConfig();

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            fontSize={10} 
            tick={{ fill: '#64748b' }} 
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            fontSize={10} 
            tick={{ fill: '#64748b' }} 
            domain={config.yDomain}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
          {config.lines.map(line => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              stroke={line.color}
              strokeWidth={3}
              dot={{ r: 4, fill: line.color, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, strokeWidth: 0 }}
              name={line.name}
              animationDuration={1000}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VitalChart;
