
import React, { useState, useMemo, useRef } from 'react';
import { Plus, Grid, Command, GripVertical, MoreHorizontal, LayoutTemplate } from 'lucide-react';
import { Block, Widget, WidgetActions, WidgetContext } from './types';
import { INITIAL_BLOCKS, INITIAL_WIDGETS } from './constants';
import { WidgetRenderer } from './components/WidgetRenderer';
import { StoreModal } from './components/StoreModal'; // This is now the Sidebar
import { BlockContextMenu } from './components/BlockContextMenu';

function App() {
  const [blocks, setBlocks] = useState<Block[]>(INITIAL_BLOCKS);
  const [installedWidgets, setInstalledWidgets] = useState<Widget[]>(INITIAL_WIDGETS);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  
  // Context Menu State
  const [menuState, setMenuState] = useState<{
    x: number; 
    y: number; 
    blockId: string | null;
  } | null>(null);

  // Helper to find the best widget for a block
  const getActiveWidget = (block: Block): Widget => {
    // 1. If user explicitly selected an opener, try to find it
    if (block.openerId) {
      const w = installedWidgets.find(w => w.id === block.openerId);
      if (w) return w;
    }

    // 2. Otherwise find the first widget that supports this extension
    const compatible = installedWidgets.filter(w => 
      w.supportedExtensions.includes(block.extension) || w.supportedExtensions.includes('*')
    );
    
    // Sort by specificity: exact match > wildcard
    compatible.sort((a, b) => {
      const aExact = a.supportedExtensions.includes(block.extension);
      const bExact = b.supportedExtensions.includes(block.extension);
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      return 0; // Stability
    });

    return compatible[0] || installedWidgets.find(w => w.id === 'core-raw')!;
  };

  const handleUpdateBlockContent = (id: string, newContent: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, content: newContent } : b));
  };

  const handleAddBlock = (afterIndex?: number) => {
    const newBlock: Block = {
      id: `b-${Date.now()}-${Math.random()}`,
      extension: 'cmd', // Default to Command widget
      content: '',
      metadata: {},
    };

    if (afterIndex !== undefined) {
      const newBlocks = [...blocks];
      newBlocks.splice(afterIndex + 1, 0, newBlock);
      setBlocks(newBlocks);
    } else {
      setBlocks([...blocks, newBlock]);
    }
  };

  const handleUpdateExtension = (id: string, ext: string) => {
    setBlocks(prev => prev.map(b => {
      if (b.id !== id) return b;
      return { ...b, extension: ext, openerId: undefined }; // Reset opener on ext change
    }));
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const handleOpenMenu = (e: React.MouseEvent, blockId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setMenuState({ 
      x: rect.left, 
      y: rect.bottom + 5, 
      blockId 
    });
  };

  // Memoize the context object to prevent unnecessary re-renders in widgets
  const widgetContext: WidgetContext = useMemo(() => ({
    installedWidgets
  }), [installedWidgets]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-purple-500/30 overflow-x-hidden">
      
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-zinc-900/80 backdrop-blur border-b border-zinc-800 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-900/20">
            <Command className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-zinc-100">NeuroBlock <span className="text-purple-400">OS</span></span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsStoreOpen(!isStoreOpen)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition border ${isStoreOpen ? 'bg-purple-500/10 border-purple-500/50 text-purple-200' : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300'}`}
          >
            <LayoutTemplate className="w-4 h-4" />
            {isStoreOpen ? 'Close Store' : 'Widget Store'}
          </button>
        </div>
      </header>

      {/* Main Container - Shifts when sidebar opens */}
      <div 
        className="pt-32 pb-64 transition-all duration-300 ease-in-out flex justify-center"
        style={{ marginRight: isStoreOpen ? '400px' : '0' }}
      >
        <main className="w-full max-w-4xl px-12 flex flex-col gap-1">
          
          {blocks.map((block, index) => {
            const widget = getActiveWidget(block);
            
            // Create actions bound to this block
            const actions: WidgetActions = {
              setExtension: (ext) => handleUpdateExtension(block.id, ext),
              addBlock: (ext, content) => {
                const newBlock: Block = {
                  id: `b-${Date.now()}-${Math.random()}`,
                  extension: ext,
                  content: content || '',
                  metadata: {},
                };
                const newBlocks = [...blocks];
                newBlocks.splice(index + 1, 0, newBlock);
                setBlocks(newBlocks);
              },
              deleteSelf: () => handleDeleteBlock(block.id)
            };

            return (
              <div 
                key={block.id} 
                className="group relative flex items-start -ml-12 pl-12"
              >
                {/* Notion-style Gutter Controls */}
                <div className="absolute left-0 top-1 w-12 flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 select-none z-10 pr-2">
                  <button 
                    onClick={() => handleAddBlock(index)}
                    className="p-1 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded transition"
                    title="Click to add block below"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={(e) => handleOpenMenu(e, block.id)}
                    className="p-1 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded cursor-grab active:cursor-grabbing transition"
                    title="Drag to move, Click for menu"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>
                </div>

                {/* Block Content Rendered by Widget */}
                <div className="flex-1 min-w-0 relative">
                   <WidgetRenderer 
                    code={widget.code}
                    content={block.content}
                    onUpdate={(val) => handleUpdateBlockContent(block.id, val)}
                    metadata={block.metadata}
                    actions={actions}
                    context={widgetContext}
                  />
                </div>
              </div>
            );
          })}

          {/* Empty State / Add at bottom */}
          <div 
            onClick={() => handleAddBlock(blocks.length - 1)}
            className="group flex items-center gap-3 py-2 cursor-pointer opacity-50 hover:opacity-100 transition pl-2"
          >
            <div className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 group-hover:bg-purple-600 text-zinc-400 group-hover:text-white transition">
              <Plus className="w-3 h-3" />
            </div>
            <span className="text-zinc-500 text-sm group-hover:text-zinc-300">Click to add a block</span>
          </div>

        </main>
      </div>

      {/* Context Menu */}
      {menuState && (
        <BlockContextMenu 
          x={menuState.x}
          y={menuState.y}
          currentWidgetId={menuState.blockId ? getActiveWidget(blocks.find(b => b.id === menuState.blockId)!).id : undefined}
          currentExtension={blocks.find(b => b.id === menuState.blockId)?.extension}
          onClose={() => setMenuState(null)}
          onDelete={() => {
            if (menuState.blockId) handleDeleteBlock(menuState.blockId);
          }}
          availableWidgets={installedWidgets}
          onSelectWidget={(widgetId) => {
            if (menuState.blockId) {
              setBlocks(prev => prev.map(b => b.id === menuState.blockId ? { ...b, openerId: widgetId } : b));
            }
          }}
          onChangeExtension={(newExt) => {
            if (menuState.blockId) {
              handleUpdateExtension(menuState.blockId, newExt);
            }
          }}
        />
      )}

      {/* Sidebar (Formerly StoreModal) */}
      <StoreModal 
        isOpen={isStoreOpen}
        onClose={() => setIsStoreOpen(false)}
        installedWidgets={installedWidgets}
        onInstall={(widget) => setInstalledWidgets([...installedWidgets, widget])}
        onUninstall={(id) => setInstalledWidgets(prev => prev.filter(w => w.id !== id))}
      />

    </div>
  );
}

export default App;
