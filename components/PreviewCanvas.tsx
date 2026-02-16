import React from 'react';
import { DesignSettings, Screenshot } from '../types';
import { DeviceMockup } from './DeviceMockup';

interface PreviewCanvasProps {
  screenshot: Screenshot;
  design: DesignSettings;
  className?: string;
  id?: string;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({ screenshot, design, className, id }) => {
  const isIphone = screenshot.deviceType === 'iphone';
  
  // Real dimensions for export: 
  // iPhone: 1284 x 2778
  // iPad: 2048 x 2732
  
  // Visual Scaling for preview
  const canvasWidth = isIphone ? 428 : 580;
  const canvasHeight = isIphone ? 926 : 840;

  const isLightBg = (color: string) => {
    if (!color) return true;
    if (color.startsWith('#')) {
      let hex = color.substring(1);
      if (hex.length === 3) hex = hex.split('').map(char => char + char).join('');
      if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return yiq >= 128;
      }
    }
    return true; 
  };

  const getBackgroundStyle = () => {
    if (design.backgroundType === 'gradient') {
      return { 
        backgroundImage: `linear-gradient(to bottom right, ${design.backgroundColor}, ${design.backgroundGradientEnd})` 
      };
    }
    return { backgroundColor: design.backgroundColor };
  };

  const isBgLight = isLightBg(design.backgroundColor);

  // Use manual padding if provided, otherwise fallback to standard Apple spacing (56px)
  const paddingTop = screenshot.mockupPaddingTop ?? 56;

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      <div 
        id={id}
        className="relative overflow-hidden shadow-2xl transition-all duration-500 ease-in-out flex flex-col"
        style={{
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`,
          ...getBackgroundStyle(),
          color: design.textColor,
          borderRadius: '0px'
        }}
      >
        {/* Text Container */}
        <div className={`relative z-20 flex flex-col items-center pt-16 px-10 text-center shrink-0`}>
          <h2 
            className={`${isIphone ? 'text-3xl' : 'text-4xl'} font-bold mb-2 leading-tight tracking-tight`}
            style={{ 
              textShadow: isBgLight ? 'none' : '0 2px 10px rgba(0,0,0,0.3)' 
            }}
          >
            {screenshot.headline || "Headline"}
          </h2>
          <p 
            className={`${isIphone ? 'text-lg' : 'text-xl'} font-medium opacity-90 max-w-[90%] leading-relaxed`}
            style={{ 
              color: design.textColor,
              textShadow: isBgLight ? 'none' : '0 1px 4px rgba(0,0,0,0.2)'
            }}
          >
            {screenshot.subtitle || "Subtitle text goes here"}
          </p>
        </div>
          
        {/* Mockup Container - Spacing controlled by mockupPaddingTop slider */}
        <div 
          className={`relative z-10 flex-grow flex justify-center items-start pb-10 overflow-hidden`}
          style={{ marginTop: `${paddingTop}px` }}
        >
            <div className="origin-top transform-gpu">
               <DeviceMockup 
                 imageSrc={screenshot.previewUrl} 
                 type={screenshot.deviceType}
                 fitMode={screenshot.fitMode}
                 zoom={screenshot.zoom}
                 yOffset={screenshot.yOffset}
                 hideStatusBar={screenshot.hideStatusBar}
                 statusBarColor={screenshot.statusBarColor}
               />
            </div>
        </div>
      </div>
      <p className="text-xs text-gray-400 font-medium">
        {isIphone ? '1284 x 2778 px (6.5" iPhone)' : '2048 x 2732 px (12.9" iPad Pro)'}
      </p>
    </div>
  );
};