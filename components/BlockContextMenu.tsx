
import React, { useEffect, useRef, useState } from 'react';
import { Widget } from '../types';
import { Settings, Play, Trash, FileType, ChevronRight, Check } from 'lucide-react';

interface BlockContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  availableWidgets: Widget[];
  onSelectWidget: (widgetId: string) => void;
  onChangeExtension: (ext: string) => void;
  onDelete: () => void;
  currentWidgetId?: string;
  currentExtension?: string;
}

export const BlockContextMenu: React.FC<BlockContextMenuProps> = ({
  x, y, onClose, availableWidgets, onSelectWidget, onChangeExtension, onDelete, currentWidgetId, currentExtension
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [subMenu, setSubMenu] = useState<'turnInto' | 'openWith' | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Adjust position to not go off screen
  const style = {
    top: Math.min(y, window.innerHeight - 350),
    left: Math.min(x, window.innerWidth - 250),
  };

  // Get unique extensions from available widgets to populate "Turn Into"
  const allExtensions = Array.from(new Set(
    availableWidgets.flatMap(w => w.supportedExtensions)
      .filter(ext => ext !== '*')
  ));

  // Get widgets valid for CURRENT extension for "Open With"
  const compatibleWidgets = availableWidgets.filter(w => 
    w.supportedExtensions.includes('*') || 
    (currentExtension && w.supportedExtensions.includes(currentExtension))
  );

  return (
    <div 
      ref={menuRef}
      style={style}
      className="fixed z-50 w-60 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl py-1 flex flex-col text-sm text-zinc-300 animate-in fade-in zoom-in-95 duration-100"
    >
      <div className="px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider select-none">
        Block Actions
      </div>
      
      {/* Delete Option */}
      <button
        onClick={() => { onDelete(); onClose(); }}
        className="w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-zinc-800 hover:text-red-400 transition"
      >
        <Trash className="w-4 h-4" />
        <span>Delete</span>
        <span className="ml-auto text-xs text-zinc-600">Del</span>
      </button>

      <div className="my-1 border-t border-zinc-800"></div>

      {/* Turn Into Submenu Trigger */}
      <div className="relative group">
        <button
          onClick={() => setSubMenu(subMenu === 'turnInto' ? null : 'turnInto')}
          className="w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-zinc-800 hover:text-white transition"
        >
          <FileType className="w-4 h-4" />
          <span>Turn into</span>
          <ChevronRight className="w-3 h-3 ml-auto opacity-50" />
        </button>

        {subMenu === 'turnInto' && (
          <div className="absolute left-full top-0 ml-1 w-48 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl py-1 max-h-60 overflow-y-auto">
             {allExtensions.map(ext => (
               <button
                key={ext}
                onClick={() => { onChangeExtension(ext); onClose(); }}
                className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-zinc-800 hover:text-white transition"
               >
                 <div className="w-4 flex justify-center">
                    {currentExtension === ext && <Check className="w-3 h-3 text-purple-500" />}
                 </div>
                 <span className="capitalize">{ext}</span>
               </button>
             ))}
          </div>
        )}
      </div>

      {/* Open With Submenu Trigger */}
      <div className="relative group">
        <button
          onClick={() => setSubMenu(subMenu === 'openWith' ? null : 'openWith')}
          className="w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-zinc-800 hover:text-white transition"
        >
          <Settings className="w-4 h-4" />
          <span>Open with widget</span>
          <ChevronRight className="w-3 h-3 ml-auto opacity-50" />
        </button>

        {subMenu === 'openWith' && (
          <div className="absolute left-full top-0 ml-1 w-56 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl py-1">
             {compatibleWidgets.map(w => (
               <button
                key={w.id}
                onClick={() => { onSelectWidget(w.id); onClose(); }}
                className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-zinc-800 hover:text-white transition"
               >
                 <div className="w-4 flex justify-center">
                    {currentWidgetId === w.id && <Check className="w-3 h-3 text-purple-500" />}
                 </div>
                 <div className="flex flex-col overflow-hidden">
                    <span className="truncate">{w.name}</span>
                    <span className="text-[10px] text-zinc-500 truncate">{w.description}</span>
                 </div>
               </button>
             ))}
          </div>
        )}
      </div>

      <div className="my-1 border-t border-zinc-800"></div>
      
      <div className="px-3 py-2 text-[10px] text-zinc-600">
        File type: <span className="font-mono text-zinc-500">.{currentExtension}</span>
      </div>

    </div>
  );
};
