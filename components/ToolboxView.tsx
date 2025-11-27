import React, { useState, useRef } from 'react';
import { ArrowLeft, FileType2, Sparkles, Upload, Download, Copy, Check, RefreshCw } from 'lucide-react';
import Button from './Button';
import { enhancePrompt } from '../services/geminiService';

interface ToolboxViewProps {
  onBack: () => void;
}

type ToolType = 'converter' | 'enhancer';

const ToolboxView: React.FC<ToolboxViewProps> = ({ onBack }) => {
  const [activeTool, setActiveTool] = useState<ToolType>('converter');

  // --- Converter State ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Enhancer State ---
  const [rawPrompt, setRawPrompt] = useState('');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [copied, setCopied] = useState(false);

  // --- Converter Logic ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setConvertedUrl(null);
      
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreviewUrl(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const convertImage = async (format: 'image/png' | 'image/jpeg') => {
    if (!selectedFile || !previewUrl) return;

    setIsConverting(true);
    
    // Create an off-screen image and canvas
    const img = new Image();
    img.src = previewUrl;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // For JPEG, fill background with white (since it doesn't support transparency)
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        
        // Convert
        const dataUrl = canvas.toDataURL(format, 0.95);
        setConvertedUrl(dataUrl);
        setIsConverting(false);
      }
    };

    img.onerror = () => {
        alert("Could not load this image format directly. Please try a different file.");
        setIsConverting(false);
    };
  };

  const downloadConverted = () => {
    if (!convertedUrl) return;
    const link = document.createElement('a');
    const ext = convertedUrl.startsWith('data:image/jpeg') ? 'jpg' : 'png';
    link.href = convertedUrl;
    link.download = `converted-image.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Enhancer Logic ---
  const handleEnhance = async () => {
    if (!rawPrompt.trim()) return;
    setIsEnhancing(true);
    const result = await enhancePrompt(rawPrompt);
    setEnhancedPrompt(result);
    setIsEnhancing(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(enhancedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-white">Creative Toolbox</h2>
          <p className="text-slate-400">Utilities to help your workflow.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-8 border-b border-slate-700 pb-1">
        <button
          onClick={() => setActiveTool('converter')}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTool === 'converter' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileType2 className="w-4 h-4" />
            Format Converter
          </div>
          {activeTool === 'converter' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTool('enhancer')}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTool === 'enhancer' ? 'text-purple-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Prompt Enhancer
          </div>
          {activeTool === 'enhancer' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-500 rounded-t-full" />
          )}
        </button>
      </div>

      {/* Tool Content */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 min-h-[400px]">
        
        {/* === CONVERTER TOOL === */}
        {activeTool === 'converter' && (
          <div className="grid md:grid-cols-2 gap-8 h-full">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white">Upload Image</h3>
                <p className="text-sm text-slate-400">
                  Convert HEIC, WEBP, or BMP to universally supported formats without losing quality.
                </p>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,.heic" 
                className="hidden"
              />

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-600 hover:border-indigo-500 hover:bg-slate-700/30 rounded-xl p-8 cursor-pointer transition-all flex flex-col items-center text-center"
              >
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-slate-300 font-medium">Click to select file</span>
                <span className="text-xs text-slate-500 mt-1">Supports common formats including HEIC (browser dependent)</span>
              </div>

              {selectedFile && (
                <div className="bg-slate-900/50 p-4 rounded-xl flex items-center justify-between border border-slate-700">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileType2 className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div className="truncate">
                      <p className="text-sm text-white truncate">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setSelectedFile(null); setPreviewUrl(null); setConvertedUrl(null); }}
                    className="text-slate-400 hover:text-white text-xs underline"
                  >
                    Change
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                 <Button 
                   onClick={() => convertImage('image/png')}
                   disabled={!selectedFile || isConverting}
                   className="flex-1 bg-slate-700 hover:bg-slate-600 text-white"
                   variant="secondary"
                 >
                   {isConverting ? 'Converting...' : 'Convert to PNG'}
                 </Button>
                 <Button 
                   onClick={() => convertImage('image/jpeg')}
                   disabled={!selectedFile || isConverting}
                   className="flex-1 bg-slate-700 hover:bg-slate-600 text-white"
                   variant="secondary"
                 >
                   {isConverting ? 'Converting...' : 'Convert to JPG'}
                 </Button>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-xl border border-slate-700 p-4 flex flex-col items-center justify-center relative min-h-[300px]">
              {!previewUrl ? (
                <div className="text-slate-500 text-center">
                  <FileType2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>Preview will appear here</p>
                </div>
              ) : !convertedUrl ? (
                 <div className="relative w-full h-full flex items-center justify-center">
                    <img src={previewUrl} alt="Preview" className="max-w-full max-h-[300px] object-contain rounded opacity-50" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <p className="bg-black/70 text-white px-3 py-1 rounded-full text-sm">Original Preview</p>
                    </div>
                 </div>
              ) : (
                <div className="flex flex-col items-center w-full h-full gap-4">
                  <img src={convertedUrl} alt="Converted" className="max-w-full max-h-[250px] object-contain rounded shadow-lg border border-slate-600" />
                  <div className="w-full">
                    <Button 
                      onClick={downloadConverted}
                      className="w-full"
                      icon={<Download className="w-4 h-4" />}
                    >
                      Download Converted Image
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === ENHANCER TOOL === */}
        {activeTool === 'enhancer' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-300">Your Basic Idea</label>
              <textarea
                value={rawPrompt}
                onChange={(e) => setRawPrompt(e.target.value)}
                placeholder="e.g., A cat sitting on a wall"
                className="w-full h-40 bg-slate-900/50 border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <Button
                onClick={handleEnhance}
                disabled={!rawPrompt.trim() || isEnhancing}
                isLoading={isEnhancing}
                className="w-full"
                variant="primary"
                icon={<Sparkles className="w-4 h-4" />}
              >
                Enhance Prompt
              </Button>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-purple-300">AI Enhanced Version</label>
              <div className="relative">
                <textarea
                  readOnly
                  value={enhancedPrompt}
                  placeholder="Enhanced magic will appear here..."
                  className="w-full h-40 bg-purple-900/10 border-purple-500/30 border rounded-xl p-4 text-slate-100 placeholder-slate-600 focus:outline-none resize-none"
                />
                {enhancedPrompt && (
                    <button 
                        onClick={copyToClipboard}
                        className="absolute bottom-3 right-3 p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors border border-slate-600"
                        title="Copy to clipboard"
                    >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                )}
              </div>
              
              <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-700/50">
                  <div className="flex items-start gap-3">
                      <div className="bg-purple-500/20 p-2 rounded-lg shrink-0">
                          <RefreshCw className="w-4 h-4 text-purple-400" />
                      </div>
                      <div>
                          <h4 className="text-sm font-medium text-white">Why use this?</h4>
                          <p className="text-xs text-slate-400 mt-1">
                              AI image models produce significantly better results with descriptive, stylistic prompts. Use this tool to expand simple concepts into artistic instructions.
                          </p>
                      </div>
                  </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ToolboxView;
