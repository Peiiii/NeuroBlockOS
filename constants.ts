
import { Block, Widget } from './types';

// ----------------------------------------------------------------------
// INITIAL WIDGETS (The "Core Apps" of the OS)
// ----------------------------------------------------------------------

// The CMD widget acts as the "Spotlight" or "New Block" interface
const CMD_WIDGET_CODE = `
({ content, onUpdate, actions, context }) => {
  const { useState, useEffect, useRef } = React;
  const { Search, Plus, Terminal } = LucideIcons;

  const [filter, setFilter] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    // Auto-focus on mount
    if(inputRef.current) inputRef.current.focus();
  }, []);

  const availableWidgets = context.installedWidgets.filter(w => 
    w.name.toLowerCase().includes(filter.toLowerCase()) || 
    w.supportedExtensions.some(ext => ext.includes(filter.toLowerCase()))
  );

  const handleSelect = (widget) => {
    const targetExt = widget.supportedExtensions[0] === '*' ? 'txt' : widget.supportedExtensions[0];
    actions.setExtension(targetExt);
    // If it's a text block, we might want to clear the slash command content
    if(targetExt === 'txt') onUpdate(''); 
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (availableWidgets.length > 0) {
        handleSelect(availableWidgets[0]);
      }
    }
    if (e.key === 'Backspace' && filter === '') {
      actions.deleteSelf();
    }
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 p-2 bg-zinc-900 border border-purple-500/50 rounded-lg shadow-lg shadow-purple-900/10">
        <Terminal className="w-4 h-4 text-purple-400 animate-pulse" />
        <input 
          ref={inputRef}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command or choose a block type..."
          className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-zinc-600"
        />
        <div className="text-xs text-zinc-600 font-mono">ESC to cancel</div>
      </div>

      {filter && availableWidgets.length > 0 && (
        <div className="absolute top-full left-0 mt-2 w-64 max-h-60 overflow-y-auto bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-50">
           {availableWidgets.map((w, i) => (
             <button 
               key={w.id}
               onClick={() => handleSelect(w)}
               className={"w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-zinc-800 transition " + (i === 0 ? "bg-zinc-800/50 text-purple-300" : "text-zinc-300")}
             >
               <div className="w-1 h-1 rounded-full bg-zinc-500"></div>
               <span className="flex-1 truncate">{w.name}</span>
               <span className="text-[10px] text-zinc-500 font-mono">.{w.supportedExtensions[0]}</span>
             </button>
           ))}
        </div>
      )}
    </div>
  );
}
`;

// Updated Text Widget with Slash Command support
const RAW_TEXT_WIDGET_CODE = `
({ content, onUpdate, actions, context }) => {
  const { useState, useRef } = React;
  const { Command } = LucideIcons;

  // Simple Slash Detection
  const showMenu = content.trim() === '/';

  const handleKeyDown = (e) => {
    if (showMenu && e.key === 'Enter') {
      e.preventDefault();
      // If user hits enter while menu is open, convert to 'cmd' block for full selection
      actions.setExtension('cmd');
    }
  };

  return (
    <div className="w-full relative group">
      <textarea 
        className={"w-full bg-zinc-900 text-zinc-300 p-3 rounded-md font-mono text-sm border focus:outline-none resize-none h-auto min-h-[40px] transition-colors " + (showMenu ? "border-purple-500/50" : "border-zinc-800 focus:border-zinc-600")}
        value={content}
        onChange={(e) => {
            onUpdate(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
        }}
        onKeyDown={handleKeyDown}
        placeholder="Type '/' for commands..."
        style={{height: Math.max(40, content.split('\\n').length * 20) + 'px'}}
      />
      
      {showMenu && (
        <div className="absolute top-full left-0 mt-1 z-20">
           <button 
             onClick={() => actions.setExtension('cmd')}
             className="flex items-center gap-2 bg-purple-600 text-white px-3 py-1.5 rounded-md shadow-lg text-sm hover:bg-purple-500 transition animate-in fade-in slide-in-from-top-1"
           >
             <Command className="w-3 h-3" />
             Open Command Menu
           </button>
        </div>
      )}
    </div>
  );
}
`;

