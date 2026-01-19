import React from 'react';
import { AiProvider } from '../types';
import { Sparkles, Server } from 'lucide-react';

interface AiProviderSelectorProps {
  selectedProvider: AiProvider;
  onSelect: (provider: AiProvider) => void;
}

const AiProviderSelector: React.FC<AiProviderSelectorProps> = ({ selectedProvider, onSelect }) => {
  const providers = [
    { id: AiProvider.GEMINI, name: 'Gemini AI', icon: Sparkles },
    { id: AiProvider.LOCAL, name: '本地端 LLM', icon: Server },
  ];

  return (
    <div className="flex items-center justify-center space-x-2 rounded-full bg-slate-900/80 border border-slate-800 p-1.5 backdrop-blur-sm">
      {providers.map((provider) => {
        const isSelected = selectedProvider === provider.id;
        const Icon = provider.icon;
        return (
          <button
            key={provider.id}
            onClick={() => onSelect(provider.id)}
            className={`
              flex items-center gap-2 px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300
              ${isSelected
                ? 'bg-brand-500/10 text-brand-300 shadow-inner'
                : 'text-slate-400 hover:bg-slate-800/50'
              }
            `}
          >
            <Icon className={`w-4 h-4 transition-colors ${isSelected ? 'text-brand-400' : ''}`} />
            {provider.name}
          </button>
        );
      })}
    </div>
  );
};

export default AiProviderSelector;