import React, { useState } from 'react';
import { Sparkles, Wand2, Palette, Image as ImageIcon, Briefcase } from 'lucide-react';
import EditView from './components/EditView';
import CreateView from './components/CreateView';
import ToolboxView from './components/ToolboxView';

type ViewMode = 'home' | 'edit' | 'create' | 'toolbox';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('home');

  const renderContent = () => {
    switch (view) {
      case 'edit':
        return <EditView onBack={() => setView('home')} />;
      case 'create':
        return <CreateView onBack={() => setView('home')} />;
      case 'toolbox':
        return <ToolboxView onBack={() => setView('home')} />;
      default:
        return (
          <div className="max-w-6xl mx-auto py-12 px-4 animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                Unleash Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Creativity</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Powered by Gemini 2.5 Flash. Choose how you want to create today.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Edit Card */}
              <button
                onClick={() => setView('edit')}
                className="group relative overflow-hidden bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-indigo-500 rounded-3xl p-8 text-left transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/20 hover:-translate-y-1 flex flex-col h-full"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Wand2 className="w-32 h-32 text-indigo-500 transform rotate-12" />
                </div>
                <div className="bg-indigo-500/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <ImageIcon className="w-7 h-7 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Edit Image</h3>
                <p className="text-slate-400 leading-relaxed flex-grow">
                  Upload an existing photo and use natural language to transform, fix, or reimagine it completely.
                </p>
                <div className="mt-8 flex items-center text-indigo-400 font-medium group-hover:translate-x-2 transition-transform">
                  Start Editing <span className="ml-2">→</span>
                </div>
              </button>

              {/* Create Card */}
              <button
                onClick={() => setView('create')}
                className="group relative overflow-hidden bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-purple-500 rounded-3xl p-8 text-left transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-1 flex flex-col h-full"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Palette className="w-32 h-32 text-purple-500 transform -rotate-12" />
                </div>
                <div className="bg-purple-500/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-7 h-7 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Create Image</h3>
                <p className="text-slate-400 leading-relaxed flex-grow">
                  Describe your imagination in text and watch the AI paint it from scratch in high quality.
                </p>
                <div className="mt-8 flex items-center text-purple-400 font-medium group-hover:translate-x-2 transition-transform">
                  Start Creating <span className="ml-2">→</span>
                </div>
              </button>

               {/* Toolbox Card */}
               <button
                onClick={() => setView('toolbox')}
                className="group relative overflow-hidden bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500 rounded-3xl p-8 text-left transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/20 hover:-translate-y-1 flex flex-col h-full"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Briefcase className="w-32 h-32 text-emerald-500 transform rotate-6" />
                </div>
                <div className="bg-emerald-500/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Briefcase className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Toolbox</h3>
                <p className="text-slate-400 leading-relaxed flex-grow">
                  Essential utilities: Convert file formats (like HEIC), enhance your prompts, and more.
                </p>
                <div className="mt-8 flex items-center text-emerald-400 font-medium group-hover:translate-x-2 transition-transform">
                  Open Tools <span className="ml-2">→</span>
                </div>
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button 
            onClick={() => setView('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              JZ image club
            </h1>
          </button>
          <div className="text-sm font-medium text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700 hidden sm:block">
             Powered by Gemini 2.5
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;