const MARKDOWN_WIDGET_CODE = `
({ content, onUpdate }) => {
  const { useState, useRef, useEffect } = React;
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef(null);

  // Auto-resize and focus logic
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [isEditing]);

  if (isEditing) {
    return (
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => {
          onUpdate(e.target.value);
          e.target.style.height = 'auto';
          e.target.style.height = e.target.scrollHeight + 'px';
        }}
        onBlur={() => setIsEditing(false)}
        className="w-full bg-zinc-900 text-zinc-100 font-mono text-sm p-3 rounded outline-none resize-none border border-purple-500/50 shadow-inner"
        placeholder="# Write some markdown..."
      />
    );
  }

  const lines = content.split('\\n');
  const isEmpty = !content.trim();

  return (
    <div 
      onClick={() => setIsEditing(true)}
      className="prose prose-invert max-w-none p-2 space-y-1 cursor-text min-h-[2.5rem] hover:bg-zinc-800/30 rounded transition border border-transparent hover:border-zinc-700/50"
    >
      {isEmpty && <div className="text-zinc-600 italic select-none">Empty markdown block. Click to edit...</div>}
      
      {!isEmpty && lines.map((line, i) => {
        if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mb-2">{line.slice(2)}</h1>
        if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-zinc-100 mb-1 mt-4">{line.slice(3)}</h2>
        if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-medium text-zinc-200 mt-2">{line.slice(4)}</h3>
        if (line.startsWith('- ')) return <li key={i} className="list-disc ml-4 text-zinc-300">{line.slice(2)}</li>
        if (line.startsWith('> ')) return <blockquote key={i} className="border-l-4 border-zinc-600 pl-4 italic text-zinc-400 my-2">{line.slice(2)}</blockquote>
        if (line.startsWith('\`\`\`')) return <div key={i} className="bg-zinc-950 p-2 rounded font-mono text-xs text-yellow-500 my-2 border border-zinc-800">{line.replace(/\`\`\`/g, '')}</div>
        return <p key={i} className="text-zinc-300 leading-relaxed min-h-[1.5em]">{line}</p>
      })}
    </div>
  );
}
`;

const JSON_VIEWER_WIDGET_CODE = `
({ content, onUpdate }) => {
  const { useState } = React;
  const { Edit, Save } = LucideIcons;
  const [isEditing, setIsEditing] = useState(false);
  
  let data = null;
  let error = null;
  try {
    data = JSON.parse(content);
  } catch (e) {
    error = e.message;
  }

  if (isEditing) {
    return (
      <div className="relative group">
         <textarea
            value={content}
            onChange={(e) => onUpdate(e.target.value)}
            className="w-full h-64 bg-zinc-950 text-emerald-400 font-mono text-xs p-4 rounded border border-zinc-700 outline-none resize-y"
         />
         <button 
           onClick={() => setIsEditing(false)}
           className="absolute top-2 right-2 p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-500 transition"
         >
           <Save className="w-3 h-3" />
         </button>
      </div>
    )
  }

  // Render Error State
  if (error) {
    return (
      <div className="p-4 bg-red-900/20 border border-red-500/50 rounded text-red-200 text-sm flex justify-between items-start">
        <div>
          <div className="font-bold mb-1">JSON Parse Error</div>
          {error}
        </div>
        <button onClick={() => setIsEditing(true)} className="p-1 hover:bg-red-900/50 rounded">
          <Edit className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const renderNode = (key, value, level = 0) => {
    // ... same recursive render logic as before ...
    const indent = level * 16;
    if (typeof value === 'object' && value !== null) {
      return (
        <div key={key} style={{ marginLeft: level ? 16 : 0 }} className="text-sm font-mono my-1">
          <span className="text-blue-400">{key}:</span>
          <div className="border-l border-zinc-800 pl-2">
            {Object.entries(value).map(([k, v]) => renderNode(k, v, level + 1))}
          </div>
        </div>
      );
    }
    return (
      <div key={key} style={{ marginLeft: level ? 16 : 0 }} className="text-sm font-mono my-1 flex gap-2">
        <span className="text-blue-400">{key}:</span>
        <span className="text-emerald-400">{JSON.stringify(value)}</span>
      </div>
    );
  };

  return (
    <div className="relative group bg-zinc-900 p-4 rounded-lg border border-zinc-800 overflow-x-auto hover:border-zinc-600 transition">
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
         <button onClick={() => setIsEditing(true)} className="flex items-center gap-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded">
           <Edit className="w-3 h-3" /> Edit Source
         </button>
      </div>
      {Object.entries(data).map(([k, v]) => renderNode(k, v))}
    </div>
  );
}
`;

