import React from 'react';
import { Check } from 'lucide-react';

interface PricingCardProps {
  plan: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  buttonText: string;
  isPopular?: boolean;
  onSelect?: () => void;
}

export function PricingCard({ plan, price, period = 'month', description, features, buttonText, isPopular = false, onSelect }: PricingCardProps) {
  return (
    <div 
      className={`glass-card p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between ${
        isPopular ? 'border-purple-500/50 shadow-purple-500/10 shadow-lg' : ''
      }`}
    >
      {isPopular && (
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-purple-600 text-white text-[10px] font-bold uppercase tracking-wider">
          Popular
        </div>
      )}

      <div className="space-y-6">
        <div>
          <h4 className="text-xl font-bold text-white mb-2">{plan}</h4>
          <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-extrabold text-white">{price}</span>
          <span className="text-slate-400 text-sm">/{period}</span>
        </div>

        <ul className="space-y-3.5 border-t border-purple-500/10 pt-6">
          {features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
              <Check className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onSelect}
        className={`w-full mt-8 py-3 rounded-2xl font-bold text-sm transition-all duration-200 ${
          isPopular 
            ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/20' 
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
        }`}
      >
        {buttonText}
      </button>
    </div>
  );
}
export default PricingCard;
