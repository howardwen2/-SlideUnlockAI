import React from 'react';
import { SlideContent } from '../types';
import { Download, RefreshCw, FileText, LayoutTemplate } from 'lucide-react';

interface ResultViewProps {
  slides: SlideContent[];
  onDownload: () => void;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ slides, onDownload, onReset }) => {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-white">轉換完成 🎉</h2>
        <p className="text-slate-400">
          成功還原了 {slides.length} 張投影片的版面與文字。
        </p>
        
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <button
            onClick={onDownload}
            className="group flex items-center gap-2 px-8 py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-1 active:translate-y-0"
          >
            <Download className="w-5 h-5 group-hover:animate-bounce" />
            下載 PowerPoint (.pptx)
          </button>
          
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors border border-slate-700"
          >
            <RefreshCw className="w-5 h-5" />
            轉換另一個檔案
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-8">
        {slides.map((slide, idx) => {
          // Find title for preview
          const titleEl = slide.elements.find(e => e.role === 'title');
          const previewTitle = titleEl ? titleEl.text : `Slide ${idx + 1}`;
          const otherElements = slide.elements.filter(e => e !== titleEl);

          return (
            <div 
              key={idx} 
              className="group relative bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-brand-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-brand-500/10 flex flex-col h-full"
            >
              {/* Slide Thumbnail / Background */}
              <div className="relative aspect-video bg-slate-950 overflow-hidden border-b border-slate-800">
                {slide.originalImage && (
                  <img 
                    src={slide.originalImage} 
                    alt="Original" 
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity"
                  />
                )}
                
                {/* Visualizing detected blocks as overlay on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {slide.elements.map((el, i) => {
                    const [ymin, xmin, ymax, xmax] = el.box_2d || [0,0,0,0];
                    return (
                      <div 
                        key={i}
                        className="absolute border border-brand-400 bg-brand-400/20"
                        style={{
                          top: `${ymin}%`,
                          left: `${xmin}%`,
                          width: `${xmax - xmin}%`,
                          height: `${ymax - ymin}%`
                        }}
                      />
                    );
                  })}
                </div>

                <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-xs text-white font-mono">
                  {slide.elements.length} Blocks
                </div>
              </div>

              {/* Content Preview */}
              <div className="p-4 flex-1 flex flex-col gap-3">
                 <div className="flex items-start gap-2">
                   <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded bg-brand-900 text-brand-400 text-xs font-bold mt-0.5">
                     {idx + 1}
                   </span>
                   <h4 className="font-semibold text-white line-clamp-2 leading-snug">
                     {previewTitle}
                   </h4>
                 </div>

                 <div className="space-y-2 pt-2 border-t border-slate-800/50">
                    {otherElements.slice(0, 3).map((el, eIdx) => (
                      <div key={eIdx} className="flex gap-2 text-xs text-slate-400">
                         <LayoutTemplate className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-50" />
                         <span className="line-clamp-1">{el.text}</span>
                      </div>
                    ))}
                    {otherElements.length > 3 && (
                      <div className="text-xs text-slate-500 italic pl-5">
                        + {otherElements.length - 3} 更多物件...
                      </div>
                    )}
                 </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default ResultView;