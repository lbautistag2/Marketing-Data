
import React from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, trend, trendUp, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      </div>
      {icon && <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">{icon}</div>}
    </div>
    {trend && (
      <div className={`mt-4 text-sm flex items-center ${trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
        <span>{trendUp ? '↑' : '↓'} {trend}</span>
        <span className="text-slate-400 ml-2">vs año anterior</span>
      </div>
    )}
  </div>
);
