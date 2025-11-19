import React, { useState, useEffect, useCallback } from 'react';
import { generateAnimatedSvg } from './services/geminiService';
import { SvgViewer } from './components/SvgViewer';
import { Loader } from './components/Loader';

// Default prompt as requested by user
const DEFAULT_PROMPT = "An animated SVG of a cow riding on a horse";

const App: React.FC = () => {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [svgCode, setSvgCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Core generation logic
  const handleGenerate = useCallback(async (textOverride?: string) => {
    const textToUse = textOverride || prompt;
    if (!textToUse.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const code = await generateAnimatedSvg(textToUse);
      setSvgCode(code);
      if (!history.includes(textToUse)) {
        setHistory(prev => [textToUse, ...prev].slice(0, 5));
      }
    } catch (err: any) {
      setError("Failed to generate SVG. Please check your API key or try a different prompt.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt, history]);

  // Initial load
  useEffect(() => {
    handleGenerate(DEFAULT_PROMPT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Download SVG handler
  const handleDownload = () => {
    if (!svgCode) return;
    const blob = new Blob([svgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-art.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col lg:flex-row overflow-hidden relative font-sans">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/20 rounded-full blur-3xl animate-blob filter pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-500/20 rounded-full blur-3xl animate-blob animation-delay-2000 filter pointer-events-none"></div>

      {/* Sidebar / Control Panel */}
      <div className="w-full lg:w-1/3 xl:w-1/4 bg-slate-800/50 backdrop-blur-md border-r border-slate-700/50 flex flex-col z-10">
        <div className="p-6 border-b border-slate-700/50">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
            AniGen SVG
          </h1>
          <p className="text-slate-400 text-sm mt-1">Powered by Gemini 2.5 Flash</p>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Describe your animation
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-32 bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all resize-none placeholder-slate-500"
                placeholder="e.g. A robot juggling glowing balls..."
              />
            </div>

            <button
              onClick={() => handleGenerate()}
              disabled={isLoading || !prompt.trim()}
              className={`w-full py-3 px-4 rounded-lg font-bold shadow-lg transition-all flex items-center justify-center space-x-2
                ${isLoading 
                  ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                  : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white hover:shadow-brand-500/25'
                }`}
            >
              {isLoading ? (
                <span>Generating...</span>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0 1 1 0 002 0zm-1 8a1 1 0 100-2 1 1 0 000 2zm0-4a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    <path d="M13 7a2 2 0 11-4 0 2 2 0 014 0zM5 7a2 2 0 11-4 0 2 2 0 014 0zM5 13a2 2 0 11-4 0 2 2 0 014 0zM13 13a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Generate Animation</span>
                </>
              )}
            </button>

            {/* History */}
            {history.length > 0 && (
              <div className="pt-4 border-t border-slate-700/50">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Recent Prompts</h3>
                <div className="space-y-2">
                  {history.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setPrompt(item);
                        handleGenerate(item);
                      }}
                      className="w-full text-left text-xs p-2 rounded hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors truncate block"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-700/50 bg-slate-900/30 text-xs text-center text-slate-500">
          Gemini can sometimes produce invalid SVG. 
          <br/>If nothing appears, try again.
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative flex flex-col">
        
        {/* Toolbar */}
        <div className="absolute top-4 right-4 z-20 flex space-x-2">
            {svgCode && !isLoading && (
                <button 
                    onClick={handleDownload}
                    className="bg-slate-800/80 backdrop-blur text-slate-300 hover:text-white p-2 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors"
                    title="Download SVG"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                </button>
            )}
        </div>

        <div className="flex-1 flex items-center justify-center p-8 lg:p-12 relative">
          <div className="w-full h-full max-w-4xl max-h-[80vh] bg-slate-800/30 rounded-2xl border border-slate-700/50 shadow-2xl backdrop-blur-sm flex items-center justify-center relative overflow-hidden">
            {/* Checkerboard background for transparency */}
            <div className="absolute inset-0 opacity-10"
                 style={{
                     backgroundImage: `linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)`,
                     backgroundSize: '20px 20px',
                     backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                 }}
            ></div>

            {isLoading ? (
              <Loader />
            ) : error ? (
              <div className="text-red-400 text-center max-w-md p-6 bg-slate-900/80 rounded-xl border border-red-900/50">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 mx-auto mb-2 opacity-50">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
                <p>{error}</p>
                <button onClick={() => handleGenerate()} className="mt-4 text-sm text-brand-400 hover:text-brand-300 underline">
                  Try Again
                </button>
              </div>
            ) : (
              <div className="relative z-10 w-full h-full">
                 <SvgViewer svgContent={svgCode} />
              </div>
            )}
          </div>
        </div>

        {/* Footer/Status */}
        <div className="h-8 bg-slate-900/50 border-t border-slate-800 flex items-center px-4 text-xs text-slate-500 justify-between">
           <span>Generated SVG code length: {svgCode.length} chars</span>
           <span>React 18 • Tailwind • Gemini</span>
        </div>
      </div>
    </div>
  );
};

export default App;