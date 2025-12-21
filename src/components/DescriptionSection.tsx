import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface DescriptionSectionProps {
  description?: string;
  coinName: string;
  isLoading: boolean;
}

const stripHtml = (html: string) => {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

export const DescriptionSection = ({ description, coinName, isLoading }: DescriptionSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (isLoading) return <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 animate-pulse h-20"></div>;

  const cleanText = description ? stripHtml(description) : `Real-time fundamental data for ${coinName} is being aggregated from global liquidity pools.`;
  const isLong = cleanText.length > 200;
  const displayText = isExpanded ? cleanText : (isLong ? cleanText.slice(0, 200) + '...' : cleanText);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Fundamental Note</h4>
        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
          {displayText}
        </p>
        {isLong && (
          <button onClick={() => setIsExpanded(!isExpanded)} className="mt-2 text-[10px] font-bold text-indigo-500 hover:text-indigo-600 uppercase tracking-widest flex items-center gap-1">
            {isExpanded ? 'Compress' : 'Expand'} {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        )}
      </div>
    </motion.div>
  );
};

