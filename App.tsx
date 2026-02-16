import React, { useState } from 'react';
import { Uploader } from './components/Uploader';
import { PreviewCanvas } from './components/PreviewCanvas';
import { generateAssetMetadata } from './services/geminiService';
import { Screenshot, DesignSettings, DeviceType, FitMode } from './types';
import { Wand2, RefreshCw, X, Layout, Type, Palette, Trash2, Plus, Download, Loader2, Hash, MoveVertical, ZoomIn, EyeOff, CheckCircle2, Pipette, Smartphone, Tablet, Maximize, Minimize, Move } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { toBlob } from 'html-to-image';
import JSZip from 'jszip';

const DEFAULT_DESIGN: DesignSettings = {
  backgroundType: 'solid',
  backgroundColor: '#f5f5f7',
  backgroundGradientEnd: '#e4e4e6',
  textColor: '#1d1d1f'
};

const App: React.FC = () => {
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [design, setDesign] = useState<DesignSettings>(DEFAULT_DESIGN);
  const [activeTab, setActiveTab] = useState<'design' | 'content'>('design');
  const [isExporting, setIsExporting] = useState(false);
  const [defaultDevice, setDefaultDevice] = useState<DeviceType>('iphone');

  const handleFilesSelect = async (files: File[]) => {
    const newScreenshots: Screenshot[] = files.map(file => ({
      id: uuidv4(),
      file,
      previewUrl: URL.createObjectURL(file),
      headline: "Analyzing...",
      subtitle: "Preparing screenshot...",
      isProcessing: true,
      deviceType: defaultDevice,
      fitMode: 'cover',
      zoom: 1.0,
      yOffset: 0,
      mockupPaddingTop: 56, // Default gap matching standard Apple assets
      hideStatusBar: false,
      statusBarColor: '#000000',
      headerColor: '#000000'
    }));

    setScreenshots(prev => [...prev, ...newScreenshots]);

    newScreenshots.forEach(async (shot) => {
      try {
        const metadata = await generateAssetMetadata(shot.file);
        
        setScreenshots(current => current.map(s => {
          if (s.id === shot.id) {
            return {
              ...s,
              isProcessing: false,
              headline: metadata.headline,
              subtitle: metadata.subtitle,
              headerColor: metadata.headerColor,
              statusBarColor: metadata.headerColor,
              hideStatusBar: true 
            };
          }
          return s;
        }));

        setDesign(current => {
           if (current.backgroundColor === '#f5f5f7' && screenshots.length === 0) {
              return {
                ...current,
                backgroundColor: metadata.backgroundColor,
                textColor: metadata.textColor
              };
           }
           return current;
        });

      } catch (error) {
        console.error(error);
        setScreenshots(current => current.map(s => {
          if (s.id === shot.id) {
            return {
              ...s,
              isProcessing: false,
              headline: "Error Generating",
              subtitle: "Try regenerating or edit manually",
              error: "AI Generation failed"
            };
          }
          return s;
        }));
      }
    });
  };

  const removeScreenshot = (id: string) => {
    setScreenshots(prev => prev.filter(s => s.id !== id));
  };

  const updateScreenshotText = (id: string, field: 'headline' | 'subtitle', value: string) => {
    setScreenshots(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const updateScreenshotProperty = (id: string, property: keyof Screenshot, value: any) => {
    setScreenshots(prev => prev.map(s => s.id === id ? { ...s, [property]: value } : s));
  };

  const pickStatusBarColor = async (id: string) => {
    // @ts-ignore
    if (!window.EyeDropper) {
      alert("EyeDropper API not supported in this browser.");
      return;
    }
    try {
      // @ts-ignore
      const eyeDropper = new EyeDropper();
      const result = await eyeDropper.open();
      updateScreenshotProperty(id, 'statusBarColor', result.sRGBHex);
    } catch (e) {}
  };

  const handleExportAll = async () => {
    if (screenshots.length === 0) return;
    setIsExporting(true);
    const zip = new JSZip();

    try {
      const promises = screenshots.map(async (shot, index) => {
        const isIphone = shot.deviceType === 'iphone';
        // Exact Apple Requirements
        const targetWidth = isIphone ? 1284 : 2048;
        const targetHeight = isIphone ? 2778 : 2732;
        
        const node = document.getElementById(`preview-canvas-${shot.id}`);
        if (node) {
          const blob = await toBlob(node, {
            quality: 1.0,
            canvasWidth: targetWidth,
            canvasHeight: targetHeight,
            pixelRatio: 1, 
            skipFonts: true,
            style: { borderRadius: '0px', boxShadow: 'none' }
          });
          
          if (blob) {
            zip.file(`${shot.deviceType}_asset_${index + 1}.jpg`, blob);
          }
        }
      });

      await Promise.all(promises);
      const content = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AppStore_Assets.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to generate assets.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-900 font-sans overflow-hidden">
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white">
            <Wand2 size={16} />
          </div>
          <h1 className="text-lg font-bold tracking-tight">AppStore<span className="text-blue-600">Genius</span></h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            className={`flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors ${
              (screenshots.length === 0 || isExporting) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={handleExportAll}
            disabled={screenshots.length === 0 || isExporting}
          >
            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting ? 'Generating...' : 'Export Assets'}
          </button>
        </div>
      </header>

      {screenshots.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#fbfbfd]">
           <div className="max-w-xl w-full text-center">
              <h2 className="text-3xl font-bold mb-3">Create App Store Assets</h2>
              <p className="text-gray-500 mb-6 text-lg">Choose a device type and upload your screenshots.</p>
              
              <div className="flex gap-4 justify-center mb-8">
                 <button 
                   onClick={() => setDefaultDevice('iphone')}
                   className={`flex items-center gap-2 px-6 py-3 rounded-xl border-2 transition-all ${defaultDevice === 'iphone' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-500'}`}
                 >
                   <Smartphone size={20}/> iPhone (6.5")
                 </button>
                 <button 
                   onClick={() => setDefaultDevice('ipad')}
                   className={`flex items-center gap-2 px-6 py-3 rounded-xl border-2 transition-all ${defaultDevice === 'ipad' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-500'}`}
                 >
                   <Tablet size={20}/> iPad (12.9")
                 </button>
              </div>

              <Uploader onFilesSelect={handleFilesSelect} />
           </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <div className="w-[400px] bg-white border-r border-gray-200 flex flex-col shrink-0 z-10 shadow-xl overflow-y-auto custom-scrollbar p-6 space-y-8">
            <div className="flex border-b border-gray-100 -mx-6 px-6 -mt-6 mb-6">
              <button onClick={() => setActiveTab('design')} className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'design' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>
                <Palette size={16} /> Design
              </button>
              <button onClick={() => setActiveTab('content')} className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'content' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>
                <Type size={16} /> Content
              </button>
            </div>

            {activeTab === 'design' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                <section>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Layout size={14}/> Global Defaults
                  </h3>
                  <div className="space-y-4">
                    <label className="text-xs font-medium text-gray-500 block">Default Device for New Uploads</label>
                    <div className="flex p-1 bg-gray-100 rounded-lg">
                      <button onClick={() => setDefaultDevice('iphone')} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${defaultDevice === 'iphone' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>iPhone</button>
                      <button onClick={() => setDefaultDevice('ipad')} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${defaultDevice === 'ipad' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>iPad</button>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Palette size={14}/> Background Style
                  </h3>
                  <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
                    <button onClick={() => setDesign({...design, backgroundType: 'solid'})} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${design.backgroundType === 'solid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>Solid</button>
                    <button onClick={() => setDesign({...design, backgroundType: 'gradient'})} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${design.backgroundType === 'gradient' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>Gradient</button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="text-xs font-medium text-gray-500 mb-2 block">Background Color</label>
                      <div className="flex items-center gap-2">
                        <div className="relative w-10 h-10 shrink-0 border border-gray-200 rounded-lg overflow-hidden">
                          <input type="color" value={design.backgroundColor} onChange={(e) => setDesign({...design, backgroundColor: e.target.value})} className="absolute -inset-2 w-14 h-14 cursor-pointer" />
                        </div>
                        <div className="flex-1 relative">
                          <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                          <input type="text" value={design.backgroundColor.replace('#', '')} onChange={(e) => setDesign({...design, backgroundColor: '#' + e.target.value.replace('#', '')})} className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase font-mono" placeholder="FFFFFF" />
                        </div>
                      </div>
                    </div>

                    {design.backgroundType === 'gradient' && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 mb-2 block">End Color</label>
                        <div className="flex items-center gap-2">
                          <div className="relative w-10 h-10 shrink-0 border border-gray-200 rounded-lg overflow-hidden">
                            <input type="color" value={design.backgroundGradientEnd} onChange={(e) => setDesign({...design, backgroundGradientEnd: e.target.value})} className="absolute -inset-2 w-14 h-14 cursor-pointer" />
                          </div>
                          <div className="flex-1 relative">
                            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                            <input type="text" value={design.backgroundGradientEnd.replace('#', '')} onChange={(e) => setDesign({...design, backgroundGradientEnd: '#' + e.target.value.replace('#', '')})} className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase font-mono" placeholder="FFFFFF" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 pb-20">
                {screenshots.map((shot, index) => (
                  <div key={shot.id} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 shadow-sm space-y-5">
                    <div className="flex items-center gap-3">
                      <img src={shot.previewUrl} className="w-12 h-12 rounded-lg object-cover border border-gray-200 shadow-sm" alt="mini"/>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Asset {index + 1}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                           {shot.deviceType === 'iphone' ? <Smartphone size={10} className="text-blue-500"/> : <Tablet size={10} className="text-blue-500"/>}
                           <span className="text-[10px] text-gray-500 font-bold uppercase">{shot.deviceType}</span>
                        </div>
                      </div>
                      <div className="flex-1"></div>
                      <button onClick={() => updateScreenshotProperty(shot.id, 'deviceType', shot.deviceType === 'iphone' ? 'ipad' : 'iphone')} title="Switch Device Type" className="p-2 text-gray-500 hover:text-blue-600 transition-colors"><RefreshCw size={14} /></button>
                      <button onClick={() => removeScreenshot(shot.id)} title="Remove" className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </div>

                    {/* Screenshot Position Controls - TO FIX THE SPACING ISSUE MANUALLY */}
                    <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm space-y-4">
                       <label className="text-[11px] font-bold text-gray-700 uppercase flex items-center gap-2 mb-2">
                          <Move size={14} className="text-blue-500"/> Layout Adjustment
                       </label>
                       
                       <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1.5"><Move size={12}/> Mockup Position (Gap)</label>
                            <span className="text-[10px] font-mono text-blue-600 font-bold">{shot.mockupPaddingTop || 56}px</span>
                          </div>
                          <input 
                            type="range" min="0" max="200" step="1" 
                            value={shot.mockupPaddingTop || 56} 
                            onChange={(e) => updateScreenshotProperty(shot.id, 'mockupPaddingTop', parseInt(e.target.value))}
                            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                          <p className="text-[9px] text-gray-400 italic">Adjust the spacing between text and device.</p>
                       </div>
                    </div>

                    {/* Screenshot Fitting Section */}
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
                       <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-gray-700 uppercase flex items-center gap-2">
                             <Maximize size={14} className="text-blue-500"/> Screen Fitting
                          </label>
                          <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button 
                              onClick={() => updateScreenshotProperty(shot.id, 'fitMode', 'cover')}
                              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${shot.fitMode === 'cover' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            >Fill</button>
                            <button 
                              onClick={() => updateScreenshotProperty(shot.id, 'fitMode', 'contain')}
                              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${shot.fitMode === 'contain' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            >Fit</button>
                          </div>
                       </div>
                    </div>

                    {/* Status Bar Section */}
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
                       <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-gray-700 uppercase flex items-center gap-2">
                             <EyeOff size={14} className="text-blue-500"/> Hide System Icons
                          </label>
                          <button 
                            onClick={() => updateScreenshotProperty(shot.id, 'hideStatusBar', !shot.hideStatusBar)}
                            className={`w-10 h-5 rounded-full transition-colors relative ${shot.hideStatusBar ? 'bg-blue-600' : 'bg-gray-200'}`}
                          >
                             <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${shot.hideStatusBar ? 'left-6' : 'left-1'}`} />
                          </button>
                       </div>

                       {shot.hideStatusBar && (
                         <div className="pt-2 animate-in slide-in-from-top-2 duration-200 space-y-3">
                            <div className="flex items-center gap-2">
                              <div className="relative w-10 h-10 shrink-0 border border-gray-200 rounded-md overflow-hidden shadow-inner">
                                <input 
                                  type="color" 
                                  value={shot.statusBarColor || '#000000'} 
                                  onChange={(e) => updateScreenshotProperty(shot.id, 'statusBarColor', e.target.value)} 
                                  className="absolute -inset-2 w-14 h-14 cursor-pointer" 
                                />
                              </div>
                              <div className="flex-1 relative">
                                <input 
                                  type="text" 
                                  value={(shot.statusBarColor || '#000000').replace('#', '')} 
                                  onChange={(e) => updateScreenshotProperty(shot.id, 'statusBarColor', '#' + e.target.value.replace('#', '') )} 
                                  className="w-full px-3 py-1.5 text-[11px] border border-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase font-mono" 
                                  placeholder="000000" 
                                />
                              </div>
                              <button onClick={() => pickStatusBarColor(shot.id)} className="p-2 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
                                <Pipette size={14} />
                              </button>
                            </div>
                         </div>
                       )}
                    </div>

                    <div className="space-y-4">
                       <div className="space-y-3 p-3 bg-white rounded-xl border border-gray-100">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1.5"><MoveVertical size={12}/> Vertical Shift (Internal)</label>
                            <span className="text-[10px] font-mono text-blue-600 font-bold">{shot.yOffset}%</span>
                          </div>
                          <input 
                            type="range" min="-50" max="50" step="0.5" 
                            value={shot.yOffset || 0} 
                            onChange={(e) => updateScreenshotProperty(shot.id, 'yOffset', parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />

                          <div className="flex items-center justify-between pt-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1.5"><ZoomIn size={12}/> Zoom Level</label>
                            <span className="text-[10px] font-mono text-blue-600 font-bold">{(shot.zoom || 1).toFixed(2)}x</span>
                          </div>
                          <input 
                            type="range" min="1" max="1.5" step="0.01" 
                            value={shot.zoom || 1} 
                            onChange={(e) => updateScreenshotProperty(shot.id, 'zoom', parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                       </div>

                       <div className="space-y-3">
                          <input type="text" value={shot.headline} onChange={(e) => updateScreenshotText(shot.id, 'headline', e.target.value)} className="w-full px-3 py-2 text-sm font-bold border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Headline" />
                          <textarea rows={2} value={shot.subtitle} onChange={(e) => updateScreenshotText(shot.id, 'subtitle', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" placeholder="Subtitle" />
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 bg-[#fbfbfd] relative overflow-auto p-10 flex items-start justify-center">
            <div className="flex gap-12 w-max items-start">
              {screenshots.map((shot) => (
                <PreviewCanvas key={shot.id} id={`preview-canvas-${shot.id}`} screenshot={shot} design={design} className={shot.isProcessing ? 'opacity-70 blur-[1px]' : ''} />
              ))}
              <div className={`shrink-0 rounded-[24px] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-100 transition-all cursor-pointer`}
                 style={{ 
                   width: defaultDevice === 'iphone' ? '428px' : '580px', 
                   height: defaultDevice === 'iphone' ? '926px' : '880px' 
                 }}
                 onClick={() => document.getElementById('add-more-input-end')?.click()}
              >
                 <Plus size={32} className="text-gray-300 mb-2" />
                 <span className="text-gray-400 font-medium text-sm text-center px-4">Add {defaultDevice === 'iphone' ? 'iPhone' : 'iPad'} Screen</span>
                 <input id="add-more-input-end" type="file" multiple accept="image/*" className="hidden" onChange={(e) => e.target.files && handleFilesSelect(Array.from(e.target.files))} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;