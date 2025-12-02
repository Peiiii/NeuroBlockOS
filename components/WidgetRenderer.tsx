import React, { useState, useEffect } from 'react';
import { WidgetActions, WidgetContext } from '../types';

interface WidgetRendererProps {
  code: string;
  content: string;
  onUpdate: (val: string) => void;
  metadata: Record<string, any>;
  actions: WidgetActions;
  context: WidgetContext;
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// Error Boundary Component
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-950/50 border border-red-800 rounded text-red-200">
          <h3 className="font-bold mb-2">Widget Crash</h3>
          <pre className="text-xs overflow-auto font-mono bg-black/30 p-2 rounded">
            {this.state.error?.message}
          </pre>
          <div className="mt-2 text-xs opacity-75">
            Right click to switch to a safe opener (like Raw Editor).
          </div>
        </div>
      );
    }
    // Fix: Cast this to any to access props.children as TypeScript might incorrectly flag it in some environments
    return (this as any).props.children;
  }
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ code, content, onUpdate, metadata, actions, context }) => {
  const [Component, setComponent] = useState<React.FC<any> | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // 1. Transpile JSX/ES6 to ES5 using Babel Standalone (loaded in index.html)
      const wrappedCode = `const Widget = ${code};`;
      
      // @ts-ignore
      let transpiled = window.Babel.transform(wrappedCode, {
        presets: ['react', 'env'],
        filename: 'widget.js'
      }).code;

      // Clean "use strict"
      transpiled = transpiled.replace(/["']use strict["'];?(\r\n|\n)?/g, '');

      // 2. Create the Function
      // We provide React and LucideIcons in the scope
      const createComponent = new Function('React', 'LucideIcons', `${transpiled}; return Widget;`);
      
      // 3. Execute to get the component function
      // @ts-ignore
      const UserComponent = createComponent(window.React, window.LucideIcons);
      
      if (typeof UserComponent !== 'function') {
        throw new Error(`Widget code must return a React component function. Got: ${typeof UserComponent}`);
      }

      setComponent(() => UserComponent);
      setCompileError(null);
    } catch (err: any) {
      console.error("Compilation Error:", err);
      setCompileError(err.message);
    }
  }, [code]);

  if (compileError) {
    return (
      <div className="p-4 border border-yellow-700 bg-yellow-900/20 text-yellow-200 rounded font-mono text-sm">
        <strong>Compilation Failed:</strong><br/>
        {compileError}
      </div>
    );
  }

  if (!Component) return <div className="animate-pulse h-12 bg-zinc-800 rounded"></div>;

  return (
    <ErrorBoundary fallback={null}>
      <Component 
        content={content} 
        onUpdate={onUpdate} 
        metadata={metadata}
        actions={actions}
        context={context}
      />
    </ErrorBoundary>
  );
};