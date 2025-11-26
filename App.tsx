import React, { useState } from 'react';
import { HoloCard } from './components/HoloCard';
import { INITIAL_CARDS } from './constants';
import { YugiohCardData, HoloConfig, BlendMode } from './types';
import { analyzeCardStrategy } from './services/geminiService';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'gallery' | 'workshop'>('gallery');
  const [selectedCard, setSelectedCard] = useState<YugiohCardData | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Default Config - Optimized for new Color Dodge shader
  const defaultConfig: HoloConfig = {
    foilOpacity: 0.5,
    glareOpacity: 0.6,
    blendMode: 'overlay', // Safe default for non-foil cards
    brightness: 1.1,
    contrast: 1.0,
    maskPattern: 'diagonal',
    rainbowSpeed: 0,
    isMasked: false
  };

  // Workshop State
  const [workshopCard, setWorkshopCard] = useState<YugiohCardData>(INITIAL_CARDS[0]); // Default to Ash Blossom
  const [holoConfig, setHoloConfig] = useState<HoloConfig>(defaultConfig);

  const handleCardClick = async (card: YugiohCardData) => {
    setSelectedCard(card);
    setShowModal(true);
    setAnalysis(''); // Clear previous
    setIsAnalyzing(true);
    
    // Trigger Gemini Analysis
    const result = await analyzeCardStrategy(card);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  const updateWorkshopConfig = (key: keyof HoloConfig, value: any) => {
    setHoloConfig(prev => ({ ...prev, [key]: value }));
  };

  const loadSecretRarePreset = () => {
    setHoloConfig({
      foilOpacity: 0.85,  // Color dodge needs high opacity
      glareOpacity: 0.9,
      blendMode: 'color-dodge', // The secret to realistic foils
      brightness: 1.2,
      contrast: 1.25,
      maskPattern: 'secret-rare',
      rainbowSpeed: 0,
      isMasked: true // Secret Rare only shines on the art
    });
  };

  const loadGhostRarePreset = () => {
    setHoloConfig({
      foilOpacity: 0.6,
      glareOpacity: 1.0,
      blendMode: 'exclusion', // Creates that ghostly inverted feel
      brightness: 1.1,
      contrast: 0.9,
      maskPattern: 'radial',
      rainbowSpeed: 0,
      isMasked: true
    });
  };

  const resetToDefault = () => {
    setHoloConfig(defaultConfig);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black text-white p-6 md:p-12">
      
      {/* Header & Nav */}
      <header className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-orange-400 to-red-600 drop-shadow-[0_0_15px_rgba(255,165,0,0.5)] font-['Orbitron']">
            HOLO DUEL AI
          </h1>
          <p className="text-slate-400 text-lg font-light tracking-widest uppercase mt-2">
            Interactive Holographic Workshop
          </p>
        </div>
        
        <div className="flex bg-slate-800/50 p-1 rounded-lg backdrop-blur-md border border-slate-700">
          <button 
            onClick={() => setViewMode('gallery')}
            className={`px-6 py-2 rounded-md font-bold font-['Orbitron'] transition-all ${
              viewMode === 'gallery' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
              : 'text-slate-400 hover:text-white'
            }`}
          >
            GALLERY
          </button>
          <button 
            onClick={() => setViewMode('workshop')}
            className={`px-6 py-2 rounded-md font-bold font-['Orbitron'] transition-all ${
              viewMode === 'workshop' 
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
              : 'text-slate-400 hover:text-white'
            }`}
          >
            WORKSHOP
          </button>
        </div>
      </header>

      {/* GALLERY MODE */}
      {viewMode === 'gallery' && (
        <main className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12 place-items-center animate-in fade-in duration-500">
          {INITIAL_CARDS.map((card) => (
            <div key={card.id} className="flex flex-col items-center gap-6">
              <HoloCard 
                card={card} 
                onClick={() => handleCardClick(card)} 
                isActive={selectedCard?.id === card.id}
              />
              <div className="text-center">
                <h3 className="text-xl font-bold font-['Orbitron'] tracking-wide">{card.name}</h3>
                <span className={`
                  inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                  ${card.rarity === 'Secret Rare' ? 'bg-indigo-900 text-indigo-200 border border-indigo-500/50' : ''}
                  ${card.rarity === 'Ghost Rare' ? 'bg-slate-800 text-slate-300 border border-slate-500/50' : ''}
                  ${card.rarity === 'Ultra Rare' ? 'bg-yellow-900/50 text-yellow-200 border border-yellow-500/50' : ''}
                `}>
                  {card.rarity}
                </span>
              </div>
            </div>
          ))}
        </main>
      )}

      {/* WORKSHOP MODE */}
      {viewMode === 'workshop' && (
        <main className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-start animate-in slide-in-from-bottom-4 duration-500">
          
          {/* Left: Canvas Area */}
          <div className="w-full lg:w-1/2 flex flex-col items-center justify-center bg-slate-900/50 rounded-2xl border border-slate-700 p-12 min-h-[600px] relative overflow-hidden group/canvas">
             <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
             
             <div className="relative z-10 transform lg:scale-125 transition-transform duration-500">
               <HoloCard 
                 card={workshopCard} 
                 isActive={true} 
                 customConfig={holoConfig}
                 onClick={() => {}} 
               />
             </div>
             
             <div className="mt-20 flex gap-4 z-10 overflow-x-auto max-w-full pb-2 no-scrollbar">
               {INITIAL_CARDS.map(c => (
                 <button 
                   key={c.id}
                   onClick={() => setWorkshopCard(c)}
                   className={`w-14 h-20 flex-shrink-0 rounded overflow-hidden border-2 transition-all ${workshopCard.id === c.id ? 'border-purple-500 scale-110 shadow-lg shadow-purple-500/50' : 'border-slate-600 opacity-60 hover:opacity-100'}`}
                 >
                   <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                 </button>
               ))}
             </div>
          </div>

          {/* Right: Controls Panel */}
          <div className="w-full lg:w-1/2 bg-slate-800/80 backdrop-blur-md p-8 rounded-2xl border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-['Orbitron'] text-purple-300 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Holo Lab
              </h2>
              
              <div className="flex gap-2">
                 <button 
                   onClick={resetToDefault}
                   className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded border border-slate-500 transition-colors"
                 >
                   Reset
                 </button>
              </div>
            </div>

            {/* Presets */}
            <div className="mb-8 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
               <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">Quick Presets</span>
               <div className="flex flex-wrap gap-2">
                 <button 
                    onClick={loadSecretRarePreset}
                    className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-900 to-purple-900 border border-indigo-500/50 rounded hover:from-indigo-800 hover:to-purple-800 transition-all text-xs font-bold text-indigo-100 shadow-[0_0_10px_rgba(79,70,229,0.2)]"
                 >
                   ✨ Prismatic Secret
                 </button>
                 <button 
                    onClick={loadGhostRarePreset}
                    className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-600/50 rounded hover:bg-slate-700 transition-all text-xs font-bold text-slate-300"
                 >
                   👻 Ghost Rare
                 </button>
               </div>
            </div>

            <div className="space-y-8">
              
              {/* Opacity Sliders */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2 text-sm font-mono text-slate-300">
                    <label className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                      Foil Intensity
                    </label>
                    <span>{Math.round(holoConfig.foilOpacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={holoConfig.foilOpacity}
                    onChange={(e) => updateWorkshopConfig('foilOpacity', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Controls visibility of the rainbow/pattern layer.</p>
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm font-mono text-slate-300">
                    <label className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                      Glare/Shine
                    </label>
                    <span>{Math.round(holoConfig.glareOpacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={holoConfig.glareOpacity}
                    onChange={(e) => updateWorkshopConfig('glareOpacity', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

              <hr className="border-slate-700" />

              {/* Adjustments */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between mb-2 text-sm font-mono text-slate-300">
                    <label>Brightness</label>
                    <span>{holoConfig.brightness.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="2" step="0.1"
                    value={holoConfig.brightness}
                    onChange={(e) => updateWorkshopConfig('brightness', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm font-mono text-slate-300">
                    <label>Contrast</label>
                    <span>{holoConfig.contrast.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="2" step="0.1"
                    value={holoConfig.contrast}
                    onChange={(e) => updateWorkshopConfig('contrast', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>
              </div>

              <hr className="border-slate-700" />

              {/* Blend Modes & Pattern */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-mono text-slate-400 mb-2">Blend Mode</label>
                  <select 
                    value={holoConfig.blendMode}
                    onChange={(e) => updateWorkshopConfig('blendMode', e.target.value as BlendMode)}
                    className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="color-dodge">Color Dodge (Realistic)</option>
                    <option value="overlay">Overlay (Balanced)</option>
                    <option value="hard-light">Hard Light (Strong)</option>
                    <option value="soft-light">Soft Light (Subtle)</option>
                    <option value="exclusion">Exclusion (Negative)</option>
                    <option value="difference">Difference</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-mono text-slate-400 mb-2">Holo Pattern</label>
                  <select 
                    value={holoConfig.maskPattern}
                    onChange={(e) => updateWorkshopConfig('maskPattern', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="secret-rare">✨ Prismatic Grid</option>
                    <option value="diagonal">🌈 Diagonal Rainbow</option>
                    <option value="vertical">❚❚ Vertical Bars</option>
                    <option value="radial">⭕ Radial Glow</option>
                  </select>
                </div>
              </div>

               {/* Mask Toggle */}
               <div className="pt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700/50 flex items-center justify-between">
                 <div>
                   <span className="block text-sm font-bold text-slate-300">Mask Foil to Art</span>
                   <span className="text-xs text-slate-500">Only shine inside the artwork box</span>
                 </div>
                 <button
                     onClick={() => updateWorkshopConfig('isMasked', !holoConfig.isMasked)}
                     className={`w-12 h-6 rounded-full p-1 transition-colors ${holoConfig.isMasked ? 'bg-purple-600' : 'bg-slate-700'}`}
                   >
                     <div className={`w-4 h-4 rounded-full bg-white transition-transform ${holoConfig.isMasked ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>

              <div className="pt-2 text-xs text-slate-400 font-mono">
                <p><strong>TECHNIQUE:</strong> We use <code>mix-blend-mode: color-dodge</code> to ensure black ink stays dark while foils shine brighter than white.</p>
              </div>

            </div>
          </div>
        </main>
      )}

      {/* Analysis Modal (Shared) */}
      {showModal && selectedCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-slate-900/90 border border-slate-700 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
            <div className="p-8 flex items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900 md:w-1/3 border-b md:border-b-0 md:border-r border-slate-700">
               <div className="relative group perspective-1000">
                 <div className="absolute inset-0 bg-yellow-400 blur-3xl opacity-10 group-hover:opacity-30 transition-opacity"></div>
                 {/* Re-use holo card in modal for effect */}
                 <div className="transform scale-90">
                    <HoloCard card={selectedCard} isActive={true} onClick={() => {}} />
                 </div>
               </div>
            </div>
            <div className="flex-1 p-8 flex flex-col overflow-y-auto">
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h2 className="text-3xl font-bold font-['Orbitron'] text-white mb-1">{selectedCard.name}</h2>
                   <div className="text-sm text-slate-400 font-mono">
                     {selectedCard.attribute} / {selectedCard.race} / Level {selectedCard.level}
                   </div>
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-800 rounded-full transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex gap-4 mb-6 text-sm font-bold font-mono">
                 <div className="px-3 py-1 bg-red-900/30 border border-red-500/30 rounded text-red-300">
                   ATK / {selectedCard.atk === -1 ? '?' : selectedCard.atk}
                 </div>
                 <div className="px-3 py-1 bg-blue-900/30 border border-blue-500/30 rounded text-blue-300">
                   DEF / {selectedCard.def === -1 ? '?' : selectedCard.def}
                 </div>
              </div>
              <div className="flex-1 min-h-[200px] bg-slate-950/50 rounded-xl p-6 border border-slate-800 relative">
                <div className="absolute top-0 left-0 bg-blue-600 text-xs px-2 py-1 rounded-br-lg font-bold tracking-wider text-white shadow-lg z-10">
                  GEMINI TACTICAL ANALYSIS
                </div>
                {isAnalyzing ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-4">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-blue-400 animate-pulse font-mono text-sm">Consulting the Duel Database...</p>
                  </div>
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none">
                    {analysis.split('\n').map((line, i) => (
                      <p key={i} className={`
                        mb-2 
                        ${line.startsWith('###') ? 'text-lg font-bold text-yellow-400 mt-4' : ''}
                        ${line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') ? 'pl-4 border-l-2 border-blue-500/50' : ''}
                        ${line.startsWith('-') ? 'text-slate-300' : 'text-slate-200'}
                      `}>
                        {line.replace(/^#+\s/, '').replace(/^\d\.\s/, '')}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <footer className="mt-24 text-center text-slate-600 text-sm">
        <p>Powered by React, Tailwind, and Google Gemini 2.5</p>
        <p className="mt-2 opacity-50">Images provided by YGOProDeck API. This is a fan project.</p>
      </footer>
    </div>
  );
};

export default App;