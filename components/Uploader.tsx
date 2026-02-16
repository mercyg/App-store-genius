import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Loader2, Plus } from 'lucide-react';

interface UploaderProps {
  onFilesSelect: (files: File[]) => void;
  isCompact?: boolean;
}

export const Uploader: React.FC<UploaderProps> = ({ onFilesSelect, isCompact = false }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndUpload(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(Array.from(e.target.files));
    }
  };

  const validateAndUpload = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please upload valid image files.');
      return;
    }
    onFilesSelect(validFiles);
  };

  if (isCompact) {
    return (
      <div 
        className={`
          border-2 border-dashed rounded-xl p-4 text-center transition-all duration-300 ease-in-out
          flex flex-col items-center justify-center h-full min-h-[200px] cursor-pointer bg-white
          ${isDragging 
            ? 'border-apple-blue bg-blue-50' 
            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('fileInputCompact')?.click()}
      >
        <input 
          type="file" 
          id="fileInputCompact" 
          className="hidden" 
          accept="image/*"
          multiple
          onChange={handleChange}
        />
        <div className="w-10 h-10 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mb-2">
          <Plus size={20} />
        </div>
        <span className="text-sm font-medium text-gray-600">Add Screens</span>
      </div>
    );
  }

  return (
    <div 
      className={`
        border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center min-h-[300px] cursor-pointer
        ${isDragging 
          ? 'border-apple-blue bg-blue-50 scale-[1.02]' 
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input 
        type="file" 
        id="fileInput" 
        className="hidden" 
        accept="image/*"
        multiple
        onChange={handleChange}
      />
      
      <div className="w-16 h-16 bg-blue-100 text-apple-blue rounded-full flex items-center justify-center mb-6">
        <Upload size={32} />
      </div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">
        Upload App Screenshots
      </h3>
      <p className="text-gray-500 max-w-xs mx-auto mb-6">
        Drag & drop multiple screenshots here, or click to browse.
      </p>
      <div className="flex gap-4 text-xs text-gray-400">
        <span className="flex items-center gap-1"><ImageIcon size={12}/> PNG</span>
        <span className="flex items-center gap-1"><ImageIcon size={12}/> JPG</span>
      </div>
    </div>
  );
};