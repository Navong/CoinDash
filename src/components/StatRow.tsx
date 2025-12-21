import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatRowProps {
  label: string;
  value: string;
  icon: LucideIcon;
  subValue?: string;
}

export const StatRow = ({ label, value, icon: Icon, subValue }: StatRowProps) => (
  <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <div className="flex items-center text-gray-500 dark:text-gray-400">
      <div className="p-2 bg-gray-50 dark:bg-gray-900/50 rounded-lg mr-3">
        <Icon size={16} className="text-indigo-500" />
      </div>
      <span className="text-sm font-bold tracking-tight">{label}</span>
    </div>
    <div className="text-right">
      <span className="block text-sm font-bold text-gray-900 dark:text-white tracking-tight">{value}</span>
      {subValue && <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{subValue}</span>}
    </div>
  </div>
);

