import React, { useState } from 'react';
import { Download, AlertCircle, ArrowLeft, RefreshCcw, Palette, Sparkles } from 'lucide-react';
import { AppStatus } from '../types';
import { generateImageWithGemini } from '../services/geminiService';
import Button from './Button';

interface CreateViewProps {
  onBack: () => void;
}

const CreateView: React.FC<CreateViewProps> = ({ onBack }) => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setStatus(AppStatus.LOADING);
    setError(null);

    try {
      const resultUrl = await generateImageWithGemini(prompt);
      setGeneratedImage(resultUrl);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setStatus(AppStatus.ERROR);
      setError(err.message || "Something went wrong while generating the image.");
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setGeneratedImage(null);
    setError(null);
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `nano-create-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          <h2 className="text-2xl font-bold text-white">Create Image</h2>
          <p className="text-slate-400">Describe what you imagine, and let AI build it.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Input */}
        <div className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">
              Image Description
            </label>
            <div className="relative">
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., A futuristic city made of crystal at sunset, oil painting style..."
                className="w-full h-48 bg-slate-800 border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none shadow-sm"
                disabled={status === AppStatus.LOADING}
              />
              <div className="absolute bottom-3 right-3 text-xs text-slate-500">
                {prompt.length} chars
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Tip: Be specific about lighting, mood, style, and composition for better results.
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || status === AppStatus.LOADING}
            isLoading={status === AppStatus.LOADING}
            className="w-full"
            variant="primary"
            icon={<Palette className="w-5 h-5" />}
          >
            {status === AppStatus.LOADING ? 'Dreaming...' : 'Create Image'}
          </Button>
        </div>

        {/* Right Column: Result */}
        <div className="lg:sticky lg:top-24 space-y-6">
          <div className={`
            relative w-full aspect-square lg:aspect-[4/3] rounded-2xl border-2 border-dashed
            flex flex-col items-center justify-center p-4 overflow-hidden
            transition-all duration-500
            ${generatedImage 
              ? 'border-purple-500/50 bg-slate-800 shadow-2xl shadow-purple-500/10' 
              : 'border-slate-700 bg-slate-800/30'}
          `}>
            {status === AppStatus.LOADING ? (
              <div className="flex flex-col items-center space-y-4 animate-pulse">
                <div className="relative">
                  <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-purple-400 animate-spin-slow" />
                  </div>
                  <div className="absolute -inset-4 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
                </div>
                <p className="text-purple-300 font-medium">Painting your dream...</p>
                <p className="text-slate-500 text-sm">This may take a few seconds</p>
              </div>
            ) : generatedImage ? (
              <div className="relative w-full h-full group">
                <img
                  src={generatedImage}
                  alt="Generated result"
                  className="w-full h-full object-contain rounded-lg"
                />
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 bg-white text-slate-900 px-4 py-2 rounded-lg font-medium hover:bg-slate-100 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                   <button
                    onClick={handleReset}
                    className="flex items-center gap-2 bg-slate-700 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-600 transition-colors"
                  >
                    <RefreshCcw className="w-4 h-4" />
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                  <Palette className="w-8 h-8 text-slate-600" />
                </div>
                <p className="font-medium">Ready to create</p>
                <p className="text-sm mt-1">Enter a prompt and hit create</p>
              </div>
            )}
          </div>
          
          {generatedImage && (
             <div className="bg-purple-900/20 border border-purple-500/20 rounded-xl p-4">
               <p className="text-purple-300 text-sm text-center">
                 Tip: You can use this generated image in the "Edit" mode to refine it further!
               </p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateView;