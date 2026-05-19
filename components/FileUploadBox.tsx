'use client';

import React, { useState } from 'react';
import { UploadCloud, File, AlertCircle, Check } from 'lucide-react';

interface FileUploadBoxProps {
  accept?: string;
  maxSizeMB?: number;
  onFileSelect?: (file: File) => void;
  title?: string;
  description?: string;
}

export function FileUploadBox({ accept = '.pdf,.txt', maxSizeMB = 10, onFileSelect, title = 'Upload lecture materials', description }: FileUploadBoxProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File is too large. Max size is ${maxSizeMB}MB.`);
      return;
    }

    setSelectedFile(file);
    if (onFileSelect) onFileSelect(file);
  };

  return (
    <div className="glass-card p-6 rounded-2xl border-dashed border-2 border-slate-800 hover:border-purple-500/50 transition-colors duration-300 relative">
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />

      <div className="flex flex-col items-center justify-center text-center space-y-3 py-4">
        <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
          {selectedFile ? <File className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
        </div>

        <div className="space-y-1">
          <h4 className="font-bold text-white text-sm">
            {selectedFile ? selectedFile.name : title}
          </h4>
          <p className="text-xs text-slate-400">
            {selectedFile 
              ? `Ready to generate notes (${(selectedFile.size / 1024 / 1024).toFixed(2)} MB)`
              : description || `Supports PDF, Text, and Documents up to ${maxSizeMB}MB`
            }
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 px-3 py-1 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        )}

        {selectedFile && (
          <div className="flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg">
            <Check className="w-3.5 h-3.5" />
            <span>Attached successfully</span>
          </div>
        )}
      </div>
    </div>
  );
}
export default FileUploadBox;
