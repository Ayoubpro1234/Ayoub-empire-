
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { User } from '../types';

interface WeeklyChartProps {
  user: User;
}

const WeeklyChart: React.FC<WeeklyChartProps> = ({ user }) => {
  const [data, setData] = useState<{ day: string; xp: number }[]>([]);

  useEffect(() => {
    // Generate last 7 days keys (YYYY-MM-DD)
    const chartData = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayLabel = days[d.getDay()];

        // Find XP in user history
        const entry = user.xpHistory?.find(h => h.date === dateStr);
        chartData.push({
            day: dayLabel,
            xp: entry ? entry.amount : 0
        });
    }

    setData(chartData);
  }, [user.xpHistory]);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold font-arabic flex items-center gap-2 text-sm">
            <i className="fa-solid fa-chart-simple text-amber-500"></i>
            <span>نشاطك الأسبوعي (XP)</span>
        </h3>
      </div>
      
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis 
                dataKey="day" 
                tick={{ fill: '#64748b', fontSize: 10 }} 
                axisLine={false} 
                tickLine={false} 
            />
            <Tooltip 
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#fbbf24' }}
            />
            <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.xp > 0 ? '#fbbf24' : '#334155'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyChart;
