import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateAndProcess = (file: File) => {
    setError(null);
    if (file.type !== 'application/pdf') {
      setError('請上傳 PDF 格式的檔案');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError('檔案大小限制為 30MB');
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcess(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcess(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer p-12 text-center group
          ${isDragging 
            ? 'border-brand-400 bg-brand-900/20 scale-[1.02] shadow-[0_0_30px_rgba(56,189,248,0.3)]' 
            : 'border-slate-700 hover:border-brand-500/50 hover:bg-slate-900/50 bg-slate-900/30'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
        `}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleChange}
          accept=".pdf"
          className="hidden"
          disabled={disabled}
        />

        {/* Glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-brand-500/20 blur-[60px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className={`p-4 rounded-full bg-slate-800/80 backdrop-blur-sm transition-transform duration-300 ${isDragging ? 'scale-110' : 'group-hover:scale-110'}`}>
            <Upload className="w-8 h-8 text-brand-400" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white">
              將 PDF 檔案拖放到這裡
            </h3>
            <p className="text-slate-400">
              或點擊瀏覽 (最大 30MB)
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
            <FileText className="w-3.5 h-3.5" />
            <span>支援 NotebookLM 產生的 PDF</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center justify-center gap-2 text-red-400 bg-red-900/10 border border-red-900/30 p-3 rounded-lg text-sm animate-pulse">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};

export default Dropzone;