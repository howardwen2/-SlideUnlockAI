import React, { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface SlideSelectionViewProps {
  images: string[];
  onConfirm: (selectedIndices: number[]) => void;
  onCancel: () => void;
}

const SlideSelectionView: React.FC<SlideSelectionViewProps> = ({ images, onConfirm, onCancel }) => {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  // Select all by default on mount
  useEffect(() => {
    const all = new Set(images.map((_, i) => i));
    setSelected(all);
  }, [images]);

  const toggleSlide = (index: number) => {
    const newSelected = new Set(selected);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelected(newSelected);
  };

  const toggleAll = () => {
    if (selected.size === images.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(images.map((_, i) => i)));
    }
  };

  const handleConfirm = () => {
    // Sort indices to maintain order
    const sortedIndices = Array.from(selected).sort((a: number, b: number) => a - b);
    onConfirm(sortedIndices);
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col h-[calc(100vh-100px)] animate-in fade-in zoom-in-95 duration-300">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between py-6 px-2 sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md">
        <div>
          <h2 className="text-2xl font-bold text-white">選擇要轉換的投影片</h2>
          <p className="text-slate-400 text-sm mt-1">
            已選擇 <span className="text-brand-400 font-mono font-bold">{selected.size}</span> / {images.length}
          </p>
        </div>
        
        <button 
          onClick={toggleAll}
          className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-sm font-medium"
        >
          {selected.size === images.length ? '取消全選' : '全選'}
        </button>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 pb-24">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {images.map((img, idx) => {
            const isSelected = selected.has(idx);
            return (
              <div 
                key={idx}
                onClick={() => toggleSlide(idx)}
                className={`
                  relative group cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-200
                  aspect-video bg-slate-900
                  ${isSelected 
                    ? 'border-brand-500 shadow-[0_0_20px_rgba(14,165,233,0.3)]' 
                    : 'border-slate-800 hover:border-slate-600 opacity-60 hover:opacity-100'
                  }
                `}
              >
                <img 
                  src={img} 
                  alt={`Slide ${idx + 1}`} 
                  className="w-full h-full object-cover"
                />
                
                {/* Overlay Number */}
                <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur text-white text-xs font-mono px-2 py-1 rounded">
                  {idx + 1}
                </div>

                {/* Checkbox Indicator */}
                <div className={`
                  absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-colors
                  ${isSelected ? 'bg-brand-500 text-white' : 'bg-slate-700/50 text-transparent border border-white/20'}
                `}>
                  <Check className="w-4 h-4" />
                </div>
                
                {/* Selection Overlay */}
                <div className={`absolute inset-0 bg-brand-500/10 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-20'}`} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl shadow-2xl flex items-center justify-between z-30">
        <button 
          onClick={onCancel}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors font-medium"
        >
          <X className="w-5 h-5" />
          取消
        </button>

        <button 
          onClick={handleConfirm}
          disabled={selected.size === 0}
          className={`
            flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all
            ${selected.size > 0 
              ? 'bg-gradient-to-r from-brand-600 to-brand-400 hover:shadow-brand-500/25 hover:-translate-y-0.5' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }
          `}
        >
          <span>轉換 {selected.size} 張投影片</span>
          <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
            <Check className="w-3 h-3" />
          </div>
        </button>
      </div>

    </div>
  );
};

export default SlideSelectionView;