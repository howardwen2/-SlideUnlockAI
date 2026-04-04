import React, { useState } from 'react';
import { AppState, ProgressStatus, SlideContent, ProcessingError, AiProvider } from './types';
import Dropzone from './components/Dropzone';
import ProcessingView from './components/ProcessingView';
import SlideSelectionView from './components/SlideSelectionView';
import ResultView from './components/ResultView';
import AiProviderSelector from './components/AiProviderSelector';
import { convertPdfToImages } from './services/pdfService';
import { analyzeSlides as analyzeSlidesWithGemini } from './services/geminiService';
import { analyzeSlidesWithLocalLlm } from './services/localLlmService';
import { generatePptx } from './services/pptxService';
import { Sparkles, Command } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [progress, setProgress] = useState<ProgressStatus>({ current: 0, total: 0, message: '' });
  const [rawImages, setRawImages] = useState<string[]>([]);
  const [slides, setSlides] = useState<SlideContent[]>([]);
  const [error, setError] = useState<ProcessingError | null>(null);
  const [aiProvider, setAiProvider] = useState<AiProvider>(AiProvider.GEMINI);

  const handleFileSelect = async (file: File) => {
    try {
      setError(null);
      setState(AppState.READING_PDF);
      setProgress({ current: 0, total: 100, message: '初始化 PDF 引擎...' });

      // 步驟 1: PDF 轉 圖片
      const images = await convertPdfToImages(file, (current, total) => {
        setProgress({
          current,
          total,
          message: `正在讀取第 ${current} / ${total} 頁...`
        });
      });

      setRawImages(images);
      setState(AppState.SELECTING_SLIDES);

    } catch (err: any) {
      console.error(err);
      setError({ message: err.message || "處理檔案時發生未預期的錯誤" });
      setState(AppState.IDLE); // 重置以允許重試
    }
  };

  const handleConfirmSelection = async (selectedIndices: number[]) => {
    try {
      // 步驟 2: 選取的圖片 -> 透過 AI 轉為 JSON
      setState(AppState.ANALYZING_AI);
      
      const selectedImages = selectedIndices.map(i => rawImages[i]);
      
      const analysisFunction = aiProvider === AiProvider.LOCAL ? analyzeSlidesWithLocalLlm : analyzeSlidesWithGemini;
      const aiName = aiProvider === AiProvider.LOCAL ? '本地端 LLM' : 'Gemini';
      
      const extractedSlides = await analysisFunction(selectedImages, (current, total) => {
        setProgress({
          current,
          total,
          message: `${aiName} 正在分析第 ${current} / ${total} 頁...`
        });
      });

      setSlides(extractedSlides);
      setState(AppState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError({ message: "AI 分析過程中發生錯誤" });
      setState(AppState.IDLE);
    }
  };

  const handleDownload = async () => {
    try {
      setState(AppState.GENERATING_PPTX);
      setProgress({ current: 0, total: 1, message: '正在組裝 PowerPoint...' });
      
      // 人為延遲以提供更好的 UX 視覺效果
      await new Promise(r => setTimeout(r, 800));
      
      await generatePptx(slides);
      
      setProgress({ current: 1, total: 1, message: '完成！' });
      setState(AppState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError({ message: "建立 PowerPoint 檔案失敗" });
      setState(AppState.COMPLETED); // 讓使用者保留在結果畫面
    }
  };

  const handleReset = () => {
    setState(AppState.IDLE);
    setSlides([]);
    setRawImages([]);
    setError(null);
    setProgress({ current: 0, total: 0, message: '' });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col relative overflow-x-hidden">
      
      {/* 背景裝飾 */}
      <div className="fixed top-0 left-0 w-full h-[500px] bg-brand-900/10 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[100px] translate-y-1/3 pointer-events-none" />

      {/* 頁首 - 僅在非選擇模式時顯示以節省空間 */}
      {state !== AppState.SELECTING_SLIDES && (
        <header className="relative z-10 border-b border-slate-800/50 bg-slate-950/50 backdrop-blur-md sticky top-0">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 group cursor-pointer" onClick={handleReset}>
              <div className="bg-gradient-to-br from-brand-400 to-blue-600 p-1.5 rounded-lg group-hover:shadow-[0_0_15px_rgba(56,189,248,0.5)] transition-shadow">
                <Command className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                SlideUnlock <span className="text-brand-400">AI</span>
              </span>
            </div>
            
            <div className="flex items-center gap-4">
               <span className="text-xs font-medium px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                 {aiProvider === AiProvider.LOCAL ? '本地端 LLM' : 'Gemini 3 Flash'}
               </span>
               <a href="https://github.com/google-gemini" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors">
                 <span className="sr-only">Help</span>
                 <Sparkles className="w-5 h-5" />
               </a>
            </div>
          </div>
        </header>
      )}

      {/* 主要內容 */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6">
        
        {state === AppState.IDLE && (
          <div className="w-full max-w-4xl mx-auto text-center space-y-12 animate-in fade-in zoom-in duration-500">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 leading-tight">
                NotebookLM 簡報很精美<br />
                <span className="text-brand-400">但你無法編輯？</span>
              </h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                上傳您的 PDF（包含 NotebookLM 產生的唯讀簡報），AI 會自動讀取文字與圖片，並轉換為完全可編輯的 PowerPoint 檔案。
              </p>
            </div>

            <div className="space-y-6 flex flex-col items-center">
              <AiProviderSelector selectedProvider={aiProvider} onSelect={setAiProvider} />
              <Dropzone onFileSelect={handleFileSelect} />
            </div>

            {/* 功能特色網格 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 text-left">
              {[
                { title: 'AI 視覺識別', desc: '即使是圖片格式的文字也能精準辨識並轉換。' },
                { title: '保留結構', desc: '自動分析標題與內文重點，並分層整理。' },
                { title: '一鍵 PPTX', desc: '直接產生可編輯的原生 PowerPoint 檔案。' }
              ].map((f, i) => (
                <div key={i} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {state === AppState.SELECTING_SLIDES && (
          <SlideSelectionView 
            images={rawImages}
            onConfirm={handleConfirmSelection}
            onCancel={handleReset}
          />
        )}

        {(state === AppState.READING_PDF || state === AppState.ANALYZING_AI || state === AppState.GENERATING_PPTX) && (
          <ProcessingView state={state} progress={progress} />
        )}

        {state === AppState.COMPLETED && (
          <ResultView 
            slides={slides} 
            onDownload={handleDownload}
            onReset={handleReset}
          />
        )}

        {error && (
           <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-500/10 border border-red-500/50 text-red-200 px-6 py-3 rounded-full backdrop-blur-md shadow-2xl z-50">
             錯誤: {error.message}
           </div>
        )}

      </main>

      {/* 頁尾 - 僅在非選擇模式顯示 */}
      {state !== AppState.SELECTING_SLIDES && (
        <footer className="relative z-10 py-8 text-center text-slate-600 text-sm">
          <p>© {new Date().getFullYear()} SlideUnlock AI. Powered by Google Gemini.</p>
        </footer>
      )}
    </div>
  );
};

export default App;