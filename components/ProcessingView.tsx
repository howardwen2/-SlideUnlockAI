import React from 'react';
import { AppState, ProgressStatus } from '../types';
import { FileSearch, CheckCircle2, FileUp, Sparkles, FileOutput, Loader2 } from 'lucide-react';

interface ProcessingViewProps {
  state: AppState;
  progress: ProgressStatus;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ state, progress }) => {
  
  const steps = [
    { id: AppState.READING_PDF, label: '轉換 PDF', icon: FileUp },
    { id: AppState.ANALYZING_AI, label: '偵測文字', icon: Sparkles },
    { id: AppState.GENERATING_PPTX, label: '產生 PPTX', icon: FileOutput },
  ];

  const getCurrentStepIndex = () => {
    if (state === AppState.COMPLETED) return 3;
    return steps.findIndex(s => s.id === state);
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="w-full max-w-3xl mx-auto py-12 flex flex-col items-center justify-center min-h-[50vh] space-y-12">
      
      {/* Progress Steps Visual */}
      <div className="flex items-center justify-between w-full px-4 relative">
        {/* Connection Line */}
        <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-800 -z-10 rounded-full" />
        <div 
          className="absolute left-0 top-1/2 h-1 bg-brand-500 -z-10 transition-all duration-700 ease-out rounded-full"
          style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isActive = idx === currentStepIndex;
          const isCompleted = idx < currentStepIndex;
          const Icon = step.icon;

          return (
            <div key={idx} className="flex flex-col items-center gap-3 bg-slate-950 px-2">
              <div 
                className={`
                  w-16 h-16 rounded-2xl flex items-center justify-center border-2 transition-all duration-500
                  ${isActive 
                    ? 'bg-brand-500/10 border-brand-500 text-brand-400 shadow-[0_0_30px_rgba(56,189,248,0.4)] scale-110' 
                    : isCompleted
                      ? 'bg-slate-900 border-slate-700 text-slate-500'
                      : 'bg-slate-900 border-slate-800 text-slate-700'
                  }
                `}
              >
                {isActive ? (
                  <Icon className="w-8 h-8 animate-pulse" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-8 h-8 text-brand-600" />
                ) : (
                  <Icon className="w-8 h-8" />
                )}
              </div>
              <span className={`text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-slate-500'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Status Display */}
      <div className="w-full max-w-xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm text-center space-y-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3">
             {state !== AppState.COMPLETED && <Loader2 className="w-5 h-5 text-brand-400 animate-spin" />}
             <h3 className="text-2xl font-bold text-white tracking-tight">
               {progress.message.split('...')[0] || "處理中"}...
             </h3>
          </div>
          <p className="text-slate-400 font-mono text-sm">
            {progress.current} / {progress.total} 項目
          </p>
        </div>

        {/* Progress Bar */}
        <div className="relative h-2 w-full bg-slate-800 rounded-full overflow-hidden">
           <div className="absolute inset-0 bg-brand-500/20 animate-pulse"></div>
           <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-300 ease-out"
            style={{ width: `${Math.round((progress.current / Math.max(progress.total, 1)) * 100)}%` }}
           />
        </div>
      </div>
      
    </div>
  );
};

export default ProcessingView;