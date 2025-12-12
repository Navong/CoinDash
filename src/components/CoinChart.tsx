import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchCoinHistory } from '../api/cryptoApi';

interface CoinChartProps {
  coinId: string;
  symbol: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-3 rounded-xl shadow-xl backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95 z-50">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          {new Date(label).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </p>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          <p className="text-sm font-bold text-gray-900 dark:text-white">
            ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const CoinChart: React.FC<CoinChartProps> = ({ coinId, symbol }) => {
  const [days, setDays] = useState(7);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['coinHistory', coinId, symbol, days],
    queryFn: () => fetchCoinHistory(coinId, days, symbol),
    staleTime: 1000 * 60 * 5,
    retry: 1
  });

  const timeRanges = [
    { label: '24h', value: 1 },
    { label: '7D', value: 7 },
    { label: '30D', value: 30 },
    { label: '3M', value: 90 },
    { label: '1Y', value: 365 },
  ];

  return (
    <div className="w-full p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            Price History
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Historical market data visualization
          </p>
        </div>
        <div className="flex bg-gray-100 dark:bg-gray-700/50 p-1 rounded-lg">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => setDays(range.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${days === range.value
                  ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[350px] w-full">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-900/50 rounded-lg animate-pulse">
            <span className="text-gray-400 font-medium">Loading Chart Data...</span>
          </div>
        ) : isError ? (
          <div className="w-full h-full flex items-center justify-center bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/20">
            <div className="text-center px-4">
              <p className="text-red-500 font-medium">Unable to load chart data</p>
              <p className="text-sm text-red-400 mt-1">
                Data sources for {symbol.toUpperCase()} are currently unavailable.
              </p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
              <XAxis
                dataKey="date"
                type="number"
                domain={['dataMin', 'dataMax']}
                scale="time"
                tickFormatter={(unixTime) => {
                  const date = new Date(unixTime);
                  return days === 1
                    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
                }}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={30}
              />
              <YAxis
                domain={['auto', 'auto']}
                orientation="right"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorPrice)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};