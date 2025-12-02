export interface Block {
  id: string;
  extension: string; // e.g., 'txt', 'json', 'image', 'todo'
  content: string; // The raw data (could be text, json string, base64)
  metadata: Record<string, any>;
  openerId?: string; // The ID of the widget currently "opening" this block. If undefined, use default.
}

export interface Widget {
  id: string;
  name: string;
  description: string;
  version: string;
  author: 'System' | 'AI' | 'User';
  supportedExtensions: string[]; // e.g., ['json', 'txt'] or ['*']
  code: string; // The raw React component code string
  isCore?: boolean; // Cannot be deleted
}

export interface WidgetActions {
  setExtension: (extension: string) => void;
  addBlock: (extension: string, content?: string) => void;
  deleteSelf: () => void;
}

export interface WidgetContext {
  installedWidgets: Widget[];
}

export interface WidgetStoreState {
  installedWidgets: Widget[];
}

export type BlockAction = 
  | { type: 'UPDATE_CONTENT'; id: string; content: string }
  | { type: 'SET_OPENER'; id: string; widgetId: string }
  | { type: 'DELETE_BLOCK'; id: string }
  | { type: 'ADD_BLOCK'; afterId?: string; extension: string };