import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import * as LucideIcons from 'lucide-react';

// EXTREMELY IMPORTANT: Expose React and Icons to the global scope 
// so the runtime 'eval' of generated widgets can access them.
(window as any).React = React;
(window as any).LucideIcons = LucideIcons;

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);