import React, { useState } from 'react';
import { ImageResult } from '../types';

interface ResultCardProps {
  result: ImageResult;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDownloading(true);

    try {
        // Attempt to fetch the image as a blob to force download
        const response = await fetch(result.url);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        // Generate a safe filename
        const extension = result.url.split('.').pop()?.split(/[?#]/)[0] || 'jpg';
        // Limit extension length in case of weird urls
        const safeExt = extension.length > 4 ? 'jpg' : extension;
        const filename = `${result.title.replace(/[^a-z0-9]/gi, '_').substring(0, 50)}.${safeExt}`;
        
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.warn("Direct download failed (likely CORS), opening in new tab", error);
        // Fallback: Open in new tab if fetching fails (CORS protections)
        window.open(result.url, '_blank');
    } finally {
        setIsDownloading(false);
    }
  };

  return (
    <div 
      className="group relative bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 flex flex-col h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        {!imgError ? (
          <img
            src={result.url}
            alt={result.title}
            className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
            onError={() => setImgError(true)}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Preview unavailable</span>
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 text-xs hover:underline mt-1">
              View Source
            </a>
          </div>
        )}
        
        {/* Overlay Actions */}
        <div className={`absolute inset-0 bg-black/60 flex items-center justify-center gap-2 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
           <a 
            href={result.sourceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 bg-slate-700 rounded-full text-white hover:bg-slate-600 transition-colors"
            title="Visit Website"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className={`p-2 rounded-full text-white transition-colors ${isDownloading ? 'bg-cyan-800 cursor-wait' : 'bg-cyan-600 hover:bg-cyan-500'}`}
            title="Download/Open"
          >
             {isDownloading ? (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
             ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
             )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-semibold text-sm text-slate-200 mb-1 line-clamp-1" title={result.title}>
          {result.title}
        </h3>
        <p className="text-xs text-slate-400 mb-2 flex items-center gap-1 truncate">
          <span className="w-1 h-1 rounded-full bg-cyan-500 inline-block"></span>
          {result.sourceTitle}
        </p>
        <p className="text-xs text-slate-500 line-clamp-2 mb-3 flex-grow">
          {result.description}
        </p>
        
        <div className="mt-auto pt-3 border-t border-slate-700 flex justify-between items-center text-xs text-slate-400">
          <span>AI Detected</span>
          <span className="bg-slate-700 px-2 py-0.5 rounded text-cyan-400 text-[10px] uppercase font-bold tracking-wider">
            Web Img
          </span>
        </div>
      </div>
    </div>
  );
};