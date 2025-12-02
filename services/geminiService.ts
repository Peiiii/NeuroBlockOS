import { GoogleGenAI } from "@google/genai";
import { Widget } from '../types';

// We need a unique ID generator
const generateId = () => Math.random().toString(36).substring(2, 9);

export const generateWidget = async (
  prompt: string, 
  extension: string
): Promise<Omit<Widget, 'isCore'>> => {
  
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are a React Component Generator for the "NeuroBlock" system.
    Your goal is to write a SINGLE React functional component body based on user requirements.
    
    ENVIRONMENT:
    - The code will be wrapped in a function: (props) => { ... }
    - Available Props: 
      - 'content' (string): The raw data of the block.
      - 'onUpdate' (function): (newContent: string) => void. Call this to update the block data.
      - 'metadata' (object): Block metadata.
    - Available Globals:
      - 'React' (Standard React 18)
      - 'LucideIcons' (The lucide-react library). Usage example: <LucideIcons.Activity />
    - Styling:
      - Use Tailwind CSS classes exclusively.
      - Use 'zinc' colors for dark mode (bg-zinc-800, text-zinc-200 etc).
    
    OUTPUT FORMAT:
    - Return ONLY the function body code. 
    - Do NOT return markdown code blocks.
    - Do NOT return imports.
    - Do NOT return "export default".
    - START with "({ content, onUpdate, metadata }) => {" or similar destructuring.
    - ENSURE you close all brackets.
    
    EXAMPLE PROMPT: "Create a widget that shows text in a blue box"
    EXAMPLE OUTPUT:
    ({ content }) => {
      return (
        <div className="bg-blue-900/50 border border-blue-500 p-4 rounded text-blue-100">
          {content}
        </div>
      )
    }
  `;

  const finalPrompt = `
    User Request: ${prompt}
    Target File Extension: ${extension}
    
    Generate the React component code now.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: finalPrompt,
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.7,
    }
  });

  const rawCode = response.text || '';
  
  // Clean up if Gemini adds markdown blocks despite instructions
  let cleanCode = rawCode.trim();
  if (cleanCode.startsWith('```')) {
    cleanCode = cleanCode.replace(/^```(javascript|jsx|tsx)?\s*/, '').replace(/```$/, '');
  }

  return {
    id: `ai-${generateId()}`,
    name: `AI Generated (${extension})`,
    description: prompt.slice(0, 50) + '...',
    version: '1.0.0',
    author: 'AI',
    supportedExtensions: [extension],
    code: cleanCode
  };
};