import React, { useState, useCallback } from 'react';
import { searchImages } from './services/geminiService';
import { ResultCard } from './components/ResultCard';
import { SearchState, ViewMode } from './types';

const App: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [state, setState] = useState<SearchState>({
    isLoading: false,
    error: null,
    results: [],
    groundingSources: []
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, error: null, results: [], groundingSources: [] }));

    try {
      const { images, sources } = await searchImages(keyword);
      setState({
        isLoading: false,
        error: null,
        results: images,
        groundingSources: sources
      });
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || "An unexpected error occurred."
      }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Google Image <span className="text-cyan-400">Scraper</span>
            </h1>
          </div>
          
          <div className="text-xs text-slate-500 font-mono hidden sm:block">
             powered by Gemini 2.5
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Search Section */}
        <section className="w-full max-w-2xl mx-auto space-y-4">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Google Images Scraper
            </h2>
            <p className="text-slate-400 text-sm">
              Enter a keyword to scrape image results directly from Google Search.
            </p>
          </div>

          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg blur opacity-30 group-hover:opacity-75 transition duration-200"></div>
            <div className="relative flex items-center bg-slate-800 rounded-lg p-1.5 shadow-xl">
              <div className="pl-4 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Enter keyword (e.g., 'Kucing lucu')..."
                className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-slate-500 h-10 px-4"
              />
              <button
                type="submit"
                disabled={state.isLoading}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-md font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {state.isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Searching...</span>
                  </>
                ) : (
                  "Scrape"
                )}
              </button>
            </div>
          </form>

          {/* Warning / Info */}
          <div className="flex items-start gap-2 p-3 bg-blue-900/20 border border-blue-800/50 rounded-lg text-xs text-blue-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>
              <strong>Google Images Mode:</strong> This tool uses AI to find direct image links. Use the <strong>Download</strong> button on each result to save it to your local device.
            </p>
          </div>
        </section>

        {/* Results Section */}
        <section className="w-full space-y-6">
          
          {/* Status Indicators */}
          {state.error && (
            <div className="p-4 bg-red-900/20 border border-red-800/50 text-red-300 rounded-lg text-sm text-center">
              {state.error}
            </div>
          )}

          {!state.isLoading && state.results.length === 0 && keyword && !state.error && (
            <div className="text-center text-slate-500 py-12">
               No results found. Try a more specific keyword.
            </div>
          )}

          {/* Results Grid */}
          {state.results.length > 0 && (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-semibold text-white">
                  Image Results for <span className="text-cyan-400">"{keyword}"</span> <span className="text-slate-500 ml-2 text-sm">({state.results.length} items)</span>
                </h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {state.results.map((result) => (
                  <ResultCard key={result.id} result={result} />
                ))}
              </div>
            </>
          )}

          {/* Grounding Sources (Search Data) */}
          {state.groundingSources.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-800">
              <h4 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">
                Source Pages
              </h4>
              <div className="flex flex-wrap gap-2">
                {state.groundingSources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-400 px-3 py-1.5 rounded-full border border-slate-700 transition-colors truncate max-w-xs block"
                  >
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}

        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} ImageScraper AI.</p>
      </footer>
    </div>
  );
};

export default App;