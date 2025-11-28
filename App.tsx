import React, { useState, useCallback, useEffect } from 'react';
import { parseExcelData } from './utils/parser';
import { Button } from './components/Button';
import { OutputItem } from './types';
import { Copy, Trash2, FileJson, ArrowRightLeft, Check } from 'lucide-react';

const App: React.FC = () => {
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<OutputItem[]>([]);
  const [copied, setCopied] = useState(false);

  // Auto-parse whenever input changes
  useEffect(() => {
    if (!input.trim()) {
      setOutput([]);
      return;
    }
    const result = parseExcelData(input);
    setOutput(result);
  }, [input]);

  const handleCopy = useCallback(() => {
    if (output.length === 0) return;
    const jsonString = JSON.stringify(output, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [output]);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput([]);
  }, []);

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden bg-slate-50 font-sans">
      {/* Left Panel: Input */}
      <div className="flex-1 flex flex-col border-b md:border-b-0 md:border-r border-slate-200 h-1/2 md:h-full min-w-0">
        <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-100 p-2 rounded-lg">
              <ArrowRightLeft className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="font-bold text-slate-800">Excel Data Input</h1>
              <p className="text-xs text-slate-500">Paste your Excel rows here</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            onClick={handleClear} 
            disabled={!input}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            icon={<Trash2 className="w-4 h-4" />}
          >
            Clear
          </Button>
        </div>
        
        <div className="flex-1 relative bg-slate-50">
          <textarea
            className="absolute inset-0 w-full h-full p-4 resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500/50 bg-white font-mono text-sm leading-relaxed text-slate-700 border-none"
            placeholder="Paste columns from Excel here...&#10;Ensure the columns include the URL, Model Name, System Number, Title, etc.&#10;&#10;Supported Columns:&#10;... | [Link] | [Pos] | [Model] | [SysNum] | [Title] | [Type] | [Name] | [Code] | ..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Right Panel: Output */}
      <div className="flex-1 flex flex-col h-1/2 md:h-full bg-slate-900 min-w-0">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-2">
            <div className="bg-slate-800 p-2 rounded-lg">
              <FileJson className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="font-bold text-slate-100">JSON Output</h2>
              <p className="text-xs text-slate-400">Generated automatically</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-mono mr-2">
              {output.length} items
            </span>
            <Button 
              variant="primary" 
              onClick={handleCopy} 
              disabled={output.length === 0}
              icon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              className={copied ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {copied ? "Copied!" : "Copy JSON"}
            </Button>
          </div>
        </div>

        <div className="flex-1 relative overflow-hidden">
          {output.length > 0 ? (
            <div className="absolute inset-0 overflow-auto p-4 custom-scrollbar">
              <pre className="font-mono text-sm text-blue-100 whitespace-pre-wrap break-all">
                {JSON.stringify(output, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-8 text-center select-none">
              <FileJson className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-sm font-medium">No valid data detected</p>
              <p className="text-xs mt-2 max-w-xs opacity-60">
                Paste the Excel data on the left to see the formatted JSON here. Ensure your data contains a valid URL column.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;