const IMAGE_WIDGET_CODE = `
({ content, onUpdate }) => {
  const { useState } = React;
  const { Link, Check } = LucideIcons;
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="relative group">
      {isEditing ? (
        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded border border-zinc-700">
           <Link className="w-4 h-4 text-zinc-500" />
           <input 
             value={content}
             onChange={(e) => onUpdate(e.target.value)}
             className="flex-1 bg-transparent text-sm text-white outline-none"
             placeholder="https://..."
             autoFocus
           />
           <button onClick={() => setIsEditing(false)} className="p-1 bg-green-600 text-white rounded">
             <Check className="w-3 h-3" />
           </button>
        </div>
      ) : (
        <div className="flex justify-center bg-zinc-950 border border-zinc-800 rounded-lg p-4 relative">
          <img src={content} alt="Block content" className="max-w-full max-h-[400px] object-contain rounded" />
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
             <button 
               onClick={() => setIsEditing(true)}
               className="bg-black/50 hover:bg-black/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm"
             >
               Edit URL
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
`;

export const INITIAL_WIDGETS: Widget[] = [
  {
    id: 'core-cmd',
    name: 'Command / New',
    description: 'The slash command interface for creating new blocks.',
    version: '1.0.0',
    author: 'System',
    supportedExtensions: ['cmd'],
    code: CMD_WIDGET_CODE,
    isCore: true,
  },
  {
    id: 'core-raw',
    name: 'Text / Slash',
    description: 'Edit raw text. Type / for commands.',
    version: '1.2.0',
    author: 'System',
    supportedExtensions: ['*', 'txt'],
    code: RAW_TEXT_WIDGET_CODE,
    isCore: true,
  },
  {
    id: 'core-markdown',
    name: 'Smart Markdown',
    description: 'Click to edit, blur to preview.',
    version: '1.1.0',
    author: 'System',
    supportedExtensions: ['md', 'markdown'],
    code: MARKDOWN_WIDGET_CODE,
    isCore: true,
  },
  {
    id: 'core-json',
    name: 'JSON Tree',
    description: 'Visualizes JSON data as a collapsible tree.',
    version: '1.1.0',
    author: 'System',
    supportedExtensions: ['json'],
    code: JSON_VIEWER_WIDGET_CODE,
    isCore: true,
  },
  {
    id: 'core-image',
    name: 'Image Viewer',
    description: 'Displays images from URLs.',
    version: '1.1.0',
    author: 'System',
    supportedExtensions: ['png', 'jpg', 'jpeg', 'gif', 'image'],
    code: IMAGE_WIDGET_CODE,
    isCore: true,
  }
];

export const INITIAL_BLOCKS: Block[] = [
  {
    id: 'b-1',
    extension: 'md',
    content: `# Welcome to NeuroBlock OS

This is not just a document editor. It is an operating system for information.
Each block you see is a file, opened by a specific "Widget" (MiniApp).

- **Click this text** to switch to editing mode.
- Type '/' in a text block to see options.
- Right click the gutter handle (::) to change file types.
`,
    metadata: {},
    openerId: 'core-markdown'
  },
  {
    id: 'b-2',
    extension: 'json',
    content: `{\n  "system_status": "online",\n  "modules": {\n    "ai_engine": "active",\n    "rendering": "optimized"\n  },\n  "users": [\n    { "id": 1, "role": "admin" }\n  ]\n}`,
    metadata: {},
    openerId: 'core-json'
  },
  {
    id: 'b-3',
    extension: 'image',
    content: 'https://picsum.photos/800/400',
    metadata: {},
    openerId: 'core-image'
  }
];
