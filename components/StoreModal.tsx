
import React, { useState } from 'react';
import { Download, Terminal, Trash2, Cpu, X, Sparkles } from 'lucide-react';
import { Widget } from '../types';
import { generateWidget } from '../services/geminiService';

interface StoreSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  installedWidgets: Widget[];
  onInstall: (widget: Widget) => void;
  onUninstall: (id: string) => void;
}

export const StoreModal: React.FC<StoreSidebarProps> = ({ 
  isOpen, onClose, installedWidgets, onInstall, onUninstall 
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse');
  const [prompt, setPrompt] = useState('');
  const [targetExt, setTargetExt] = useState('custom');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Even if "closed", we render it but translate it off-screen for animation
  // (Or we can conditionally render. Let's use transform for smooth animation)
  
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const newWidget = await generateWidget(prompt, targetExt);
      onInstall(newWidget as Widget);
      setActiveTab('browse');
      setPrompt('');
    } catch (e: any) {
      setError(e.message || "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div 
      className={`fixed top-14 right-0 bottom-0 bg-zinc-900 border-l border-zinc-800 shadow-2xl z-40 transition-transform duration-300 ease-in-out w-[400px] flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900 shrink-0">
        <div className="flex items-center gap-2">
          <Cpu className="text-purple-500 w-5 h-5" />
          <h2 className="text-lg font-bold text-white">Widget Store</h2>
        </div>
        <button onClick={onClose} className="text-zinc-400 hover:text-white transition p-1 hover:bg-zinc-800 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-900/50 shrink-0">
        <button 
          onClick={() => setActiveTab('browse')}
          className={`flex-1 py-3 text-sm font-medium transition text-center ${activeTab === 'browse' ? 'text-white border-b-2 border-purple-500 bg-purple-500/10' : 'text-zinc-400 hover:text-zinc-200'}`}
        >
          Installed
        </button>
        <button 
          onClick={() => setActiveTab('create')}
          className={`flex-1 py-3 text-sm font-medium transition flex items-center justify-center gap-2 ${activeTab === 'create' ? 'text-white border-b-2 border-purple-500 bg-purple-500/10' : 'text-zinc-400 hover:text-zinc-200'}`}
        >
          <Sparkles className="w-3 h-3" />
          AI Generator
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 bg-zinc-950/30">
        
        {activeTab === 'browse' && (
          <div className="flex flex-col gap-3">
            {installedWidgets.map(widget => (
              <div key={widget.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col gap-2 hover:border-zinc-700 transition group">
                <div className="flex justify-between items-start">
                  <div className="overflow-hidden">
                    <h3 className="font-semibold text-white text-sm truncate">{widget.name}</h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {widget.supportedExtensions.map(ext => (
                        <span key={ext} className="text-[10px] uppercase font-bold tracking-wider bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">
                          .{ext}
                        </span>
                      ))}
                    </div>
                  </div>
                  {widget.author === 'AI' && <Sparkles className="w-3 h-3 text-purple-400 shrink-0" />}
                  {widget.author === 'System' && <Terminal className="w-3 h-3 text-blue-400 shrink-0" />}
                </div>
                
                <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">{widget.description}</p>
                
                <div className="pt-2 border-t border-zinc-800/50 flex justify-between items-center text-[10px] text-zinc-600 mt-1">
                  <span>v{widget.version} • {widget.author}</span>
                  {!widget.isCore && (
                    <button 
                      onClick={() => onUninstall(widget.id)}
                      className="text-zinc-500 hover:text-red-400 transition flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Uninstall
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'create' && (
          <div className="flex flex-col gap-5">
            <div className="bg-purple-900/10 border border-purple-500/20 p-3 rounded-lg text-xs text-purple-200">
              <p className="font-semibold mb-1">Build with AI</p>
              Describe a widget for any file type. The system will write the React code and install it instantly.
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Target Extension</label>
                <input 
                  type="text" 
                  value={targetExt}
                  onChange={(e) => setTargetExt(e.target.value)}
                  placeholder="e.g., json"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 text-sm text-white focus:border-purple-500 focus:outline-none placeholder-zinc-700 font-mono"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Prompt</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe functionality... e.g., A checklist that calculates progress percentage."
                  className="w-full h-40 bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-white focus:border-purple-500 focus:outline-none resize-none placeholder-zinc-700 leading-relaxed"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-900/20 border border-red-800 rounded text-red-300 text-xs">
                  {error}
                </div>
              )}

              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 text-sm shadow-lg shadow-purple-900/20"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Widget
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
